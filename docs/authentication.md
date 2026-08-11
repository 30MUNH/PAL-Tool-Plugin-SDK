# Authentication

PROPOSED PAL PLATFORM EXTENSION.

```mermaid
flowchart TD
  User[User or admin] --> Consent[OAuth/API-key consent]
  Consent --> Broker[PAL Auth Broker]
  Broker --> Vault[Encrypted secret vault]
  Broker --> Scope[Granted scopes]
  Scope --> Token[Short-lived invocation credential]
  Token --> Plugin[Plugin call]
  Agent[LLM context] -. sees only tool name and schema .-> Runtime[PAL runtime]
  Runtime --> Broker
```

The model sees that `acme.customer_lookup` exists. It never sees access tokens, refresh tokens, API keys, client secrets, or service-account material.

Credential lifecycle:

- Store credentials encrypted at rest under tenant, workspace, user, and plugin bindings.
- Issue short-lived access credentials only inside the trusted runtime.
- Refresh and revoke credentials through the broker.
- Enforce requested scopes against granted scopes before invocation.
- Redact secrets from traces, logs, and audit events.

