# PAL Tool / Plugin SDK Design

This project proposes a safe third-party extension system for PAL: manifest contracts, SDK validation, permission grants, auth boundaries, sandbox/network controls, versioning, registry lifecycle, audit, and a reviewer portal.

## Verified vs Proposed

Verified public MindPal behavior: MindPal advertises agent/workflow building and remote MCP tool connectivity by URL, including Zapier and Composio MCP options. See `docs/pal-grounding.md`.

Proposed PAL platform extensions: this SDK, plugin registry, signing, hosted runtime, auth broker, capability grants, version pinning, permission-diff re-consent, and SBOM scanning.

## Implemented Locally

| Assignment Requirement | Implementation |
| --- | --- |
| SDK design | `docs/sdk-design.md`, `packages/sdk/` |
| Sample plugin | `examples/acme-crm/pal.plugin.json` |
| Manifest schema | `schemas/pal-plugin.schema.json` |
| Security model | `docs/security-model.md`, `docs/threat-model.md` |
| Auth model | `docs/authentication.md` |
| Sandbox model | `docs/sandboxing.md` |
| Versioning and permission diff | `docs/versioning.md`, `npm run diff` |
| Error model | `docs/error-model.md`, `packages/sdk/index.mjs` |
| Developer workflow | `docs/developer-experience.md` |
| Reviewer portal | `index.html`, `styles.css`, `app.mjs` |
| Tests | `tests/sdk.test.mjs` |

## Simulated

OAuth, registry publishing, package signing, SBOM scanning, hosted sandbox execution, and external CRM calls are modeled with deterministic local fixtures. No secrets are required.

## Run

```bash
npm test
npm run validate
npm run diff
npm run dev
```

Then open `http://localhost:4173`.

Reviewer path: open the portal, inspect Acme CRM, run `customer_lookup`, run `ticket_create`, trigger missing permission and missing auth scope, inspect version re-consent, then open Security and Developer Experience. The concise checklist lives in `docs/reviewer-guide.md`.
