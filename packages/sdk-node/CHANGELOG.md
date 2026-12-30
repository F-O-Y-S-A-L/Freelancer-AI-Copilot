# Changelog — @ghost-request/node

All notable changes to `@ghost-request/node` follow [Semantic Versioning](https://semver.org/).

## 0.1.0 — Public Beta (2026-12-22)

### Added
- Zero-dependency Node.js SDK targeting Node.js `>=18.17.0` with dual ESM/CommonJS builds and TypeScript declarations.
- Automatic HTTP lifecycle capture middleware for Express (`ghostExpressMiddleware`, `ghostExpressErrorMiddleware`) and NestJS (`createGhostNestMiddleware`, `GhostRequestNestInterceptor`, `GhostRequestLifecycle`).
- Manual nested span tracing via `ghost.trace()` using `AsyncLocalStorage` context propagation.
- Standalone error capture (`ghost.captureError()`).
- Secure redaction defaults (headers, cookies, query params off by default, bodies off by default, API key scrubbing, prototype/NoSQL key stripping).
- Bounded in-memory batching transport with exponential backoff + jitter, HTTP `429` (`Retry-After`) handling, abort-aware shutdown cancellation, and idempotent `shutdown()`.
- Contract compatibility tests targeting ingestion schema version `1.0`.
