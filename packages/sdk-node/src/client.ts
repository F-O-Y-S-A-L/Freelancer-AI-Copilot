import { resolveConfig } from './config.js';
import { TraceContextManager } from './context.js';
import { Tracer } from './tracer.js';
import { HttpTransport } from './transport.js';
import type {
  CaptureErrorOptions,
  GhostRequestConfig,
  ResolvedGhostRequestConfig,
  SpanHandle,
  TelemetryEvent,
  TelemetryRequestInfo,
  TelemetryResponseInfo,
  TelemetryStatus,
  TraceContext,
  TraceOptions,
  TransportStats,
} from './types.js';
import { buildRedactionRules, type RedactionRules } from './utils/redaction.js';

export class GhostRequest {
  private readonly config: ResolvedGhostRequestConfig;
  private readonly redactionRules: RedactionRules;
  private readonly contextManager: TraceContextManager;
  private readonly transport: HttpTransport;
  private readonly tracer: Tracer;

  constructor(config: GhostRequestConfig) {
    this.config = resolveConfig(config);
    this.redactionRules = buildRedactionRules(this.config.redaction);
    this.contextManager = new TraceContextManager();
    this.transport = new HttpTransport(this.config);
    this.tracer = new Tracer(this.config, this.redactionRules, this.contextManager, {
      enqueue: (event: TelemetryEvent) => {
        this.transport.enqueue(event);
      },
    });
  }

  /**
   * Executes an async or sync operation inside a traced span, propagating
   * parent-child context via AsyncLocalStorage.
   */
  async trace<T>(
    operationName: string,
    fn: (span: SpanHandle) => Promise<T> | T,
    options?: TraceOptions,
  ): Promise<T> {
    return this.tracer.trace(operationName, fn, options);
  }

  /**
   * Records a standalone error event linked to the active trace context if present.
   */
  captureError(error: unknown, options?: CaptureErrorOptions): string | undefined {
    return this.tracer.captureError(error, options);
  }

  /**
   * Returns the active trace context inside the current async execution flow.
   */
  getCurrentTraceContext(): TraceContext | undefined {
    return this.contextManager.getCurrent();
  }

  /**
   * Runs a callback inside an explicit trace context.
   * Used internally by Express/NestJS integrations.
   */
  runWithContext<T>(context: TraceContext, fn: () => T): T {
    return this.contextManager.run(context, fn);
  }

  /**
   * Records a pre-computed telemetry event (used by framework middleware/interceptors).
   */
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
    return this.tracer.recordEvent(params);
  }

  /**
   * Flushes all buffered telemetry events immediately.
   */
  async flush(): Promise<void> {
    return this.transport.flush();
  }

  /**
   * Stops periodic flushing and drains buffered events within the timeout.
   * Safe to call multiple times (idempotent).
   */
  async shutdown(timeoutMs?: number): Promise<void> {
    return this.transport.shutdown(timeoutMs);
  }

  /**
   * Returns transport delivery counters (queued, sent, dropped, failed).
   */
  getStats(): TransportStats {
    return this.transport.getStats();
  }

  /**
   * Exposes resolved non-secret privacy & capture settings for integrations.
   */
  getIntegrationSettings(): {
    enabled: boolean;
    captureQueryParams: boolean;
    captureRequestBody: boolean;
    captureResponseBody: boolean;
    maxBodyBytes: number;
    redactionRules: RedactionRules;
    scrubToken: string;
  } {
    return {
      enabled: this.config.enabled,
      captureQueryParams: this.config.captureQueryParams,
      captureRequestBody: this.config.captureRequestBody,
      captureResponseBody: this.config.captureResponseBody,
      maxBodyBytes: this.config.maxBodyBytes,
      redactionRules: this.redactionRules,
      scrubToken: this.config.apiKey,
    };
  }
}
