import type { GhostRequest } from '../client.js';
import {
  generateId,
  outcomeFromStatusCode,
} from '../tracer.js';
import { redactHeaders, sanitizeUrl } from '../utils/redaction.js';
import { serializeBodyPreview } from '../utils/serialization.js';

export interface ExpressLikeRequest {
  method?: string;
  url?: string;
  originalUrl?: string;
  baseUrl?: string;
  path?: string;
  route?: { path?: string | RegExp };
  headers?: Record<string, string | string[] | undefined>;
  body?: unknown;
  ghostTraceId?: string;
}

export interface ExpressLikeResponse {
  statusCode: number;
  setHeader?: (name: string, value: string) => void;
  once: (event: string, listener: (...args: unknown[]) => void) => unknown;
  removeListener?: (event: string, listener: (...args: unknown[]) => void) => unknown;
  headersSent?: boolean;
  writableEnded?: boolean;
}

export type ExpressNextFunction = (err?: unknown) => void;

export interface ExpressMiddlewareOptions {
  /** Skip tracing for specific requests (e.g., health checks). */
  ignore?: (req: ExpressLikeRequest) => boolean;
  /** Attach `x-ghost-trace-id` header to HTTP responses. Defaults to true. */
  setResponseTraceHeader?: boolean;
  /** Capture sanitized request headers in metadata. Defaults to false. */
  captureHeaders?: boolean;
}

function resolveRoutePath(req: ExpressLikeRequest): string {
  const baseUrl = typeof req.baseUrl === 'string' ? req.baseUrl : '';
  const routePath = req.route?.path;
  if (typeof routePath === 'string') {
    const combined = `${baseUrl}${routePath}`;
    return combined || '/';
  }
  if (typeof req.path === 'string' && req.path.length > 0) {
    return `${baseUrl}${req.path}`;
  }
  if (typeof req.originalUrl === 'string' && req.originalUrl.length > 0) {
    return req.originalUrl.split('?')[0] || '/';
  }
  if (typeof req.url === 'string' && req.url.length > 0) {
    return req.url.split('?')[0] || '/';
  }
  return '/';
}

/**
 * Express middleware that captures the HTTP request/response lifecycle and establishes
 * an AsyncLocalStorage trace context for downstream manual `ghost.trace()` calls.
 *
 * NOTE: This middleware does NOT automatically trace database queries or internal
 * service functions. Use `ghost.trace(...)` inside handlers/services for child spans.
 */
export function ghostExpressMiddleware(
  client: GhostRequest,
  options?: ExpressMiddlewareOptions,
): (req: ExpressLikeRequest, res: ExpressLikeResponse, next: ExpressNextFunction) => void {
  const setHeader = options?.setResponseTraceHeader ?? true;
  const captureHeaders = options?.captureHeaders ?? false;

  return function ghostRequestExpressHandler(
    req: ExpressLikeRequest,
    res: ExpressLikeResponse,
    next: ExpressNextFunction,
  ): void {
    const settings = client.getIntegrationSettings();
    if (!settings.enabled || options?.ignore?.(req)) {
      next();
      return;
    }

    const traceId = generateId('tr', 12);
    const spanId = generateId('sp', 8);
    const startedAtIso = new Date().toISOString();
    const startHr = process.hrtime.bigint();
    let finished = false;
    let recordedError: unknown;

    req.ghostTraceId = traceId;
    if (setHeader && typeof res.setHeader === 'function' && !res.headersSent) {
      res.setHeader('x-ghost-trace-id', traceId);
    }

    const recordOnce = (aborted: boolean): void => {
      if (finished) return;
      finished = true;

      const durationMs = Number(process.hrtime.bigint() - startHr) / 1_000_000;
      const method = (req.method || 'GET').toUpperCase();
      const rawRoute = resolveRoutePath(req);
      const route = sanitizeUrl(rawRoute, settings.redactionRules, {
        includeQueryParams: false,
        maxLength: 512,
      });
      const rawUrl = req.originalUrl ?? req.url ?? rawRoute;
      const url = sanitizeUrl(rawUrl, settings.redactionRules, {
        includeQueryParams: settings.captureQueryParams,
        maxLength: 2048,
      });
      const statusCode = res.statusCode || (aborted ? 499 : 200);
      const isError = aborted || statusCode >= 500 || recordedError !== undefined;

      const metadata: Record<string, unknown> = {};
      if (captureHeaders && req.headers) {
        metadata.headers = redactHeaders(req.headers, settings.redactionRules);
      }
      if (settings.captureRequestBody && req.body !== undefined) {
        metadata.requestBody = serializeBodyPreview(
          req.body,
          settings.redactionRules,
          settings.maxBodyBytes,
          settings.scrubToken,
        );
      }

      client.recordEvent({
        traceId,
        spanId,
        parentSpanId: null,
        timestamp: startedAtIso,
        eventType: 'http.request',
        operationName: `${method} ${route}`,
        duration: durationMs,
        status: isError ? 'error' : 'ok',
        request: { method, route, url },
        response: {
          statusCode,
          duration: durationMs,
          outcome: outcomeFromStatusCode(statusCode, aborted),
        },
        error: recordedError,
        metadata: Object.keys(metadata).length > 0 ? metadata : undefined,
      });
    };

    const onFinish = (): void => recordOnce(false);
    const onClose = (): void => {
      if (!res.writableEnded) {
        recordOnce(true);
      }
    };

    res.once('finish', onFinish);
    res.once('close', onClose);

    client.runWithContext({ traceId, spanId, parentSpanId: null }, () => {
      try {
        next();
      } catch (err) {
        recordedError = err;
        throw err;
      }
    });
  };
}

/**
 * Optional Express error-handling middleware that captures unhandled route errors
 * in the active trace context and passes control to the next error handler.
 */
export function ghostExpressErrorMiddleware(
  client: GhostRequest,
): (
  err: unknown,
  req: ExpressLikeRequest,
  res: ExpressLikeResponse,
  next: ExpressNextFunction,
) => void {
  return function ghostRequestExpressErrorHandler(
    err: unknown,
    req: ExpressLikeRequest,
    res: ExpressLikeResponse,
    next: ExpressNextFunction,
  ): void {
    const settings = client.getIntegrationSettings();
    if (settings.enabled) {
      const method = (req.method || 'GET').toUpperCase();
      const route = sanitizeUrl(resolveRoutePath(req), settings.redactionRules, {
        includeQueryParams: false,
        maxLength: 512,
      });
      const url = sanitizeUrl(
        req.originalUrl ?? req.url ?? route,
        settings.redactionRules,
        {
          includeQueryParams: settings.captureQueryParams,
          maxLength: 2048,
        },
      );
      client.captureError(err, {
        operationName: `${method} ${route}`,
        request: { method, route, url },
        response: {
          statusCode: res.statusCode >= 400 ? res.statusCode : 500,
          duration: 0,
          outcome: 'server_error',
        },
      });
    }
    next(err);
  };
}
