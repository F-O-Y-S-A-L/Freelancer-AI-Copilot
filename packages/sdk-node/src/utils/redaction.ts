import type { RedactionConfig } from "../types.js";

const DEFAULT_SENSITIVE_KEYS = [
  "authorization",
  "cookie",
  "set-cookie",
  "password",
  "passwd",
  "secret",
  "token",
  "access_token",
  "accesstoken",
  "refresh_token",
  "refreshtoken",
  "api_key",
  "apikey",
  "x-api-key",
  "client_secret",
  "private_key",
  "credential",
  "session",
  "bearer",
  "ssn",
  "credit_card",
  "card_number",
  "cvv",
  "env",
];

const DEFAULT_SENSITIVE_QUERY_PARAMS = [
  "token",
  "access_token",
  "refresh_token",
  "api_key",
  "apikey",
  "key",
  "secret",
  "password",
  "passwd",
  "sig",
  "signature",
  "auth",
  "code",
  "session",
  "sessionid",
];

export interface RedactionRules {
  keys: string[];
  queryParams: Set<string>;
  replacement: string;
}

export function buildRedactionRules(config?: RedactionConfig): RedactionRules {
  const extraKeys = (config?.additionalKeys ?? []).map((k) => k.toLowerCase());
  const extraParams = (config?.additionalQueryParams ?? []).map((k) =>
    k.toLowerCase(),
  );
  return {
    keys: [...DEFAULT_SENSITIVE_KEYS, ...extraKeys],
    queryParams: new Set([...DEFAULT_SENSITIVE_QUERY_PARAMS, ...extraParams]),
    replacement: config?.replacement ?? "[REDACTED]",
  };
}

export function isSensitiveKey(key: string, rules: RedactionRules): boolean {
  const lower = key.toLowerCase();

  if (lower === "environment") return false;

  return rules.keys.some(
    (pattern) => lower === pattern || lower.includes(pattern),
  );
}

export function redactText(
  input: string,
  rules: RedactionRules,
  maxLength: number,
  apiKeyToScrub?: string,
): string {
  let out = input
    .replace(/Bearer\s+[A-Za-z0-9._-]+/gi, `Bearer ${rules.replacement}`)
    .replace(
      /eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+/g,
      rules.replacement,
    )
    .replace(/\bgr_[0-9a-f]{8}_[A-Za-z0-9_-]{8,}\b/g, rules.replacement)
    .replace(/\bsk_live_[A-Za-z0-9_-]+\b/g, rules.replacement)
    .replace(
      /(password|passwd|secret|token|api[_-]?key)=([^&\s]+)/gi,
      `$1=${rules.replacement}`,
    );

  if (apiKeyToScrub && apiKeyToScrub.length > 4) {
    out = out.split(apiKeyToScrub).join(rules.replacement);
  }

  if (out.length > maxLength) {
    out = `${out.slice(0, maxLength)}...[truncated]`;
  }
  return out;
}

export function redactHeaders(
  headers: Record<string, string | string[] | undefined>,
  rules: RedactionRules,
): Record<string, string> {
  const sanitized: Record<string, string> = {};
  for (const [rawKey, val] of Object.entries(headers)) {
    if (val === undefined) continue;
    const key = rawKey.toLowerCase();
    if (isSensitiveKey(key, rules)) {
      sanitized[key] = rules.replacement;
    } else {
      const joined = Array.isArray(val) ? val.join(", ") : val;
      sanitized[key] = redactText(joined, rules, 256);
    }
  }
  return sanitized;
}

export function sanitizeUrl(
  rawUrl: string,
  rules: RedactionRules,
  options?: { includeQueryParams?: boolean; maxLength?: number },
): string {
  const includeQuery = options?.includeQueryParams ?? false;
  const maxLength = options?.maxLength ?? 2048;
  const trimmed = rawUrl.trim();
  if (!trimmed) return "/";

  const isRelative = trimmed.startsWith("/");
  try {
    const parsed = isRelative
      ? new URL(trimmed, "http://placeholder.local")
      : new URL(trimmed);

    if (
      !isRelative &&
      parsed.protocol !== "http:" &&
      parsed.protocol !== "https:"
    ) {
      return "[DISALLOWED_SCHEME]";
    }

    parsed.username = "";
    parsed.password = "";
    parsed.hash = "";

    if (!includeQuery) {
      parsed.search = "";
    } else {
      for (const key of Array.from(parsed.searchParams.keys())) {
        if (
          rules.queryParams.has(key.toLowerCase()) ||
          isSensitiveKey(key, rules)
        ) {
          parsed.searchParams.set(key, rules.replacement);
        }
      }
    }

    const result = isRelative
      ? `${parsed.pathname}${parsed.search}`
      : parsed.toString();

    return redactText(result, rules, maxLength).replace(
      /%5BREDACTED%5D/gi,
      rules.replacement,
    );
  } catch {
    const withoutFragment = trimmed.split("#")[0];
    const stripped = includeQuery
      ? withoutFragment
      : withoutFragment.split("?")[0];
    return redactText(stripped, rules, maxLength);
  }
}
