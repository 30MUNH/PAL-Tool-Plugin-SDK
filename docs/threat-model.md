# Threat Model

The primary security posture is explicit distrust of LLM output and plugin-controlled surfaces. The LLM may request a tool call, but cannot grant capabilities, bypass confirmation, alter network allowlists, or see credentials.

Compromised plugins are contained by scoped auth credentials, network egress policy, output validation, response limits, audit, revocation, and registry kill switches. These measures reduce blast radius; they do not promise absolute security.

