# Tool Schema

Each tool declares more than name, description, and parameters:

- `contractVersion`
- `effect`: `read`, `write`, `destructive`, or `privileged`
- `externalSideEffect`
- `inputSchema` and `outputSchema`
- `requiredScopes`
- `requiredCapabilities`
- `confirmation`
- `idempotency`
- `audit`
- `network`
- `timeoutMs`
- `responseSizeLimitBytes`
- `dataSensitivity`
- `deprecated`

PAL must never rely on the model to classify tool risk at invocation time. The manifest is validated at install and publish time; the trusted runtime enforces it at call time.

The Acme sample uses `publisher.verified: false` because this repository does not implement a real PAL registry publisher-verification process.
