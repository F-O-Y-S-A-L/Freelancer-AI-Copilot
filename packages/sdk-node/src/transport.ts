import type {
  ResolvedGhostRequestConfig,
  TelemetryEvent,
  TransportStats,
} from './types.js';

const PERMANENT_ERROR_STATUSES = new Set([400, 401, 403, 404, 413, 422]);
const MAX_RETRY_DELAY_MS = 15_000;
const BASE_RETRY_DELAY_MS = 250;
const MAX_BATCH_BYTES = 500_000; // Stay safely under backend 512 KB cap

export interface TransportLogger {
  debug: (message: string, meta?: Record<string, unknown>) => void;
}

function createSafeLogger(config: ResolvedGhostRequestConfig): TransportLogger {
  return {
    debug(message: string, meta?: Record<string, unknown>): void {
      if (!config.debug) return;
      const sanitized = meta
        ? Object.fromEntries(
            Object.entries(meta).filter(
              ([k]) => !k.toLowerCase().includes('apikey') && !k.toLowerCase().includes('key'),
            ),
          )
        : undefined;
      if (sanitized && Object.keys(sanitized).length > 0) {
        console.debug(`[GhostRequest] ${message}`, sanitized);
      } else {
        console.debug(`[GhostRequest] ${message}`);
      }
    },
  };
}

function parseRetryAfterMs(headerValue: string | null): number | undefined {
  if (!headerValue) return undefined;
  const trimmed = headerValue.trim();
  const seconds = Number(trimmed);
  if (Number.isFinite(seconds) && seconds >= 0) {
    return Math.min(seconds * 1000, MAX_RETRY_DELAY_MS);
  }
  const dateMs = Date.parse(trimmed);
  if (Number.isFinite(dateMs)) {
    const diff = dateMs - Date.now();
    return diff > 0 ? Math.min(diff, MAX_RETRY_DELAY_MS) : 0;
  }
  return undefined;
}

function computeBackoffMs(attempt: number, retryAfterMs?: number): number {
  if (retryAfterMs !== undefined) {
    return retryAfterMs;
  }
  const exponential = Math.min(
    BASE_RETRY_DELAY_MS * Math.pow(2, attempt),
    MAX_RETRY_DELAY_MS,
  );
  const jitter = Math.floor(Math.random() * Math.min(250, exponential * 0.25));
  return exponential + jitter;
}

function sleep(ms: number, signal?: AbortSignal): Promise<boolean> {
  if (signal?.aborted) return Promise.resolve(false);
  return new Promise((resolve) => {
    const onAbort = (): void => {
      clearTimeout(timer);
      resolve(false);
    };
    const timer = setTimeout(() => {
      if (signal) signal.removeEventListener('abort', onAbort);
      resolve(true);
    }, ms);
    if (typeof timer.unref === 'function') {
      timer.unref();
    }
    if (signal) {
      signal.addEventListener('abort', onAbort, { once: true });
    }
  });
}

export class HttpTransport {
  private readonly buffer: TelemetryEvent[] = [];
  private readonly logger: TransportLogger;
  private timer: NodeJS.Timeout | null = null;
  private activeFlush: Promise<void> | null = null;
  private isShuttingDown = false;
  private isShutdownComplete = false;
  private readonly shutdownController = new AbortController();
  private stats: TransportStats = {
    queued: 0,
    sent: 0,
    dropped: 0,
    failed: 0,
  };

  constructor(private readonly config: ResolvedGhostRequestConfig) {
    this.logger = createSafeLogger(config);
    if (this.config.enabled) {
      this.startTimer();
    }
  }

  private startTimer(): void {
    if (this.timer || this.isShuttingDown) return;
    this.timer = setInterval(() => {
      void this.flush();
    }, this.config.flushInterval);
    if (typeof this.timer.unref === 'function') {
      this.timer.unref();
    }
  }

  private stopTimer(): void {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  enqueue(event: TelemetryEvent): boolean {
    if (!this.config.enabled || this.isShuttingDown || this.isShutdownComplete) {
      this.stats.dropped += 1;
      return false;
    }

    if (this.buffer.length >= this.config.maxBufferSize) {
      // Drop oldest buffered event to bound memory safely
      this.buffer.shift();
      this.stats.dropped += 1;
      this.logger.debug('Buffer full; dropped oldest telemetry event', {
        maxBufferSize: this.config.maxBufferSize,
      });
    }

    this.buffer.push(event);
    this.stats.queued += 1;

    if (this.buffer.length >= this.config.maxBatchSize) {
      void this.flush();
    }

    return true;
  }

  getStats(): TransportStats {
    return { ...this.stats };
  }

  getBufferedCount(): number {
    return this.buffer.length;
  }

  private takeNextBatch(): TelemetryEvent[] {
    const batch: TelemetryEvent[] = [];
    let byteCount = 16; // {"events":[]}

    while (this.buffer.length > 0 && batch.length < this.config.maxBatchSize) {
      const next = this.buffer[0];
      let eventBytes: number;
      try {
        eventBytes = Buffer.byteLength(JSON.stringify(next), 'utf8') + 1;
      } catch {
        // Drop unserializable event instead of stalling buffer
        this.buffer.shift();
        this.stats.dropped += 1;
        continue;
      }

      if (eventBytes > MAX_BATCH_BYTES) {
        this.buffer.shift();
        this.stats.dropped += 1;
        this.logger.debug('Dropped event exceeding max batch payload size', {
          eventId: next.eventId,
          bytes: eventBytes,
        });
        continue;
      }

      if (batch.length > 0 && byteCount + eventBytes > MAX_BATCH_BYTES) {
        break;
      }

      this.buffer.shift();
      batch.push(next);
      byteCount += eventBytes;
    }

    return batch;
  }

  private async sendBatchWithRetry(batch: TelemetryEvent[]): Promise<void> {
    if (batch.length === 0) return;

    let payload: string;
    try {
      payload = JSON.stringify({ events: batch });
    } catch {
      this.stats.failed += batch.length;
      return;
    }

    const maxAttempts = this.config.maxRetries + 1;

    for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
      const controller = new AbortController();
      const timeoutHandle = setTimeout(() => {
        controller.abort();
      }, this.config.requestTimeout);
      if (typeof timeoutHandle.unref === 'function') {
        timeoutHandle.unref();
      }

      try {
        const response = await this.config.fetchImpl(this.config.ingestUrl, {
          method: 'POST',
          headers: {
            'content-type': 'application/json',
            'x-api-key': this.config.apiKey,
            'user-agent': 'ghost-request-node/0.1.0',
          },
          body: payload,
          signal: controller.signal,
        });

        clearTimeout(timeoutHandle);

        if (response.status === 200 || response.status === 201 || response.status === 202) {
          this.stats.sent += batch.length;
          this.logger.debug('Delivered telemetry batch', {
            status: response.status,
            count: batch.length,
          });
          return;
        }

        if (response.status === 207) {
          let acceptedCount = batch.length;
          try {
            const body = (await response.json()) as {
              data?: { accepted?: number; duplicates?: number; rejected?: number };
              accepted?: number;
              duplicates?: number;
              rejected?: number;
            };
            const summary = body.data ?? body;
            const ok = (summary.accepted ?? 0) + (summary.duplicates ?? 0);
            const rejected = summary.rejected ?? 0;
            if (ok > 0 || rejected > 0) {
              acceptedCount = ok;
              this.stats.failed += rejected;
            }
          } catch {
            // Keep conservative sent estimate if body cannot be parsed
          }
          this.stats.sent += acceptedCount;
          this.logger.debug('Partial telemetry batch accepted (207)', {
            accepted: acceptedCount,
            batchSize: batch.length,
          });
          return;
        }

        if (PERMANENT_ERROR_STATUSES.has(response.status)) {
          this.stats.failed += batch.length;
          this.logger.debug('Permanent ingestion error; dropping batch without retry', {
            status: response.status,
            count: batch.length,
          });
          return;
        }

        const isRetryable = response.status === 429 || response.status >= 500;
        if (!isRetryable || attempt >= maxAttempts - 1) {
          this.stats.failed += batch.length;
          this.logger.debug('Telemetry batch failed after retries', {
            status: response.status,
            attempts: attempt + 1,
            count: batch.length,
          });
          return;
        }

        const retryAfterMs =
          response.status === 429
            ? parseRetryAfterMs(response.headers?.get?.('retry-after') ?? null)
            : undefined;
        const delayMs = computeBackoffMs(attempt, retryAfterMs);
        this.logger.debug('Retrying telemetry batch', {
          status: response.status,
          attempt: attempt + 1,
          delayMs,
        });
        await sleep(delayMs, this.shutdownController.signal);
      } catch (err) {
        clearTimeout(timeoutHandle);
        if (this.isShuttingDown || attempt >= maxAttempts - 1) {
          this.stats.failed += batch.length;
          this.logger.debug('Network/timeout error sending telemetry batch', {
            errorName: err instanceof Error ? err.name : 'Error',
            attempts: attempt + 1,
            count: batch.length,
          });
          return;
        }
        const delayMs = computeBackoffMs(attempt);
        this.logger.debug('Transient error; retrying telemetry batch', {
          errorName: err instanceof Error ? err.name : 'Error',
          attempt: attempt + 1,
          delayMs,
        });
        await sleep(delayMs, this.shutdownController.signal);
      }
    }
  }

  async flush(): Promise<void> {
    if (!this.config.enabled) return;

    if (this.activeFlush) {
      await this.activeFlush;
      if (this.buffer.length === 0) return;
    }

    const run = async (): Promise<void> => {
      while (this.buffer.length > 0) {
        const batch = this.takeNextBatch();
        if (batch.length === 0) break;
        await this.sendBatchWithRetry(batch);
      }
    };

    this.activeFlush = run().finally(() => {
      this.activeFlush = null;
    });

    await this.activeFlush;
  }

  async shutdown(timeoutMs?: number): Promise<void> {
    if (this.isShutdownComplete) return;
    this.isShuttingDown = true;
    this.stopTimer();

    const deadlineMs = timeoutMs ?? this.config.shutdownTimeout;

    let timerHandle: NodeJS.Timeout | undefined;
    try {
      await Promise.race([
        this.flush(),
        new Promise<void>((resolve) => {
          timerHandle = setTimeout(() => {
            this.logger.debug('Shutdown timed out before buffer finished draining', {
              remaining: this.buffer.length,
              timeoutMs: deadlineMs,
            });
            resolve();
          }, deadlineMs);
          if (typeof timerHandle.unref === 'function') {
            timerHandle.unref();
          }
        }),
      ]);
    } finally {
      if (timerHandle) clearTimeout(timerHandle);
      this.shutdownController.abort();
      this.isShutdownComplete = true;
    }
  }
}
