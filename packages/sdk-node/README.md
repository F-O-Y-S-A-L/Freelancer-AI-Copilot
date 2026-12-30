# @ghost-request/node

Official Node.js SDK for **Ghost Request** — API execution intelligence for Node.js developers.

> **Understand every request. Find every failure.**

## 1. What This SDK Does

`@ghost-request/node` captures API request lifecycles, manual execution spans, performance durations, and error details, then batches and sends them asynchronously to your Ghost Request ingestion endpoint (`POST /api/v1/ingest/events`).

### What is captured automatically vs. manually

| Capability | Mode |
| --- | --- |
| HTTP method, sanitized route/URL, status code, duration, outcome | Automatic via Express/NestJS middleware |
| Unhandled controller/route errors | Automatic via error middleware / NestJS interceptor |
| Database queries, cache ops, outbound HTTP calls, internal functions | **Manual** via `ghost.trace(name, fn)` |
| Request/response bodies & query params | **Off by default** (opt-in with redaction) |

This SDK has **zero runtime dependencies** and runs on **Node.js >= 18.17.0**.

---

## 2. Installation

```bash
npm install @ghost-request/node
```

For local testing before publishing to npm:

```bash
# Option A: link or install by path
npm install /path/to/packages/sdk-node

# Option B: pack a tarball
npm --prefix packages/sdk-node run build
npm --prefix packages/sdk-node pack
npm install ./packages/sdk-node/ghost-request-node-0.1.0.tgz
```

---

## 3. Environment Configuration

Store your project API key in an environment variable — never hardcode secrets:

```bash
GHOST_REQUEST_API_KEY="gr_12345678_your_secret_value"
GHOST_REQUEST_ENDPOINT="https://api.ghostrequest.com"
NODE_ENV="production"
```

Initialize a single shared client:

```ts
import { GhostRequest } from '@ghost-request/node';

export const ghost = new GhostRequest({
  apiKey: process.env.GHOST_REQUEST_API_KEY!,
  endpoint: process.env.GHOST_REQUEST_ENDPOINT, // defaults to https://api.ghostrequest.com
  serviceName: 'billing-api',
  environment: process.env.NODE_ENV,
  enabled: true,
  sampleRate: 1,         // 0..1
  flushInterval: 5000,   // ms
  maxBatchSize: 50,      // max 100 (backend contract limit)
  maxBufferSize: 1000,   // drops oldest when full
  requestTimeout: 5000,  // ms
  shutdownTimeout: 5000, // ms
  maxRetries: 3,         // 0..10
  debug: false,          // never prints API keys
});
```

---

## 4. Creating a Ghost Request Project

1. Sign in to the Ghost Request dashboard (or call `POST /api/v1/projects`).
2. Create a new project for your API/service (for example, `Billing API`).
3. Note the project environment you are instrumenting (`development`, `staging`, `production`).

---

## 5. Generating and Using an API Key

1. Open **API Keys** in the Ghost Request dashboard (or call `POST /api/v1/projects/:projectId/api-keys`).
2. Copy the generated key (`gr_<prefix>_<secret>`) — it is shown **once**.
3. Set it as `GHOST_REQUEST_API_KEY` in your deployment environment or `.env` file.
4. Rotate or revoke keys immediately if exposed; the SDK never logs the key.

---

## 6. Express Integration

```ts
import express from 'express';
import {
  GhostRequest,
  ghostExpressMiddleware,
  ghostExpressErrorMiddleware,
} from '@ghost-request/node';

const app = express();
const ghost = new GhostRequest({
  apiKey: process.env.GHOST_REQUEST_API_KEY!,
  serviceName: 'orders-api',
});

app.use(
  ghostExpressMiddleware(ghost, {
    ignore: (req) => req.url === '/health',
    setResponseTraceHeader: true,
    captureHeaders: false,
  }),
);

app.post('/v1/orders', async (req, res, next) => {
  try {
    const order = await ghost.trace('orders.create', async (span) => {
      span.setMetadata('currency', 'USD');
      return { id: 'ord_123' };
    });
    res.status(201).json(order);
  } catch (err) {
    next(err);
  }
});

// Register AFTER routes
app.use(ghostExpressErrorMiddleware(ghost));
```

You can also import Express helpers from `@ghost-request/node/express`.

---

## 7. NestJS Integration

Zero runtime dependencies on `@nestjs/common` or `rxjs`:

```ts
import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import {
  GhostRequest,
  GhostRequestLifecycle,
  GhostRequestNestInterceptor,
  createGhostNestMiddleware,
} from '@ghost-request/node/nestjs';

const ghost = new GhostRequest({
  apiKey: process.env.GHOST_REQUEST_API_KEY!,
  serviceName: 'billing-api',
});

@Module({
  providers: [
    { provide: GhostRequest, useValue: ghost },
    { provide: GhostRequestLifecycle, useFactory: () => new GhostRequestLifecycle(ghost) },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    const middleware = createGhostNestMiddleware(ghost);
    consumer.apply(middleware.use.bind(middleware)).forRoutes('*');
  }
}

// Optional: register interceptor in main.ts
// app.useGlobalInterceptors(new GhostRequestNestInterceptor(ghost));
```

`GhostRequestLifecycle` implements `onModuleDestroy()` and `beforeApplicationShutdown()` so buffered telemetry drains cleanly during graceful shutdown.

---

## 8. Manual Tracing

Wrap any critical async or sync block with `ghost.trace()`. Parent-child span relationships are propagated automatically across `async/await` via `AsyncLocalStorage`:

```ts
await ghost.trace('create-order', async (span) => {
  span.setMetadata('customerId', customerId);

  const inventory = await ghost.trace(
    'check-inventory',
    async () => inventoryRepo.check(items),
    { eventType: 'db.query' },
  );

  return orderRepo.save({ items, inventory });
});
```

Supported `eventType` values: `http.request`, `http.client`, `db.query`, `cache.op`, `middleware`, `error`, `custom`.

---

## 9. Error Capture

Errors thrown inside `ghost.trace()` are automatically recorded and **rethrown** unchanged so your application behavior is unaffected. For standalone errors:

```ts
ghost.captureError(err, {
  operationName: 'invoice-webhook-dispatch',
  metadata: { invoiceId: 'inv_42' },
});
```

---

## 10. Privacy & Redaction Defaults

Ghost Request is secure by default:
- **Redacted headers & keys**: `authorization`, `cookie`, `set-cookie`, `password`, `secret`, `token`, `api_key`, `x-api-key`, `credential`, `session`, `ssn`, `credit_card`, `cvv`, and more.
- **Query parameters**: stripped from URLs by default (`captureQueryParams: false`). If opted in, sensitive query params (`token`, `api_key`, `password`, `sig`, etc.) are redacted.
- **Request & response bodies**: **disabled** by default (`captureRequestBody: false`, `captureResponseBody: false`).
- **API key scrubbing**: the configured `apiKey` is actively scrubbed from error messages, stack traces, and metadata.
- **NoSQL/prototype safety**: keys starting with `$`, containing `.`, or matching `__proto__`/`constructor`/`prototype` are stripped before sending.
- **Size caps**: circular references are marked `[Circular]`; metadata and stack traces are bounded to safe sizes.

Extend redaction rules via config:

```ts
new GhostRequest({
  apiKey: process.env.GHOST_REQUEST_API_KEY!,
  serviceName: 'billing-api',
  redaction: {
    additionalKeys: ['tax_id', 'x-internal-token'],
    additionalQueryParams: ['invite'],
    replacement: '[REDACTED]',
  },
});
```

---

## 11. Flushing & Graceful Shutdown

Telemetry is buffered in memory and flushed periodically (`unref()` timers never keep Node alive). Always drain on shutdown:

```ts
const stop = async () => {
  await ghost.shutdown(5000);
  process.exit(0);
};

process.on('SIGTERM', stop);
process.on('SIGINT', stop);
```

Calling `ghost.shutdown()` multiple times is safe (idempotent). Use `await ghost.flush()` for manual immediate flushing and `ghost.getStats()` to inspect `{ queued, sent, dropped, failed }`.

---

## 12. Resource Usage & Delivery Guarantees

- **Bounded memory**: The in-memory buffer is capped at `maxBufferSize` (default `1000` events). When full, the oldest event is dropped so memory stays bounded under outages or traffic spikes.
- **Payload bounds**: Batches stay below `500 KB` (under the backend `512 KB` JSON cap); oversized single events and unserializable payloads are dropped safely without stalling subsequent events.
- **At-least-once HTTP delivery (not exactly-once)**: Retries occur on network errors, HTTP `429` (honoring `Retry-After`), and HTTP `5xx` with exponential backoff and jitter. Server-side deduplication by `(projectId, eventId)` prevents duplicate storage, but events can still be dropped on process crash, buffer overflow, permanent `4xx` errors (`400`, `401`, `403`, `404`, `413`, `422`), or exhausted retries.
- **Non-blocking shutdown**: Timers are `.unref()`'d. Calling `ghost.shutdown()` cancels pending retry waits, drains up to `shutdownTimeout`, and is safe to invoke multiple times.

---

## 13. Troubleshooting

- **`GhostRequestConfigError` on startup**: check that `apiKey` (>= 8 chars), `serviceName` (1–120 chars), valid `http(s)` `endpoint`, `sampleRate` (0–1), and `maxBatchSize` (1–100) are set.
- **Events not appearing in dashboard**: enable `debug: true` to inspect batch delivery status codes (`401` invalid/revoked/expired key, `403` archived project, `429` rate limit, `413` oversized batch). Debug logs never print your API key.
- **High dropped count in `getStats()`**: increase `maxBufferSize`, lower `flushInterval`, or adjust `sampleRate`.
- **Short-lived CLI/Lambda processes**: call `await ghost.shutdown()` before the process exits.
