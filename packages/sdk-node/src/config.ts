import type { GhostRequestConfig, ResolvedGhostRequestConfig } from './types.js';
import { validateConfig } from './utils/validation.js';

export const DEFAULT_ENDPOINT = 'https://ghostrequest-backend.vercel.app';
export const INGEST_PATH = '/api/v1/ingest/events';

export function resolveIngestUrl(endpoint: string): string {
  const trimmed = endpoint
    .trim()
    .replace(/\/+$/, '')
    .replace(/(\/api\/v1)+(?=\/|$)/gi, '/api/v1')
    .replace(/(\/ingest\/events)+$/i, '/ingest/events');

  if (trimmed.toLowerCase().endsWith(INGEST_PATH)) {
    return trimmed;
  }
  if (trimmed.toLowerCase().endsWith('/api/v1')) {
    return `${trimmed}/ingest/events`;
  }
  return `${trimmed}${INGEST_PATH}`;
}

export function resolveConfig(input: GhostRequestConfig): ResolvedGhostRequestConfig {
  const envEndpoint = process.env.GHOST_REQUEST_ENDPOINT?.trim() || undefined;
  const resolvedInput: GhostRequestConfig =
    input.endpoint === undefined && envEndpoint
      ? { ...input, endpoint: envEndpoint }
      : input;
  validateConfig(resolvedInput);

  const endpoint = resolvedInput.endpoint ?? DEFAULT_ENDPOINT;
  const fetchFn = resolvedInput.fetchImpl ?? globalThis.fetch;

  return {
    apiKey: input.apiKey.trim(),
    ingestUrl: resolveIngestUrl(endpoint),
    serviceName: input.serviceName.trim(),
    environment: (input.environment ?? process.env.NODE_ENV ?? 'development')
      .trim()
      .toLowerCase(),
    enabled: input.enabled ?? true,
    sampleRate: input.sampleRate ?? 1,
    flushInterval: input.flushInterval ?? 5000,
    maxBatchSize: input.maxBatchSize ?? 50,
    maxBufferSize: input.maxBufferSize ?? 1000,
    requestTimeout: input.requestTimeout ?? 5000,
    shutdownTimeout: input.shutdownTimeout ?? 5000,
    maxRetries: input.maxRetries ?? 3,
    maxMetadataBytes: input.maxMetadataBytes ?? 16384,
    maxStackTraceChars: input.maxStackTraceChars ?? 4096,
    captureQueryParams: input.captureQueryParams ?? false,
    captureRequestBody: input.captureRequestBody ?? false,
    captureResponseBody: input.captureResponseBody ?? false,
    maxBodyBytes: input.maxBodyBytes ?? 2048,
    redaction: {
      additionalKeys: (input.redaction?.additionalKeys ?? []).map((k) =>
        k.toLowerCase().trim(),
      ),
      additionalQueryParams: (input.redaction?.additionalQueryParams ?? []).map((k) =>
        k.toLowerCase().trim(),
      ),
      replacement: input.redaction?.replacement ?? '[REDACTED]',
    },
    debug: input.debug ?? false,
    fetchImpl: fetchFn,
  };
}
