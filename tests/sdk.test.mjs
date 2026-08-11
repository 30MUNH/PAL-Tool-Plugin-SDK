import assert from "node:assert/strict";
import test from "node:test";
import {
  checkNetworkPolicy,
  diffManifests,
  effectiveCapabilities,
  ErrorCodes,
  evaluateInvocation,
  loadManifest,
  redactSecrets,
  validateJson,
  validatePlugin
} from "../packages/sdk/index.mjs";

const manifest = await loadManifest("examples/acme-crm/pal.plugin.json");
const next = await loadManifest("examples/acme-crm/pal.plugin.next.json");
const fullGrant = {
  consented: ["customers.read", "tickets.create"],
  workspace: ["customers.read", "tickets.create"],
  agent: ["customers.read", "tickets.create"],
  network: ["api.acme.example"]
};

test("valid plugin accepted", () => {
  assert.equal(validatePlugin(manifest).valid, true);
});

test("invalid ID, SemVer, and duplicate tool rejected", () => {
  const bad = structuredClone(manifest);
  bad.id = "Acme";
  bad.version = "next";
  bad.tools.push(structuredClone(bad.tools[0]));
  const result = validatePlugin(bad);
  assert.equal(result.valid, false);
  assert.match(result.errors.join("\n"), /id must/);
  assert.match(result.errors.join("\n"), /SemVer/);
  assert.match(result.errors.join("\n"), /duplicate tool/);
});

test("tool input validation accepts valid and rejects malformed or extra fields", () => {
  const schema = manifest.tools[0].inputSchema;
  assert.equal(validateJson(schema, { email: "rhea@example.com" }).valid, true);
  assert.equal(validateJson(schema, { email: "not-email" }).valid, false);
  assert.equal(validateJson(schema, { email: "rhea@example.com", token: "leak" }).valid, false);
});

test("capability intersection enforces consent, workspace, and agent restrictions", () => {
  assert.deepEqual(effectiveCapabilities({
    declared: ["customers.read", "tickets.create"],
    consented: ["customers.read", "tickets.create"],
    workspace: ["customers.read"],
    agent: ["customers.read", "tickets.create"]
  }), ["customers.read"]);
});

test("allowed read invocation succeeds", () => {
  const result = evaluateInvocation({
    manifest,
    toolName: "customer_lookup",
    input: { email: "rhea@example.com" },
    grant: fullGrant,
    authScopes: ["customers.read", "tickets.write"]
  });
  assert.equal(result.allowed, true);
  assert.equal(result.output.email, "rhea@example.com");
});

test("missing permission and missing scope are denied deterministically", () => {
  assert.equal(evaluateInvocation({
    manifest,
    toolName: "ticket_create",
    input: { customerId: "cus_1042", subject: "Need help", priority: "normal" },
    grant: { ...fullGrant, agent: ["customers.read"] },
    authScopes: ["customers.read", "tickets.write"],
    confirmed: true,
    idempotencyKey: "pal:run:call"
  }).code, ErrorCodes.PERMISSION_DENIED);
  assert.equal(evaluateInvocation({
    manifest,
    toolName: "ticket_create",
    input: { customerId: "cus_1042", subject: "Need help", priority: "normal" },
    grant: fullGrant,
    authScopes: ["customers.read"],
    confirmed: true,
    idempotencyKey: "pal:run:call"
  }).code, ErrorCodes.AUTH_SCOPE_MISSING);
});

test("confirmation and idempotency protect consequential writes", () => {
  assert.equal(evaluateInvocation({
    manifest,
    toolName: "ticket_create",
    input: { customerId: "cus_1042", subject: "Need help", priority: "urgent" },
    grant: fullGrant,
    authScopes: ["customers.read", "tickets.write"],
    idempotencyKey: "pal:run:call"
  }).code, ErrorCodes.CONFIRMATION_REQUIRED);
  assert.equal(evaluateInvocation({
    manifest,
    toolName: "ticket_create",
    input: { customerId: "cus_1042", subject: "Need help", priority: "urgent" },
    grant: fullGrant,
    authScopes: ["customers.read", "tickets.write"],
    confirmed: true
  }).code, ErrorCodes.IDEMPOTENCY_REQUIRED);
});

test("network, timeout, oversized response, invalid output, and redaction are covered", () => {
  assert.equal(checkNetworkPolicy("127.0.0.1", ["127.0.0.1"]).ok, false);
  assert.equal(checkNetworkPolicy("::1", ["::1"]).ok, false);
  assert.equal(checkNetworkPolicy("169.254.169.254", ["169.254.169.254"]).ok, false);
  assert.equal(checkNetworkPolicy("fc00::1", ["fc00::1"]).ok, false);
  assert.equal(evaluateInvocation({ manifest, toolName: "customer_lookup", input: { email: "rhea@example.com" }, grant: { ...fullGrant, network: [] }, authScopes: ["customers.read"] }).code, ErrorCodes.NETWORK_DENIED);
  assert.equal(evaluateInvocation({ manifest, toolName: "customer_lookup", input: { email: "rhea@example.com" }, grant: fullGrant, authScopes: ["customers.read"], simulate: "timeout" }).code, ErrorCodes.TIMEOUT);
  assert.equal(evaluateInvocation({ manifest, toolName: "customer_lookup", input: { email: "rhea@example.com" }, grant: fullGrant, authScopes: ["customers.read"], simulate: "oversized" }).code, ErrorCodes.RESPONSE_TOO_LARGE);
  assert.equal(evaluateInvocation({ manifest, toolName: "customer_lookup", input: { email: "rhea@example.com" }, grant: fullGrant, authScopes: ["customers.read"], simulate: "invalid-output" }).code, ErrorCodes.OUTPUT_INVALID);
  assert.deepEqual(redactSecrets({ Authorization: "Bearer x", nested: { apiKey: "abc" } }), { Authorization: "[REDACTED]", nested: { apiKey: "[REDACTED]" } });
});

test("version diff detects major break, removed tool, and permission escalation", () => {
  const diff = diffManifests(manifest, next);
  assert.equal(diff.releaseClass, "major");
  assert.equal(diff.compatible, false);
  assert.equal(diff.consentRequired, true);
  assert.ok(diff.changes.some((change) => change.type === "permission_added" && change.value === "customers.delete"));
  assert.ok(diff.changes.some((change) => change.type === "tool_removed" && change.value === "ticket_create"));
});
