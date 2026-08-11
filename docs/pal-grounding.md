# PAL / MindPal Grounding

This project separates public evidence from proposed platform extensions.

## Verified Public Capabilities

- MindPal publicly describes itself as a platform for building AI agents and multi-agent workflows.
- MindPal publicly advertises MCP support: users can connect agents to external tools by adding an MCP server URL in agent settings.
- MindPal's public MCP page names compatible MCP servers including Zapier MCP and Composio MCP.
- MindPal's public MCP page says agents can access external data and actions through MCP.

Sources checked on 2026-08-11:

- https://docs.mindpal.space/
- https://mindpal.space/mcp

## Unknown / Not Verified From Public Evidence

- Native PAL Plugin SDK.
- PAL plugin registry.
- Hosted PAL plugin runtime.
- PAL-managed plugin signing, SBOM scanning, immutable registry releases, or permission-diff re-consent.
- PAL Auth Broker with the exact secret-vault design described here.
- PAL-specific capability grants and version pinning.

## Proposed PAL Platform Extensions

Everything in this repository named as SDK, registry, signing, hosted runtime, auth broker, capability grants, permission-diff re-consent, and SBOM scanning is a proposed PAL platform extension unless this document explicitly lists it as verified.

