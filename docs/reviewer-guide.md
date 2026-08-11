# Reviewer Guide

Golden path:

1. Open `/`.
2. Inspect Acme CRM in Plugin Explorer.
3. Run `customer_lookup` and observe the low-risk path.
4. Run `ticket_create` and observe confirmation, idempotency, and audit.
5. Trigger missing permission, missing auth scope, denied network, invalid output, timeout, and oversized response.
6. Open Permissions and Versioning to inspect effective capabilities and re-consent behavior.
7. Open Security to review trust boundaries, deterministic error codes, and mitigations.
8. Open Developer Experience to inspect the proposed CLI workflow and local commands.
9. Run `npm test`, `npm run validate`, and `npm run diff`.
