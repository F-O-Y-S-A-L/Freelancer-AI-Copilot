import { describe, expect, it, jest } from '@jest/globals';
import { resolveConfig } from '../src/config.js';
import { HttpTransport } from '../src/transport.js';
import type { TelemetryEvent } from '../src/types.js';

const VALID_KEY = 'gr_12345678_transportsecretvalue';

function makeEvent(i: number): TelemetryEvent {
  return {
    schemaVersion: '1.0',
    eventId: `evt_test_${String(i).padStart(6, '0')}`,
    traceId: 'tr_transport_0001',
    spanId: `sp_${String(i).padStart(4, '0')}`,
    parentSpanId: null,
    timestamp: new Date().toISOString(),
    eventType: 'custom',
    serviceName: 'transport-test',
    environment: 'test',
    operationName: `op-${i}`,
    duration: 5,
    status: 'ok',
  };
}

describe('HttpTransport', () => {
  it('sends batched events with x-api-key header and updates stats', async () => {
    const calls: Array<{ url: string; apiKey: string | null; count: number }> = [];
    const fetchImpl: typeof fetch = async (input, init) => {
      const headers = new Headers(init?.headers);
      const body = JSON.parse(String(init?.body)) as { events: TelemetryEvent[] };
      calls.push({
        url: String(input),
        apiKey: headers.get('x-api-key'),
        count: body.events.length,
      });
      return new Response(JSON.stringify({ data: { accepted: body.events.length } }), {
        status: 202,
      });
    };

    const transport = new HttpTransport(
      resolveConfig({
        apiKey: VALID_KEY,
        endpoint: 'https://ghostrequest-backend.vercel.app',
        serviceName: 'svc',
        maxBatchSize: 2,
        flushInterval: 60_000,
        fetchImpl,
      }),
    );

    transport.enqueue(makeEvent(1));
    transport.enqueue(makeEvent(2));
    transport.enqueue(makeEvent(3));
    await transport.shutdown();

    expect(calls.every((c) => c.apiKey === VALID_KEY)).toBe(true);
    expect(calls.reduce((sum, c) => sum + c.count, 0)).toBe(3);
    expect(transport.getStats().sent).toBe(3);
    expect(transport.getStats().failed).toBe(0);
  });

  it('retries 500 and 429 with Retry-After, and does not retry permanent 400/401/403', async () => {
    let serverErrAttempts = 0;
    const retry500Transport = new HttpTransport(
      resolveConfig({
        apiKey: VALID_KEY,
        serviceName: 'svc',
        maxRetries: 2,
        flushInterval: 60_000,
        fetchImpl: async () => {
          serverErrAttempts += 1;
          if (serverErrAttempts < 3) {
            return new Response('err', { status: 500 });
          }
          return new Response('{}', { status: 202 });
        },
      }),
    );
    retry500Transport.enqueue(makeEvent(1));
    await retry500Transport.flush();
    await retry500Transport.shutdown();
    expect(serverErrAttempts).toBe(3);
    expect(retry500Transport.getStats().sent).toBe(1);

    let rateLimitAttempts = 0;
    const retry429Transport = new HttpTransport(
      resolveConfig({
        apiKey: VALID_KEY,
        serviceName: 'svc',
        maxRetries: 1,
        flushInterval: 60_000,
        fetchImpl: async () => {
          rateLimitAttempts += 1;
          if (rateLimitAttempts === 1) {
            return new Response('too many', {
              status: 429,
              headers: { 'retry-after': '0' },
            });
          }
          return new Response('{}', { status: 202 });
        },
      }),
    );
    retry429Transport.enqueue(makeEvent(2));
    await retry429Transport.flush();
    await retry429Transport.shutdown();
    expect(rateLimitAttempts).toBe(2);
    expect(retry429Transport.getStats().sent).toBe(1);

    for (const status of [400, 401, 403]) {
      let attempts = 0;
      const permanentTransport = new HttpTransport(
        resolveConfig({
          apiKey: VALID_KEY,
          serviceName: 'svc',
          maxRetries: 3,
          flushInterval: 60_000,
          fetchImpl: async () => {
            attempts += 1;
            return new Response('nope', { status });
          },
        }),
      );
      permanentTransport.enqueue(makeEvent(status));
      await permanentTransport.flush();
      await permanentTransport.shutdown();
      expect(attempts).toBe(1);
      expect(permanentTransport.getStats().failed).toBe(1);
    }
  });

  it('aborts hung requests on timeout and never throws to the host application', async () => {
    const transport = new HttpTransport(
      resolveConfig({
        apiKey: VALID_KEY,
        serviceName: 'svc',
        requestTimeout: 40,
        maxRetries: 0,
        flushInterval: 60_000,
        fetchImpl: async (_url, init) =>
          new Promise<Response>((_resolve, reject) => {
            init?.signal?.addEventListener('abort', () => {
              reject(new Error('AbortError'));
            });
          }),
      }),
    );

    transport.enqueue(makeEvent(1));
    await expect(transport.flush()).resolves.toBeUndefined();
    await transport.shutdown();
    expect(transport.getStats().failed).toBe(1);
  });

  it('drops oldest events when buffer overflows maxBufferSize', async () => {
    const sentIds: string[] = [];
    const transport = new HttpTransport(
      resolveConfig({
        apiKey: VALID_KEY,
        serviceName: 'svc',
        maxBufferSize: 3,
        maxBatchSize: 10,
        flushInterval: 60_000,
        fetchImpl: async (_url, init) => {
          const body = JSON.parse(String(init?.body)) as { events: TelemetryEvent[] };
          sentIds.push(...body.events.map((e) => e.eventId));
          return new Response('{}', { status: 202 });
        },
      }),
    );

    for (let i = 1; i <= 5; i += 1) {
      transport.enqueue(makeEvent(i));
    }
    await transport.shutdown();

    expect(transport.getStats().dropped).toBe(2);
    expect(sentIds).toEqual(['evt_test_000003', 'evt_test_000004', 'evt_test_000005']);
  });

  it('handles overlapping flushes and idempotent shutdown safely', async () => {
    let inFlight = 0;
    let maxConcurrent = 0;

    const transport = new HttpTransport(
      resolveConfig({
        apiKey: VALID_KEY,
        serviceName: 'svc',
        maxBatchSize: 2,
        flushInterval: 60_000,
        fetchImpl: async (_url, init) => {
          inFlight += 1;
          maxConcurrent = Math.max(maxConcurrent, inFlight);
          await new Promise((r) => setTimeout(r, 20));
          inFlight -= 1;
          const body = JSON.parse(String(init?.body)) as { events: TelemetryEvent[] };
          return new Response(JSON.stringify({ data: { accepted: body.events.length } }), {
            status: 202,
          });
        },
      }),
    );

    transport.enqueue(makeEvent(1));
    transport.enqueue(makeEvent(2));
    transport.enqueue(makeEvent(3));

    await Promise.all([transport.flush(), transport.flush()]);
    await Promise.all([transport.shutdown(), transport.shutdown()]);

    expect(maxConcurrent).toBe(1);
    expect(transport.getStats().sent).toBe(3);
  });

  it('never logs apiKey even when debug logging is enabled', async () => {
    const debugSpy = jest.spyOn(console, 'debug').mockImplementation(() => {});
    const transport = new HttpTransport(
      resolveConfig({
        apiKey: VALID_KEY,
        serviceName: 'svc',
        debug: true,
        flushInterval: 60_000,
        fetchImpl: async () => new Response('{}', { status: 202 }),
      }),
    );

    transport.enqueue(makeEvent(1));
    await transport.shutdown();

    const serializedCalls = JSON.stringify(debugSpy.mock.calls);
    expect(serializedCalls).not.toContain(VALID_KEY);
    debugSpy.mockRestore();
  });
});
