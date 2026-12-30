import {
  isSensitiveKey,
  redactText,
  type RedactionRules,
} from './redaction.js';

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

export function safeSerializeMetadata(
  input: Record<string, unknown> | undefined | null,
  rules: RedactionRules,
  options?: {
    maxBytes?: number;
    maxDepth?: number;
    maxKeys?: number;
    maxStringLength?: number;
    apiKeyToScrub?: string;
  },
): Record<string, unknown> | undefined {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return undefined;
  }

  const maxBytes = options?.maxBytes ?? 16384;
  const maxDepth = options?.maxDepth ?? 4;
  const maxKeys = options?.maxKeys ?? 50;
  const maxStringLength = options?.maxStringLength ?? 512;
  const seen = new WeakSet<object>();

  const clone = (value: unknown, depth: number): unknown => {
    if (value === null || value === undefined) return null;
    if (typeof value === 'boolean') return value;
    if (typeof value === 'number') return Number.isFinite(value) ? value : null;
    if (typeof value === 'bigint') return value.toString();
    if (typeof value === 'string') {
      return redactText(value, rules, maxStringLength, options?.apiKeyToScrub);
    }
    if (value instanceof Date) return value.toISOString();
    if (value instanceof Error) {
      return {
        name: value.name,
        message: redactText(
          value.message,
          rules,
          maxStringLength,
          options?.apiKeyToScrub,
        ),
      };
    }
    if (typeof value !== 'object') {
      return String(value).slice(0, 128);
    }

    if (seen.has(value)) {
      return '[Circular]';
    }
    if (depth >= maxDepth) {
      return '[MAX_DEPTH]';
    }

    seen.add(value);
    try {
      if (Array.isArray(value)) {
        return value.slice(0, 25).map((item) => clone(item, depth + 1));
      }

      const out: Record<string, unknown> = {};
      let count = 0;
      for (const [rawKey, entry] of Object.entries(value as Record<string, unknown>)) {
        if (count >= maxKeys) break;
        if (
          FORBIDDEN_KEYS.has(rawKey) ||
          rawKey.startsWith('$') ||
          rawKey.includes('.')
        ) {
          continue;
        }
        const key = rawKey.slice(0, 80);
        out[key] = isSensitiveKey(key, rules)
          ? rules.replacement
          : clone(entry, depth + 1);
        count += 1;
      }
      return out;
    } finally {
      seen.delete(value);
    }
  };

  const normalized = clone(input, 0) as Record<string, unknown>;
  if (Object.keys(normalized).length === 0) {
    return undefined;
  }

  let json: string;
  try {
    json = JSON.stringify(normalized);
  } catch {
    return { _serializationError: true };
  }

  if (Buffer.byteLength(json, 'utf8') <= maxBytes) {
    return normalized;
  }

  const trimmed: Record<string, unknown> = {};
  let usedBytes = 2;
  for (const [key, val] of Object.entries(normalized)) {
    const chunk = Buffer.byteLength(JSON.stringify({ [key]: val }), 'utf8');
    if (usedBytes + chunk > maxBytes - 32) {
      trimmed._truncated = true;
      break;
    }
    trimmed[key] = val;
    usedBytes += chunk;
  }
  return trimmed;
}

export function serializeBodyPreview(
  rawBody: unknown,
  rules: RedactionRules,
  maxBytes: number,
  apiKeyToScrub?: string,
): unknown {
  if (rawBody === undefined || rawBody === null) return undefined;
  if (typeof rawBody === 'object' && !Array.isArray(rawBody)) {
    return safeSerializeMetadata(rawBody as Record<string, unknown>, rules, {
      maxBytes,
      maxDepth: 3,
      apiKeyToScrub,
    });
  }
  if (typeof rawBody === 'string') {
    return redactText(rawBody, rules, maxBytes, apiKeyToScrub);
  }
  return redactText(String(rawBody), rules, maxBytes, apiKeyToScrub);
}
