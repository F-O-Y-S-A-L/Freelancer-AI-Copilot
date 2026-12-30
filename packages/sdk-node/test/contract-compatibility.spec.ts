import { describe, expect, it } from '@jest/globals';
import { EventEmitter } from 'node:events';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import {
  GhostRequest,
  GhostRequestNestInterceptor,
  ghostExpressMiddleware,
  type ExpressLikeRequest,
  type ExpressLikeResponse,
  type TelemetryEvent,
} from '../src/index.js';

const CURRENT_DIR = path.dirname(fileURLToPath(import.meta.url));
const VALID_KEY = 'gr_feedface_contractsecret12345';

interface BackendValidatorDeps {
  plainToInstance: <T, V>(cls: new () => T, plain: V) => T;
  validate: (
    obj: object,
    opts?: { whitelist?: boolean; forbidNonWhitelisted?: boolean },
  ) => Promise<Array<{ property: string; constraints?: Record<string, string>; children?: unknown[] }>>;
  TelemetryEventDto: new () => object;
}

async function loadBackendDtoValidator(): Promise<BackendValidatorDeps> {
  const backendRoot = path.resolve(CURRENT_DIR, '../../../backend');
  await import(pathToFileURL(path.join(backendRoot, 'node_modules/reflect-metadata/Reflect.js')).href);
  const classTransformer = (await import(
    pathToFileURL(path.join(backendRoot, 'node_modules/class-transformer/cjs/index.js')).href
  )) as { plainToInstance: BackendValidatorDeps['plainToInstance'] };
  const classValidator = (await import(
    pathToFileURL(path.join(backendRoot, 'node_modules/class-validator/cjs/index.js')).href
  )) as { validate: BackendValidatorDeps['validate'] };
  const dtoPath = path.join(backendRoot, 'dist/modules/ingestion/dto/telemetry-event.dto.js');
  if (!existsSync(dtoPath)) {
    throw new Error(
      `Missing compiled backend DTO at ${dtoPath}. Run "npm run build:backend" (or "npm --prefix backend run build") before running SDK contract tests.`,
    );
  }
  const dtoModule = (await import(pathToFileURL(dtoPath).href)) as {
    TelemetryEventDto: BackendValidatorDeps['TelemetryEventDto'];
  };
  return {
    plainToInstance: classTransformer.plainToInstance,
    validate: classValidator.validate,
    TelemetryEventDto: dtoModule.TelemetryEventDto,
  };
}

describe('Phase 3 Backend Ingestion Contract Compatibility', () => {
  it('emits envelopes and events accepted strictly by backend TelemetryEventDto', async () => {
    const { plainToInstance, validate, TelemetryEventDto } = await loadBackendDtoValidator();

    const capturedEnvelopes: Array<{
      url: string;
      apiKey: string | null;
      contentType: string | null;
      body: { events: TelemetryEvent[] };
    }> = [];

    const client = new GhostRequest({
      apiKey: VALID_KEY,
      endpoint: 'http://localhost:4000',
      serviceName: 'contract-test-api',
      environment: 'staging',
      flushInterval: 60_000,
      fetchImpl: async (url, init) => {
        const headers = new Headers(init?.headers);
        capturedEnvelopes.push({
          url: String(url),
          apiKey: headers.get('x-api-key'),
          contentType: headers.get('content-type'),
          body: JSON.parse(String(init?.body ?? '{}')) as { events: TelemetryEvent[] },
        });
        return new Response(
          JSON.stringify({ data: { accepted: 1, duplicates: 0, rejected: 0 } }),
          { status: 202 },
        );
      },
    });

    // 1. Express HTTP request + nested manual span
    const mw = ghostExpressMiddleware(client);
    const req: ExpressLikeRequest = {
      method: 'POST',
      baseUrl: '/v1/invoices',
      route: { path: '/finalize' },
      originalUrl: '/v1/invoices/finalize?token=should-strip',
    };
    const emitter = new EventEmitter();
    const res: ExpressLikeResponse = {
      statusCode: 200,
      headersSent: false,
      writableEnded: false,
      setHeader: () => {},
      once: (e, fn) => emitter.once(e, fn),
    };

    await new Promise<void>((resolve) => {
      mw(req, res, async () => {
        await client.trace(
          'invoices.finalize',
          async (span) => {
            span.setMetadata('invoiceCount', 3);
          },
          { eventType: 'db.query' },
        );
        res.writableEnded = true;
        emitter.emit('finish');
        resolve();
      });
    });

    // 2. Manual failing trace
    await expect(
      client.trace('stripe.charge', async () => {
        throw new Error('Insufficient funds');
      }),
    ).rejects.toThrow('Insufficient funds');

    // 3. Standalone error capture
    client.captureError(new RangeError('Bad offset'), {
      operationName: 'export-csv',
      metadata: { offset: -5 },
    });

    // 4. NestJS interceptor event
    const interceptor = new GhostRequestNestInterceptor(client);
    await new Promise<void>((resolve) => {
      const obs = interceptor.intercept(
        {
          getType: () => 'http',
          switchToHttp: () => ({
            getRequest: () => ({ method: 'GET', path: '/health-check' }) as never,
            getResponse: () => ({ statusCode: 200 }) as never,
          }),
          getClass: () => ({ name: 'HealthController' }),
          getHandler: () => ({ name: 'check' }),
        },
        {
          handle: () => ({
            subscribe(observer) {
              observer.next?.({ ok: true });
              observer.complete?.();
              return { unsubscribe() {} };
            },
          }),
        },
      ) as { subscribe: (o: { complete?: () => void }) => void };
      obs.subscribe({ complete: resolve });
    });

    await client.shutdown();

    expect(capturedEnvelopes).toHaveLength(1);
    const envelope = capturedEnvelopes[0];
    expect(envelope.url).toBe('http://localhost:4000/api/v1/ingest/events');
    expect(envelope.apiKey).toBe(VALID_KEY);
    expect(envelope.contentType).toBe('application/json');
    expect(Array.isArray(envelope.body.events)).toBe(true);
    expect(envelope.body.events.length).toBe(5);

    for (const rawEvent of envelope.body.events) {
      const dto = plainToInstance(TelemetryEventDto, rawEvent);
      const errors = await validate(dto, {
        whitelist: true,
        forbidNonWhitelisted: true,
      });
      expect(errors).toEqual([]);
    }
  });
});
