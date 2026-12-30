import { describe, expect, it } from "@jest/globals";
import {
  buildRedactionRules,
  redactHeaders,
  redactText,
  sanitizeUrl,
} from "../src/utils/redaction.js";
import {
  safeSerializeMetadata,
  serializeBodyPreview,
} from "../src/utils/serialization.js";
import { extractErrorInfo } from "../src/tracer.js";

describe("Redaction & Safe Serialization", () => {
  const rules = buildRedactionRules({ additionalKeys: ["x-custom-secret"] });
  const apiKey = "gr_deadbeef_supersecretkey99999";

  it("redacts sensitive headers case-insensitively", () => {
    const out = redactHeaders(
      {
        Authorization: "Bearer eyJhbGciOiJIUzI1NiJ9.payload.sig",
        Cookie: "sid=abc123",
        "X-API-Key": apiKey,
        "X-Custom-Secret": "top-secret",
        "Content-Type": "application/json",
      },
      rules,
    );

    expect(out["authorization"]).toBe("[REDACTED]");
    expect(out["cookie"]).toBe("[REDACTED]");
    expect(out["x-api-key"]).toBe("[REDACTED]");
    expect(out["x-custom-secret"]).toBe("[REDACTED]");
    expect(out["content-type"]).toBe("application/json");
  });

  it("strips query params by default and redacts sensitive params when opted in", () => {
    const url =
      "https://user:pass@api.example.com/v1/login?token=abc&page=2#frag";

    expect(sanitizeUrl(url, rules)).toBe("https://api.example.com/v1/login");

    const withQuery = sanitizeUrl(url, rules, { includeQueryParams: true });
    expect(withQuery).toContain("page=2");
    expect(withQuery).not.toContain("abc");
    expect(withQuery).not.toContain("user:pass");
    expect(withQuery).not.toContain("#frag");
    expect(withQuery).toContain("token=[REDACTED]");

    expect(sanitizeUrl("javascript:alert(1)", rules)).toBe(
      "[DISALLOWED_SCHEME]",
    );
    expect(sanitizeUrl("/orders/12?api_key=secret123", rules)).toBe(
      "/orders/12",
    );
  });

  it("handles circular references, BigInt, Date, Error, $operators, and __proto__", () => {
    const circular: Record<string, unknown> = { ok: true };
    circular.self = circular;

    const input: Record<string, unknown> = {
      circular,
      big: BigInt("9007199254740993"),
      at: new Date("2026-12-22T00:00:00.000Z"),
      err: new Error(`failed bearer secret.token.value ${apiKey}`),
      password: "plaintext-password",
      $where: "malicious",
      "nested.dot": "blocked",
      safe: "hello",
    };
    Object.defineProperty(input, "__proto__", {
      value: { polluted: true },
      enumerable: true,
    });

    const out = safeSerializeMetadata(input, rules, { apiKeyToScrub: apiKey })!;
    expect((out.circular as Record<string, unknown>).self).toBe("[Circular]");
    expect(out.big).toBe("9007199254740993");
    expect(out.at).toBe("2026-12-22T00:00:00.000Z");
    expect(out.password).toBe("[REDACTED]");
    expect(out.$where).toBeUndefined();
    expect(out["nested.dot"]).toBeUndefined();
    expect(Object.prototype.hasOwnProperty.call(out, "__proto__")).toBe(false);
    expect((out.err as { message: string }).message).not.toContain(apiKey);
    expect((out.err as { message: string }).message).toContain("[REDACTED]");
  });

  it("truncates oversized metadata and stack traces safely", () => {
    const hugeMeta: Record<string, unknown> = {};
    for (let i = 0; i < 40; i += 1) {
      hugeMeta[`field_${i}`] = "x".repeat(200);
    }

    const out = safeSerializeMetadata(hugeMeta, rules, { maxBytes: 1024 })!;
    expect(Buffer.byteLength(JSON.stringify(out), "utf8")).toBeLessThanOrEqual(
      1024,
    );
    expect(out._truncated).toBe(true);

    const err = new Error("Boom");
    err.stack = "Error: Boom\n" + "    at fn (file.ts:1:1)\n".repeat(200);
    const info = extractErrorInfo(err, rules, 250, apiKey);
    expect(info.stackTrace!.length).toBeLessThanOrEqual(270);
    expect(info.stackTrace!).toContain("...[truncated]");
  });

  it("scrubs API key patterns in plain text and opt-in body previews", () => {
    expect(redactText(`Key=${apiKey}`, rules, 200, apiKey)).not.toContain(
      apiKey,
    );

    const bodyPreview = serializeBodyPreview(
      { email: "dev@example.com", password: "secret", apiKey },
      rules,
      512,
      apiKey,
    ) as Record<string, unknown>;

    expect(bodyPreview.email).toBe("dev@example.com");
    expect(bodyPreview.password).toBe("[REDACTED]");
    expect(bodyPreview.apiKey).toBe("[REDACTED]");
  });

  it("preserves environment metadata while redacting exact env keys and raw JWT/provider secrets", () => {
    const out = safeSerializeMetadata(
      {
        environment: "production",
        env: { DB_PASSWORD: "secret" },
        dotenv: "SECRET=1",
        note: "raw eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.dozjgNryP4J3jVmNHl0w5N_XgL0n3I9PlFUP0THsR8U",
        providerKey: "sk_" + "live_" + "51AbCdEfGhIjKlMnOpQrStUvWx",
      },
      rules,
    )!;

    expect(out.environment).toBe("production");
    expect(out.env).toBe("[REDACTED]");
    expect(out.dotenv).toBe("[REDACTED]");
    expect(out.note).toBe("raw [REDACTED]");
    expect(out.providerKey).toBe("[REDACTED]");
  });
});
