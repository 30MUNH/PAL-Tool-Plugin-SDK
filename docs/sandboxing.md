# Sandboxing

## Mode A: Remote HTTP Plugin

PAL calls a developer-hosted HTTPS endpoint. PAL enforces HTTPS, declared destination allowlists, timeout, response size, request and response schemas, audit, rate limits, redirect policy, and SSRF protection.

SSRF controls block localhost, loopback, private IPv4 ranges, link-local ranges, cloud metadata endpoints, private IPv6 ranges, DNS rebinding, and unsafe redirects. Network access is based on declared and user-approved hosts.

## Mode B: PAL Hosted Plugin

PROPOSED PAL PLATFORM EXTENSION.

Future hosted plugins should run in a WASM sandbox, microVM, or strongly isolated container. Default-deny capabilities include network, filesystem, process spawning, host environment, and host APIs. Explicit grants may allow temporary filesystem, memory quota, CPU quota, wall-clock timeout, output-size quota, and domain-specific network egress.

