import { describe, expect, it } from '@jest/globals';
import { GhostRequest } from '../src/client.js';
import { resolveConfig } from '../src/config.js';
import { HttpTransport } from '../src/transport.js';
import type { TelemetryEvent } from '../src/types.js';

function makeEvent(id: string): TelemetryEvent {
  return {
    schemaVersion: '1.0',
    eventId: `evt_rel_${id}`,
    traceId: `tr_rel_${id}`,
    spanId: `sp_rel_${id}`,
    parentSpanId: null,
    timestamp: new Date().toISOString(),
    eventType: 'custom',
    serviceName: 'reliability-test',
    environment: 'test',
    operationName: `op.${id}`,
    duration: 10,
    status: 'ok',
  };
}

describe('SDK reliability & failure modes', () => {
  it('handles complete network outage without throwing and tracks failed count', async () => {
    let calls = 0;
    const ghost = new GhostRequest({
      apiKey: 'gr_test1234_secretvalue',
      endpoint: 'http://127.0.0.1:1',
      serviceName: 'reliability-test',
      flushInterval: 60_000,
      maxRetries: 1,
      fetchImpl: async () => {
        calls += 1;
        throw new TypeError('fetch failed: ENETUNREACH');
      },
    });

    await ghost.trace('outage.op', async () => 'ok');
    await ghost.flush();
    await ghost.shutdown();

    expect(calls).toBe(2);
    expect(ghost.getStats().sent).toBe(0);
    expect(ghost.getStats().failed).toBe(1);
  });

  it('handles backend unavailable (ECONNREFUSED) gracefully without breaking host code', async () => {
    const ghost = new GhostRequest({
      apiKey: 'gr_test1234_secretvalue',
      endpoint: 'http://127.0.0.1:1',
      serviceName: 'reliability-test',
      flushInterval: 60_000,
      maxRetries: 0,
      fetchImpl: async () => {
        const err = new Error('connect ECONNREFUSED 127.0.0.1:4000');
        err.name = 'FetchError';
        throw err;
      },
    });

    const result = await ghost.trace('host.work', async () => 42);
    await ghost.flush();
    await ghost.shutdown();

    expect(result).toBe(42);
    expect(ghost.getStats().failed).toBe(1);
  });

  it('retries HTTP 429 honoring Retry-After and succeeds on retry', async () => {
    let calls = 0;
    const ghost = new GhostRequest({
      apiKey: 'gr_test1234_secretvalue',
      endpoint: 'http://127.0.0.1:4000',
      serviceName: 'reliability-test',
      flushInterval: 60_000,
      maxRetries: 2,
      fetchImpl: async () => {
        calls += 1;
        if (calls === 1) {
          return new Response(JSON.stringify({ message: 'Too Many Requests' }), {
            status: 429,
            headers: { 'retry-after': '0' },
          });
        }
        return new Response(JSON.stringify({ accepted: 1 }), { status: 202 });
      },
    });

    await ghost.trace('ratelimited.op', async () => 'done');
    await ghost.flush();
    await ghost.shutdown();

    expect(calls).toBe(2);
    expect(ghost.getStats().sent).toBe(1);
    expect(ghost.getStats().failed).toBe(0);
  });

  it('retries HTTP 500 up to maxRetries and records failure when backend stays unhealthy', async () => {
    let calls = 0;
    const ghost = new GhostRequest({
      apiKey: 'gr_test1234_secretvalue',
      endpoint: 'http://127.0.0.1:4000',
      serviceName: 'reliability-test',
      flushInterval: 60_000,
      maxRetries: 1,
      fetchImpl: async () => {
        calls += 1;
        return new Response(JSON.stringify({ message: 'Internal Server Error' }), {
          status: 500,
        });
      },
    });

    await ghost.trace('server500.op', async () => 'ok');
    await ghost.flush();
    await ghost.shutdown();

    expect(calls).toBe(2);
    expect(ghost.getStats().failed).toBe(1);
    expect(ghost.getStats().sent).toBe(0);
  });

  it('drops oldest events on buffer overflow and keeps memory bounded', async () => {
    const receivedEventIds: string[] = [];
    const transport = new HttpTransport(
      resolveConfig({
        apiKey: 'gr_test1234_secretvalue',
        endpoint: 'http://127.0.0.1:4000',
        serviceName: 'reliability-test',
        flushInterval: 60_000,
        maxBufferSize: 3,
        maxBatchSize: 10,
        fetchImpl: async (_url, init) => {
          const body = JSON.parse(String(init?.body)) as { events: TelemetryEvent[] };
          receivedEventIds.push(...body.events.map((e) => e.eventId));
          return new Response(JSON.stringify({ accepted: body.events.length }), { status: 202 });
        },
      }),
    );

    for (let i = 1; i <= 5; i += 1) {
      transport.enqueue(makeEvent(String(i)));
    }

    expect(transport.getStats().dropped).toBe(2);
    await transport.flush();
    await transport.shutdown();

    expect(receivedEventIds).toEqual(['evt_rel_3', 'evt_rel_4', 'evt_rel_5']);
    expect(transport.getStats().sent).toBe(3);
  });

  it('preserves context across long-running async requests and records accurate duration', async () => {
    const captured: TelemetryEvent[] = [];
    const ghost = new GhostRequest({
      apiKey: 'gr_test1234_secretvalue',
      endpoint: 'http://127.0.0.1:4000',
      serviceName: 'reliability-test',
      flushInterval: 60_000,
      fetchImpl: async (_url, init) => {
        const body = JSON.parse(String(init?.body)) as { events: TelemetryEvent[] };
        captured.push(...body.events);
        return new Response(JSON.stringify({ accepted: body.events.length }), { status: 202 });
      },
    });

    await ghost.trace('long.parent', async () => {
      await new Promise((r) => setTimeout(r, 80));
      await ghost.trace('long.child', async () => {
        await new Promise((r) => setTimeout(r, 40));
      });
    });

    await ghost.flush();
    await ghost.shutdown();

    expect(captured).toHaveLength(2);
    const parent = captured.find((e) => e.operationName === 'long.parent');
    const child = captured.find((e) => e.operationName === 'long.child');
    expect(parent).toBeDefined();
    expect(child).toBeDefined();
    expect(child?.parentSpanId).toBe(parent?.spanId);
    expect(child?.traceId).toBe(parent?.traceId);
    expect(parent?.duration).toBeGreaterThanOrEqual(100);
  });

  it('cancels pending retry waits promptly on shutdown during active transmission', async () => {
    const startedAt = Date.now();
    const transport = new HttpTransport(
      resolveConfig({
        apiKey: 'gr_test1234_secretvalue',
        endpoint: 'http://127.0.0.1:4000',
        serviceName: 'reliability-test',
        flushInterval: 60_000,
        maxRetries: 5,
        requestTimeout: 500,
        shutdownTimeout: 250,
        fetchImpl: async () =>
          new Response(JSON.stringify({ message: 'Rate limited' }), {
            status: 429,
            headers: { 'retry-after': '15' },
          }),
      }),
    );

    transport.enqueue(makeEvent('slow_retry'));
    const flushPromise = transport.flush();
    await new Promise((r) => setTimeout(r, 30));
    await transport.shutdown(200);
    await flushPromise;

    const elapsed = Date.now() - startedAt;
    expect(elapsed).toBeLessThan(1500);
  });

  it('handles repeated shutdown calls idempotently without errors', async () => {
    let calls = 0;
    const transport = new HttpTransport(
      resolveConfig({
        apiKey: 'gr_test1234_secretvalue',
        endpoint: 'http://127.0.0.1:4000',
        serviceName: 'reliability-test',
        flushInterval: 60_000,
        fetchImpl: async () => {
          calls += 1;
          return new Response(JSON.stringify({ accepted: 1 }), { status: 202 });
        },
      }),
    );

    transport.enqueue(makeEvent('shutdown_once'));
    await Promise.all([transport.shutdown(), transport.shutdown()]);
    await transport.shutdown();

    // Events enqueued after shutdown are safely dropped
    const accepted = transport.enqueue(makeEvent('after_shutdown'));
    expect(accepted).toBe(false);
    expect(calls).toBe(1);
    expect(transport.getStats().dropped).toBe(1);
  });
});
