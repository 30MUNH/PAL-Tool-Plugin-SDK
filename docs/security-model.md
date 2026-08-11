# Security Model

## Trust Boundaries

```mermaid
flowchart LR
  subgraph Untrusted
    LLM[LLM output]
    Publisher[Plugin publisher]
    Code[Plugin code]
    Response[Plugin response]
    External[External APIs]
  end
  subgraph Trusted[Trusted PAL control plane]
    Schema[Schema validator]
    Policy[Policy engine]
    Auth[Auth broker]
    Vault[Secret vault]
    Capability[Capability engine]
    Confirm[Confirmation gate]
    Sandbox[Sandbox / network gateway]
    Audit[Audit service]
  end
  LLM --> Policy
  Policy --> Schema
  Schema --> Capability
  Capability --> Confirm
  Confirm --> Auth
  Auth --> Sandbox
  Sandbox --> Code
  Code --> Response
  Response --> Schema
  Schema --> Audit
```

## Threats And Mitigations

| Threat | Required mitigation |
| --- | --- |
| Prompt injection causes dangerous invocation | policy + capabilities + confirmation |
| Plugin steals credentials | auth broker + secret isolation |
| Credential leakage into model context | secret boundary |
| SSRF | network policy |
| Cross-tenant access | workspace/tenant scoped grants |
| Arbitrary code execution | sandbox |
| Resource exhaustion | CPU/RAM/time quotas |
| Malformed output | schema validation |
| Oversized output | response-size limit |
| Retry duplicates write | idempotency |
| Permission escalation | permission diff + re-consent |
| Compromised plugin release | signing + hash + immutable versions |
| Supply-chain compromise | SBOM + scanning |
| Silent breaking update | version pinning |
| Sensitive data leakage | output policy/redaction |
| Replay | scoped credentials, idempotency keys, nonces where appropriate |

## Error Handling

The local SDK returns stable error codes for implemented failures. Production PAL should extend the same style for authentication-required, rate-limited, plugin-unavailable, and version-incompatible states. See `docs/error-model.md`.
