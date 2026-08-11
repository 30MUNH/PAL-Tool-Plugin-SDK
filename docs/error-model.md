# Error Model

The simulator returns deterministic error codes plus short safe messages. Errors do not include secrets, raw credentials, provider internals, or unnecessary infrastructure details.

Implemented codes:

- `TOOL_NOT_FOUND`
- `SCHEMA_INVALID`
- `PERMISSION_DENIED`
- `AUTH_SCOPE_MISSING`
- `CONFIRMATION_REQUIRED`
- `NETWORK_DENIED`
- `IDEMPOTENCY_REQUIRED`
- `TIMEOUT`
- `RESPONSE_TOO_LARGE`
- `OUTPUT_INVALID`

Recommended architectural codes for production PAL runtime extensions:

- `AUTH_REQUIRED`
- `RATE_LIMITED`
- `PLUGIN_UNAVAILABLE`
- `VERSION_INCOMPATIBLE`

The local code demonstrates schema, permission, scope, confirmation, network, retry-safety, timeout, output-size, and output-schema failures.
