import { afterEach, describe, expect, it } from '@jest/globals';
import { resolveConfig, resolveIngestUrl } from '../src/config.js';
import { GhostRequest, GhostRequestConfigError, type TelemetryEvent } from '../src/index.js';

const VALID_KEY = 'gr_a1b2c3d4_testsecretvalue1234567890';

function createCapturingFetch() {
  const batches: Array<{ url: string; headers: RequestInit['headers']; events: TelemetryEvent[] }> = [];
  const fetchImpl: typeof fetch = async (input, init) => {
    const body = JSON.parse(String(init?.body ?? '{}')) as { events: TelemetryEvent[] };
    batches.push({
      url: String(input),
      headers: init?.headers,
      events: body.events ?? [],
    });
    return new Response(
      JSON.stringify({ data: { accepted: body.events?.length ?? 0, duplicates: 0, rejected: 0 } }),
      { status: 202, headers: { 'content-type': 'application/json' } },
    );
  };
  return { batches, fetchImpl };
}

describe('GhostRequest Core SDK', () => {
  const savedEndpoint = process.env.GHOST_REQUEST_ENDPOINT;

  afterEach(() => {
    if (savedEndpoint === undefined) {
      delete process.env.GHOST_REQUEST_ENDPOINT;
    } else {
      process.env.GHOST_REQUEST_ENDPOINT = savedEndpoint;
    }
  });

  it('normalizes trailing slashes, duplicate /api/v1 prefixes, and GHOST_REQUEST_ENDPOINT', () => {
    expect(resolveIngestUrl('http://localhost:4000/')).toBe(
      'http://localhost:4000/api/v1/ingest/events',
    );
    expect(resolveIngestUrl('https://ghostrequest-backend.vercel.app/api/v1/api/v1/')).toBe(
      'https://ghostrequest-backend.vercel.app/api/v1/ingest/events',
    );
    expect(
      resolveIngestUrl(
        'https://ghostrequest-backend.vercel.app/api/v1/ingest/events/ingest/events/',
      ),
    ).toBe('https://ghostrequest-backend.vercel.app/api/v1/ingest/events');

    process.env.GHOST_REQUEST_ENDPOINT = 'http://localhost:4000/api/v1/';
    expect(resolveConfig({ apiKey: VALID_KEY, serviceName: 'env-svc' }).ingestUrl).toBe(
      'http://localhost:4000/api/v1/ingest/events',
    );
  });

  it('validates configuration and never leaks apiKey in error messages', () => {
    expect(() => new GhostRequest({ apiKey: '', serviceName: 'api' })).toThrow(
      GhostRequestConfigError,
    );

    expect(() =>
      new GhostRequest({ apiKey: 'short', serviceName: 'api' }),
    ).toThrow(GhostRequestConfigError);

    expect(() =>
      new GhostRequest({ apiKey: VALID_KEY, serviceName: '   ' }),
    ).toThrow(GhostRequestConfigError);

    expect(() =>
      new GhostRequest({
        apiKey: VALID_KEY,
        serviceName: 'api',
        endpoint: 'ftp://invalid.example.com',
      }),
    ).toThrow(GhostRequestConfigError);

    expect(() =>
      new GhostRequest({
        apiKey: VALID_KEY,
        serviceName: 'api',
        sampleRate: 1.5,
      }),
    ).toThrow(GhostRequestConfigError);

    expect(() =>
      new GhostRequest({
        apiKey: VALID_KEY,
        serviceName: 'api',
        maxBatchSize: 101,
      }),
    ).toThrow(GhostRequestConfigError);

    try {
      new GhostRequest({
        apiKey: VALID_KEY,
        serviceName: 'api',
        maxRetries: -1,
      });
    } catch (err) {
      expect(err).toBeInstanceOf(GhostRequestConfigError);
      expect((err as Error).message).not.toContain(VALID_KEY);
    }
  });

  it('traces successful operations with timestamps, duration, and schemaVersion 1.0', async () => {
    const { batches, fetchImpl } = createCapturingFetch();
    const ghost = new GhostRequest({
      apiKey: VALID_KEY,
      endpoint: 'https://ghostrequest-backend.vercel.app',
      serviceName: 'orders-api',
      environment: 'production',
      flushInterval: 60_000,
      fetchImpl,
    });

    const result = await ghost.trace('create-order', async (span) => {
      span.setMetadata('orderId', 'ord_42');
      await new Promise((r) => setTimeout(r, 15));
      return { ok: true };
    });

    expect(result).toEqual({ ok: true });
    await ghost.shutdown();

    expect(batches).toHaveLength(1);
    expect(batches[0].url).toBe('https://ghostrequest-backend.vercel.app/api/v1/ingest/events');
    const event = batches[0].events[0];
    expect(event.schemaVersion).toBe('1.0');
    expect(event.eventId).toMatch(/^evt_/);
    expect(event.traceId).toMatch(/^tr_/);
    expect(event.spanId).toMatch(/^sp_/);
    expect(event.parentSpanId).toBeNull();
    expect(event.serviceName).toBe('orders-api');
    expect(event.environment).toBe('production');
    expect(event.operationName).toBe('create-order');
    expect(event.status).toBe('ok');
    expect(event.duration).toBeGreaterThanOrEqual(10);
    expect(event.metadata).toEqual({ orderId: 'ord_42' });
  });

  it('rethrows errors while capturing redacted error details on the span', async () => {
    const { batches, fetchImpl } = createCapturingFetch();
    const ghost = new GhostRequest({
      apiKey: VALID_KEY,
      serviceName: 'billing-api',
      flushInterval: 60_000,
      fetchImpl,
    });

    const boom = new TypeError(`Card charge failed using key ${VALID_KEY}`);
    await expect(
      ghost.trace('charge-card', async () => {
        throw boom;
      }),
    ).rejects.toBe(boom);

    await ghost.shutdown();

    const event = batches[0].events[0];
    expect(event.status).toBe('error');
    expect(event.error?.name).toBe('TypeError');
    expect(event.error?.message).not.toContain(VALID_KEY);
    expect(event.error?.message).toContain('[REDACTED]');
    expect(event.error?.stackTrace).toBeDefined();
  });

  it('propagates parent-child spans and isolates concurrent traces via AsyncLocalStorage', async () => {
    const { batches, fetchImpl } = createCapturingFetch();
    const ghost = new GhostRequest({
      apiKey: VALID_KEY,
      serviceName: 'checkout-api',
      flushInterval: 60_000,
      fetchImpl,
    });

    await Promise.all([
      ghost.trace('request-a', async (parentA) => {
        await new Promise((r) => setTimeout(r, 20));
        await ghost.trace('db-query-a', async (childA) => {
          expect(childA.traceId).toBe(parentA.traceId);
          expect(childA.parentSpanId).toBe(parentA.spanId);
        });
      }),
      ghost.trace('request-b', async (parentB) => {
        await new Promise((r) => setTimeout(r, 5));
        await ghost.trace('db-query-b', async (childB) => {
          expect(childB.traceId).toBe(parentB.traceId);
          expect(childB.parentSpanId).toBe(parentB.spanId);
        });
      }),
    ]);

    await ghost.shutdown();

    const allEvents = batches.flatMap((b) => b.events);
    expect(allEvents).toHaveLength(4);

    const rootA = allEvents.find((e) => e.operationName === 'request-a')!;
    const childA = allEvents.find((e) => e.operationName === 'db-query-a')!;
    const rootB = allEvents.find((e) => e.operationName === 'request-b')!;
    const childB = allEvents.find((e) => e.operationName === 'db-query-b')!;

    expect(rootA.traceId).not.toBe(rootB.traceId);
    expect(childA.traceId).toBe(rootA.traceId);
    expect(childA.parentSpanId).toBe(rootA.spanId);
    expect(childB.traceId).toBe(rootB.traceId);
    expect(childB.parentSpanId).toBe(rootB.spanId);
  });

  it('supports captureError, sampleRate: 0, and enabled: false cleanly', async () => {
    const { batches, fetchImpl } = createCapturingFetch();
    const ghost = new GhostRequest({
      apiKey: VALID_KEY,
      serviceName: 'worker-api',
      flushInterval: 60_000,
      fetchImpl,
    });

    const eventId = ghost.captureError(new Error('Disk full'), {
      operationName: 'write-invoice-pdf',
      metadata: { disk: '/var/data' },
    });
    expect(eventId).toMatch(/^evt_/);
    await ghost.shutdown();
    expect(batches[0].events[0].eventType).toBe('error');
    expect(batches[0].events[0].status).toBe('error');

    const unsampled = createCapturingFetch();
    const ghostZeroSample = new GhostRequest({
      apiKey: VALID_KEY,
      serviceName: 'worker-api',
      sampleRate: 0,
      flushInterval: 60_000,
      fetchImpl: unsampled.fetchImpl,
    });
    const out = await ghostZeroSample.trace('noop', () => 123);
    expect(out).toBe(123);
    await ghostZeroSample.shutdown();
    expect(unsampled.batches).toHaveLength(0);

    const disabled = createCapturingFetch();
    const ghostDisabled = new GhostRequest({
      apiKey: VALID_KEY,
      serviceName: 'worker-api',
      enabled: false,
      flushInterval: 60_000,
      fetchImpl: disabled.fetchImpl,
    });
    const res = await ghostDisabled.trace('disabled-op', () => 'ok');
    expect(res).toBe('ok');
    expect(ghostDisabled.captureError(new Error('ignored'))).toBeUndefined();
    await ghostDisabled.shutdown();
    expect(disabled.batches).toHaveLength(0);
  });
});
