# SDK Design

The SDK exposes:

- `definePlugin`
- `validatePlugin`
- `validateJson`
- `evaluateToolRisk`
- `effectiveCapabilities`
- `evaluateInvocation`
- `diffManifests`
- `redactSecrets`
- `ErrorCodes`

`packages/sdk/index.mjs` is intentionally small, but it validates real contracts: plugin identity, SemVer, HTTPS runtime URLs, duplicate tool names, declared capabilities, auth scopes, network hosts, destructive confirmation rules, write idempotency, schema validation, output size, and secret redaction.

Type declarations live in `packages/sdk/index.d.ts`.

Invocation failures return deterministic error codes such as `SCHEMA_INVALID`, `PERMISSION_DENIED`, `AUTH_SCOPE_MISSING`, `CONFIRMATION_REQUIRED`, `NETWORK_DENIED`, `TIMEOUT`, `RESPONSE_TOO_LARGE`, and `OUTPUT_INVALID`. See `docs/error-model.md`.
