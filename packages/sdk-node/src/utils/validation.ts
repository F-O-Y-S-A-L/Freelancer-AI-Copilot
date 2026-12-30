import type { GhostRequestConfig } from '../types.js';

export class GhostRequestConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'GhostRequestConfigError';
  }
}

export function validateConfig(config: GhostRequestConfig): void {
  if (!config || typeof config !== 'object') {
    throw new GhostRequestConfigError('Configuration object is required.');
  }

  if (typeof config.apiKey !== 'string' || config.apiKey.trim().length < 8) {
    throw new GhostRequestConfigError(
      'A valid "apiKey" string is required to initialize GhostRequest.',
    );
  }

  if (
    typeof config.serviceName !== 'string' ||
    config.serviceName.trim().length === 0 ||
    config.serviceName.trim().length > 120
  ) {
    throw new GhostRequestConfigError(
      '"serviceName" must be a non-empty string (max 120 characters).',
    );
  }

  if (config.endpoint !== undefined) {
    try {
      const parsed = new URL(config.endpoint);
      if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
        throw new Error('Unsupported scheme');
      }
    } catch {
      throw new GhostRequestConfigError(
        '"endpoint" must be a valid http:// or https:// URL.',
      );
    }
  }

  if (
    config.sampleRate !== undefined &&
    (typeof config.sampleRate !== 'number' ||
      !Number.isFinite(config.sampleRate) ||
      config.sampleRate < 0 ||
      config.sampleRate > 1)
  ) {
    throw new GhostRequestConfigError('"sampleRate" must be between 0 and 1.');
  }

  const positiveInts: Array<[string, number | undefined]> = [
    ['flushInterval', config.flushInterval],
    ['maxBatchSize', config.maxBatchSize],
    ['maxBufferSize', config.maxBufferSize],
    ['requestTimeout', config.requestTimeout],
    ['shutdownTimeout', config.shutdownTimeout],
    ['maxMetadataBytes', config.maxMetadataBytes],
    ['maxStackTraceChars', config.maxStackTraceChars],
    ['maxBodyBytes', config.maxBodyBytes],
  ];

  for (const [name, value] of positiveInts) {
    if (value !== undefined && (!Number.isFinite(value) || value <= 0)) {
      throw new GhostRequestConfigError(`"${name}" must be a positive number.`);
    }
  }

  if (
    config.maxBatchSize !== undefined &&
    config.maxBatchSize > 100
  ) {
    throw new GhostRequestConfigError(
      '"maxBatchSize" cannot exceed 100 events (backend ingestion contract limit).',
    );
  }

  if (
    config.maxRetries !== undefined &&
    (!Number.isInteger(config.maxRetries) ||
      config.maxRetries < 0 ||
      config.maxRetries > 10)
  ) {
    throw new GhostRequestConfigError(
      '"maxRetries" must be an integer between 0 and 10.',
    );
  }
}
