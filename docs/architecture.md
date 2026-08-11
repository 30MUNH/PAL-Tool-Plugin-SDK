# Architecture

```mermaid
flowchart LR
  Dev[Third-party developer] --> SDK[PAL Plugin SDK]
  SDK --> Registry[Plugin registry]
  Registry --> Install[Installation and consent]
  Install --> Grants[Capability and auth grants]
  Grants --> Runtime[PAL tool runtime]
  Runtime --> API[External API or hosted plugin]
```

```mermaid
flowchart TD
  Agent[Agent tool request] --> Selection[Tool selection]
  Selection --> Policy[Trusted policy engine]
  Policy --> Schema[Schema validator]
  Schema --> Capability[Capability check]
  Capability --> Confirm[Confirmation gate]
  Confirm --> Auth[Auth broker]
  Auth --> Sandbox[Sandbox / egress gateway]
  Sandbox --> Plugin[Plugin endpoint]
  Plugin --> Output[Output validator]
  Output --> Audit[Audit event]
```

The LLM, plugin code, plugin responses, external APIs, and plugin publisher are untrusted. PAL control-plane services are trusted and deterministic.

