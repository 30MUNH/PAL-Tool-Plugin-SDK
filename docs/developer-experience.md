# Developer Experience

Recommended CLI:

```bash
pal plugin init
pal plugin dev
pal plugin validate
pal plugin test
pal plugin diff
pal plugin publish
```

This repository implements a minimal local equivalent:

```bash
npm run validate
npm test
npm run diff
npm run dev
```

The local harness simulates schema validation, permission evaluation, auth scope checks, confirmation policy, network policy, deterministic execution, output validation, and audit generation without secrets or paid APIs.

The portal exposes the same flow in the Developer Experience section so a reviewer can understand the workflow without reading source files.
