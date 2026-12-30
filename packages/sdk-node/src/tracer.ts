import { randomBytes } from 'node:crypto';
import type { TraceContextManager } from './context.js';
import type {
  CaptureErrorOptions,
  ResolvedGhostRequestConfig,
  SpanHandle,
  TelemetryErrorInfo,
  TelemetryEvent,
  TelemetryRequestInfo,
  TelemetryResponseInfo,
  TelemetryStatus,
  TraceOptions,
} from './types.js';
import {
  redactText,
  sanitizeUrl,
  type RedactionRules,
} from './utils/redaction.js';
import { safeSerializeMetadata } from './utils/serialization.js';

export function generateId(prefix: string, byteLength = 12): string {
  return `${prefix}_${randomBytes(byteLength).toString('hex')}`;
}

export function normalizeDurationMs(rawMs: number): number {
  if (!Number.isFinite(rawMs) || rawMs < 0) return 0;
  if (rawMs > 86_400_000) return 86_400_000;
  return Math.round(rawMs * 100) / 100;
}

export function normalizeStatusCode(code: number): number {
  if (!Number.isFinite(code)) return 500;
  const int = Math.round(code);
  if (int < 100) return 100;
  if (int > 599) return 599;
  return int;
}

export function outcomeFromStatusCode(
  statusCode: number,
  aborted = false,
): TelemetryResponseInfo['outcome'] {
  if (aborted) return 'cancelled';
  if (statusCode >= 500) return 'server_error';
  if (statusCode >= 400) return 'client_error';
  if (statusCode >= 100) return 'success';
  return 'unknown';
}

export function extractErrorInfo(
  err: unknown,
  rules: RedactionRules,
  maxStackTraceChars: number,
  apiKeyToScrub: string,
): TelemetryErrorInfo {
  if (err instanceof Error) {
    const rawName = (err.name || 'Error').trim() || 'Error';
    const rawMessage = (err.message || rawName).trim() || rawName;
    const info: TelemetryErrorInfo = {
      name: redactText(rawName, rules, 128, apiKeyToScrub).slice(0, 128),
      message: redactText(rawMessage, rules, 2000, apiKeyToScrub).slice(0, 2048),
    };
    if (typeof err.stack === 'string' && err.stack.length > 0) {
      info.stackTrace = redactText(
        err.stack,
        rules,
        Math.min(maxStackTraceChars, 32_700),
        apiKeyToScrub,
      );
    }
    return info;
  }

  const fallbackMessage =
    typeof err === 'string'
      ? err
      : err && typeof err === 'object'
        ? (() => {
            try {
              return JSON.stringify(err);
            } catch {
              return 'Non-Error thrown value';
            }
          })()
        : String(err ?? 'Unknown error');

  return {
    name: 'Error',
    message:
      redactText(fallbackMessage.trim() || 'Unknown error', rules, 2000, apiKeyToScrub).slice(
        0,
        2048,
      ) || 'Unknown error',
  };
}

export function sanitizeRequestInfo(
  req: TelemetryRequestInfo,
  rules: RedactionRules,
  includeQueryParams: boolean,
): TelemetryRequestInfo {
  const method = (req.method || 'GET').trim().toUpperCase().slice(0, 16) || 'GET';
  const route = sanitizeUrl(req.route || '/', rules, {
    includeQueryParams: false,
    maxLength: 512,
  }).slice(0, 512) || '/';
  const url = sanitizeUrl(req.url || route, rules, {
    includeQueryParams,
    maxLength: 2048,
  }).slice(0, 2048) || '/';

  return { method, route, url };
}

export function sanitizeResponseInfo(res: TelemetryResponseInfo): TelemetryResponseInfo {
  return {
    statusCode: normalizeStatusCode(res.statusCode),
    duration: normalizeDurationMs(res.duration),
    outcome: res.outcome,
  };
}

function clampEnvironment(env: string): string {
  const trimmed = env.trim();
  return (trimmed || 'development').slice(0, 64);
}

function clampOperationName(name: string): string {
  const trimmed = name.trim();
  return (trimmed || 'operation').slice(0, 256);
}

export interface TracerHooks {
  enqueue: (event: TelemetryEvent) => void;
}

export class Tracer {
  constructor(
    private readonly config: ResolvedGhostRequestConfig,
    private readonly rules: RedactionRules,
    private readonly contextManager: TraceContextManager,
    private readonly hooks: TracerHooks,
  ) {}

  private shouldSample(): boolean {
    if (!this.config.enabled) return false;
    if (this.config.sampleRate >= 1) return true;
    if (this.config.sampleRate <= 0) return false;
    return Math.random() < this.config.sampleRate;
  }

  private createEvent(params: {
    traceId: string;
    spanId: string;
    parentSpanId: string | null;
    timestamp: string;
    eventType: TelemetryEvent['eventType'];
    operationName: string;
    duration: number;
    status: TelemetryStatus;
    request?: TelemetryRequestInfo;
    response?: TelemetryResponseInfo;
    error?: TelemetryErrorInfo;
    metadata?: Record<string, unknown>;
  }): TelemetryEvent {
    const event: TelemetryEvent = {
      schemaVersion: '1.0',
      eventId: generateId('evt', 12),
      traceId: params.traceId,
      spanId: params.spanId,
      timestamp: params.timestamp,
      eventType: params.eventType,
      serviceName: this.config.serviceName.slice(0, 120),
      environment: clampEnvironment(this.config.environment),
      operationName: clampOperationName(params.operationName),
      duration: normalizeDurationMs(params.duration),
      status: params.status,
    };

    if (params.parentSpanId !== null) {
      event.parentSpanId = params.parentSpanId;
    } else {
      event.parentSpanId = null;
    }

    if (params.request) {
      event.request = sanitizeRequestInfo(
        params.request,
        this.rules,
        this.config.captureQueryParams,
      );
    }

    if (params.response) {
      event.response = sanitizeResponseInfo(params.response);
    }

    if (params.error) {
      event.error = params.error;
    }

    if (params.metadata) {
      const serialized = safeSerializeMetadata(params.metadata, this.rules, {
        maxBytes: this.config.maxMetadataBytes,
        apiKeyToScrub: this.config.apiKey,
      });
      if (serialized) {
        event.metadata = serialized;
      }
    }

    return event;
  }

  async trace<T>(
    operationName: string,
    fn: (span: SpanHandle) => Promise<T> | T,
    options?: TraceOptions,
  ): Promise<T> {
    const parentContext = this.contextManager.getCurrent();
    const traceId = options?.traceId ?? parentContext?.traceId ?? generateId('tr', 12);
    const parentSpanId =
      options?.parentSpanId !== undefined
        ? options.parentSpanId
        : (parentContext?.spanId ?? null);
    const spanId = generateId('sp', 8);

    const sampled = this.shouldSample();
    const startedAtMs = Date.now();
    const startHr = process.hrtime.bigint();
    const timestamp = new Date(startedAtMs).toISOString();

    let status: TelemetryStatus = 'ok';
    let requestInfo: TelemetryRequestInfo | undefined = options?.request;
    let responseInfo: TelemetryResponseInfo | undefined = options?.response;
    let errorInfo: TelemetryErrorInfo | undefined;
    const metadata: Record<string, unknown> = options?.metadata
      ? { ...options.metadata }
      : {};

    const spanHandle: SpanHandle = {
      traceId,
      spanId,
      parentSpanId,
      operationName,
      setMetadata(key: string, value: unknown): void {
        if (typeof key === 'string' && key.length > 0) {
          metadata[key] = value;
        }
      },
      addMetadata(data: Record<string, unknown>): void {
        if (data && typeof data === 'object') {
          Object.assign(metadata, data);
        }
      },
      setRequest(req: TelemetryRequestInfo): void {
        requestInfo = req;
      },
      setResponse(res: TelemetryResponseInfo): void {
        responseInfo = res;
      },
      recordError: (err: unknown): void => {
        status = 'error';
        errorInfo = extractErrorInfo(
          err,
          this.rules,
          this.config.maxStackTraceChars,
          this.config.apiKey,
        );
      },
      setStatus(nextStatus: TelemetryStatus): void {
        status = nextStatus;
      },
    };

    const nextContext = { traceId, spanId, parentSpanId };

    try {
      return await this.contextManager.run(nextContext, async () => fn(spanHandle));
    } catch (err) {
      status = 'error';
      errorInfo = extractErrorInfo(
        err,
        this.rules,
        this.config.maxStackTraceChars,
        this.config.apiKey,
      );
      throw err;
    } finally {
      if (sampled) {
        const elapsedMs = Number(process.hrtime.bigint() - startHr) / 1_000_000;
        const event = this.createEvent({
          traceId,
          spanId,
          parentSpanId,
          timestamp,
          eventType: options?.eventType ?? 'custom',
          operationName,
          duration: elapsedMs,
          status,
          request: requestInfo,
          response: responseInfo,
          error: errorInfo,
          metadata: Object.keys(metadata).length > 0 ? metadata : undefined,
        });
        this.hooks.enqueue(event);
      }
    }
  }

  recordEvent(params: {
    traceId?: string;
    spanId?: string;
    parentSpanId?: string | null;
    timestamp?: string;
    eventType: TelemetryEvent['eventType'];
    operationName: string;
    duration: number;
    status: TelemetryStatus;
    request?: TelemetryRequestInfo;
    response?: TelemetryResponseInfo;
    error?: unknown;
    metadata?: Record<string, unknown>;
  }): string | undefined {
    if (!this.shouldSample()) {
      return undefined;
    }
    const current = this.contextManager.getCurrent();
    const traceId = params.traceId ?? current?.traceId ?? generateId('tr', 12);
    const parentSpanId =
      params.parentSpanId !== undefined
        ? params.parentSpanId
        : (current?.spanId ?? null);
    const spanId = params.spanId ?? generateId('sp', 8);

    const errorInfo =
      params.error !== undefined
        ? extractErrorInfo(
            params.error,
            this.rules,
            this.config.maxStackTraceChars,
            this.config.apiKey,
          )
        : undefined;

    const event = this.createEvent({
      traceId,
      spanId,
      parentSpanId,
      timestamp: params.timestamp ?? new Date().toISOString(),
      eventType: params.eventType,
      operationName: params.operationName,
      duration: params.duration,
      status: params.status,
      request: params.request,
      response: params.response,
      error: errorInfo,
      metadata: params.metadata,
    });

    this.hooks.enqueue(event);
    return event.eventId;
  }

  captureError(error: unknown, options?: CaptureErrorOptions): string | undefined {
    const errorInfo = extractErrorInfo(
      error,
      this.rules,
      this.config.maxStackTraceChars,
      this.config.apiKey,
    );
    return this.recordEvent({
      eventType: options?.eventType ?? 'error',
      operationName: options?.operationName ?? errorInfo.name,
      duration: 0,
      status: 'error',
      request: options?.request,
      response: options?.response,
      error,
      metadata: options?.metadata,
    });
  }
}
