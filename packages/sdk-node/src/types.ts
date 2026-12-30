export type TelemetrySchemaVersion = '1.0';

export type TelemetryEventType =
  | 'http.request'
  | 'http.client'
  | 'db.query'
  | 'cache.op'
  | 'middleware'
  | 'error'
  | 'custom';

export type TelemetryStatus = 'ok' | 'error';

export type ResponseOutcome =
  | 'success'
  | 'client_error'
  | 'server_error'
  | 'cancelled'
  | 'unknown';

export interface TelemetryRequestInfo {
  method: string;
  route: string;
  url: string;
}

export interface TelemetryResponseInfo {
  statusCode: number;
  duration: number;
  outcome: ResponseOutcome;
}

export interface TelemetryErrorInfo {
  name: string;
  message: string;
  stackTrace?: string;
}

/**
 * Matches the Ghost Request Phase 3 ingestion contract (POST /api/v1/ingest/events).
 */
export interface TelemetryEvent {
  schemaVersion: TelemetrySchemaVersion;
  eventId: string;
  traceId: string;
  spanId: string;
  parentSpanId?: string | null;
  timestamp: string;
  eventType: TelemetryEventType;
  serviceName: string;
  environment: string;
  operationName: string;
  request?: TelemetryRequestInfo;
  response?: TelemetryResponseInfo;
  duration: number;
  status: TelemetryStatus;
  error?: TelemetryErrorInfo;
  metadata?: Record<string, unknown>;
}

export interface TraceContext {
  traceId: string;
  spanId: string;
  parentSpanId: string | null;
}

export interface TraceOptions {
  eventType?: TelemetryEventType;
  metadata?: Record<string, unknown>;
  request?: TelemetryRequestInfo;
  response?: TelemetryResponseInfo;
  parentSpanId?: string | null;
  traceId?: string;
}

export interface CaptureErrorOptions {
  operationName?: string;
  eventType?: TelemetryEventType;
  metadata?: Record<string, unknown>;
  request?: TelemetryRequestInfo;
  response?: TelemetryResponseInfo;
}

export interface SpanHandle {
  readonly traceId: string;
  readonly spanId: string;
  readonly parentSpanId: string | null;
  readonly operationName: string;
  setMetadata(key: string, value: unknown): void;
  addMetadata(data: Record<string, unknown>): void;
  setRequest(req: TelemetryRequestInfo): void;
  setResponse(res: TelemetryResponseInfo): void;
  recordError(error: unknown): void;
  setStatus(status: TelemetryStatus): void;
}

export interface RedactionConfig {
  /** Additional key names/substrings to redact (merged with secure defaults). */
  additionalKeys?: string[];
  /** Additional query parameter names to redact. */
  additionalQueryParams?: string[];
  /** Replacement marker string. Defaults to "[REDACTED]". */
  replacement?: string;
}

export interface GhostRequestConfig {
  apiKey: string;
  endpoint?: string;
  serviceName: string;
  environment?: string;
  enabled?: boolean;
  sampleRate?: number;
  flushInterval?: number;
  maxBatchSize?: number;
  maxBufferSize?: number;
  requestTimeout?: number;
  shutdownTimeout?: number;
  maxRetries?: number;
  maxMetadataBytes?: number;
  maxStackTraceChars?: number;
  captureQueryParams?: boolean;
  captureRequestBody?: boolean;
  captureResponseBody?: boolean;
  maxBodyBytes?: number;
  redaction?: RedactionConfig;
  debug?: boolean;
  /** Optional custom fetch implementation (primarily for testing). */
  fetchImpl?: typeof fetch;
}

export interface ResolvedGhostRequestConfig {
  apiKey: string;
  ingestUrl: string;
  serviceName: string;
  environment: string;
  enabled: boolean;
  sampleRate: number;
  flushInterval: number;
  maxBatchSize: number;
  maxBufferSize: number;
  requestTimeout: number;
  shutdownTimeout: number;
  maxRetries: number;
  maxMetadataBytes: number;
  maxStackTraceChars: number;
  captureQueryParams: boolean;
  captureRequestBody: boolean;
  captureResponseBody: boolean;
  maxBodyBytes: number;
  redaction: Required<RedactionConfig>;
  debug: boolean;
  fetchImpl: typeof fetch;
}

export interface TransportStats {
  queued: number;
  sent: number;
  dropped: number;
  failed: number;
}
