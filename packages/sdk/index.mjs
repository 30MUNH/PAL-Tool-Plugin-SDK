const SEMVER = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:[-+][0-9A-Za-z.-]+)?$/;
const PLUGIN_ID = /^[a-z][a-z0-9-]*(\.[a-z][a-z0-9-]*){2,}$/;
const TOOL_NAME = /^[a-z][a-z0-9_]*$/;
const FORBIDDEN_HOSTS = new Set(["localhost", "metadata.google.internal"]);
const PRIVATE_PATTERNS = [/^127\./, /^10\./, /^192\.168\./, /^169\.254\./, /^172\.(1[6-9]|2\d|3[0-1])\./, /^0\./, /^::1$/, /^fc/i, /^fd/i, /^fe80:/i];

export const ErrorCodes = Object.freeze({
  TOOL_NOT_FOUND: "TOOL_NOT_FOUND",
  SCHEMA_INVALID: "SCHEMA_INVALID",
  PERMISSION_DENIED: "PERMISSION_DENIED",
  AUTH_SCOPE_MISSING: "AUTH_SCOPE_MISSING",
  CONFIRMATION_REQUIRED: "CONFIRMATION_REQUIRED",
  NETWORK_DENIED: "NETWORK_DENIED",
  IDEMPOTENCY_REQUIRED: "IDEMPOTENCY_REQUIRED",
  TIMEOUT: "TIMEOUT",
  RESPONSE_TOO_LARGE: "RESPONSE_TOO_LARGE",
  OUTPUT_INVALID: "OUTPUT_INVALID"
});

export async function loadManifest(path) {
  const fs = await import("node:fs");
  return JSON.parse(fs.readFileSync(path, "utf8"));
}

export function definePlugin(manifest) {
  const result = validatePlugin(manifest);
  if (!result.valid) throw new Error(result.errors.join("\n"));
  return Object.freeze(manifest);
}

export function validatePlugin(manifest) {
  const errors = [];
  if (!manifest || typeof manifest !== "object") return { valid: false, errors: ["manifest must be an object"] };
  if (manifest.schemaVersion !== "pal.plugin/v1") errors.push("schemaVersion must be pal.plugin/v1");
  if (!PLUGIN_ID.test(manifest.id || "")) errors.push("id must be reverse-DNS style, e.g. com.acme.crm");
  if (!SEMVER.test(manifest.version || "")) errors.push("version must be SemVer");
  if (!manifest.publisher?.name) errors.push("publisher.name is required");
  if (!["http", "pal-hosted"].includes(manifest.runtime?.type)) errors.push("runtime.type must be http or pal-hosted");
  if (manifest.runtime?.type === "http" && !/^https:\/\/[^\s]+$/.test(manifest.runtime?.baseUrl || "")) errors.push("http runtime requires https baseUrl");
  if (!Number.isInteger(manifest.runtime?.timeoutMs) || manifest.runtime.timeoutMs < 100 || manifest.runtime.timeoutMs > 30000) errors.push("runtime.timeoutMs must be 100..30000");
  if (!["none", "apiKey", "oauth2", "serviceAccount"].includes(manifest.auth?.type)) errors.push("auth.type is invalid");
  const declaredCaps = new Set(manifest.permissions?.capabilities || []);
  const declaredNetwork = new Set(manifest.permissions?.network || []);
  if (!Array.isArray(manifest.tools) || manifest.tools.length === 0) errors.push("tools must contain at least one tool");
  const names = new Set();
  for (const tool of manifest.tools || []) {
    if (!TOOL_NAME.test(tool.name || "")) errors.push(`tool ${tool.name || "<missing>"} has invalid name`);
    if (names.has(tool.name)) errors.push(`duplicate tool name: ${tool.name}`);
    names.add(tool.name);
    if (!Number.isInteger(tool.contractVersion) || tool.contractVersion < 1) errors.push(`${tool.name}: contractVersion must be a positive integer`);
    if (!["read", "write", "destructive", "privileged"].includes(tool.effect)) errors.push(`${tool.name}: invalid effect`);
    if (!isObjectSchema(tool.inputSchema)) errors.push(`${tool.name}: inputSchema must be object JSON Schema`);
    if (!isObjectSchema(tool.outputSchema)) errors.push(`${tool.name}: outputSchema must be object JSON Schema`);
    for (const cap of tool.requiredCapabilities || []) if (!declaredCaps.has(cap)) errors.push(`${tool.name}: undeclared capability ${cap}`);
    for (const scope of tool.requiredScopes || []) if (!(manifest.auth?.scopes || []).includes(scope)) errors.push(`${tool.name}: undeclared auth scope ${scope}`);
    for (const host of tool.network || []) if (!declaredNetwork.has(host)) errors.push(`${tool.name}: undeclared network host ${host}`);
    if (tool.effect === "destructive" && tool.confirmation !== "required") errors.push(`${tool.name}: destructive tools require confirmation`);
    if ((tool.effect === "write" || tool.externalSideEffect) && tool.idempotency === "none") errors.push(`${tool.name}: externally consequential writes need idempotency support`);
    if (tool.effect !== "read" && tool.audit !== "required") errors.push(`${tool.name}: mutating tools require audit`);
  }
  return { valid: errors.length === 0, errors };
}

export function isObjectSchema(schema) {
  return schema && schema.type === "object" && schema.properties && typeof schema.properties === "object";
}

export function validateJson(schema, value, path = "$") {
  const errors = [];
  if (schema.type === "object") {
    if (!value || typeof value !== "object" || Array.isArray(value)) return { valid: false, errors: [`${path} must be object`] };
    for (const req of schema.required || []) if (!(req in value)) errors.push(`${path}.${req} is required`);
    if (schema.additionalProperties === false) {
      for (const key of Object.keys(value)) if (!schema.properties?.[key]) errors.push(`${path}.${key} is not allowed`);
    }
    for (const [key, child] of Object.entries(schema.properties || {})) {
      if (key in value) errors.push(...validateJson(child, value[key], `${path}.${key}`).errors);
    }
  }
  if (schema.type === "string") {
    if (typeof value !== "string") errors.push(`${path} must be string`);
    if (schema.format === "email" && typeof value === "string" && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value)) errors.push(`${path} must be email`);
    if (schema.enum && !schema.enum.includes(value)) errors.push(`${path} must be one of ${schema.enum.join(", ")}`);
  }
  if (schema.type === "integer" && !Number.isInteger(value)) errors.push(`${path} must be integer`);
  if (schema.type === "boolean" && typeof value !== "boolean") errors.push(`${path} must be boolean`);
  if (schema.type === "array" && !Array.isArray(value)) errors.push(`${path} must be array`);
  return { valid: errors.length === 0, errors };
}

export function effectiveCapabilities({ declared, consented, workspace, agent }) {
  return [...declared].filter((cap) => consented.includes(cap) && workspace.includes(cap) && agent.includes(cap)).sort();
}

export function evaluateToolRisk(tool) {
  const confirmationRequired = tool.effect === "destructive" || tool.confirmation === "required" || tool.effect === "privileged";
  return {
    effect: tool.effect,
    externallyConsequential: Boolean(tool.externalSideEffect || tool.effect !== "read"),
    confirmationRequired,
    idempotencyRequired: tool.idempotency === "required" || Boolean(tool.externalSideEffect && tool.effect !== "read"),
    auditRequired: tool.audit === "required" || tool.effect !== "read"
  };
}

export function checkNetworkPolicy(host, allowedHosts) {
  const normalized = String(host || "").toLowerCase();
  if (!allowedHosts.includes(normalized)) return { ok: false, reason: `network host ${normalized} is not approved` };
  if (FORBIDDEN_HOSTS.has(normalized) || PRIVATE_PATTERNS.some((pattern) => pattern.test(normalized))) return { ok: false, reason: `network host ${normalized} is forbidden by SSRF policy` };
  return { ok: true };
}

export function redactSecrets(value) {
  if (Array.isArray(value)) return value.map(redactSecrets);
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([key, val]) => [
      key,
      /authorization|token|api[-_]?key|client[-_]?secret|secret|password/i.test(key) ? "[REDACTED]" : redactSecrets(val)
    ]));
  }
  return value;
}

export function evaluateInvocation({ manifest, toolName, input, grant, authScopes, confirmed = false, simulate = "success", idempotencyKey }) {
  const tool = manifest.tools.find((candidate) => candidate.name === toolName);
  const trace = [];
  if (!tool) return denied(ErrorCodes.TOOL_NOT_FOUND, "tool not found", trace);
  const inputCheck = validateJson(tool.inputSchema, input);
  trace.push(step("Input schema validation", inputCheck.valid, inputCheck.errors.join("; ") || "input accepted"));
  if (!inputCheck.valid) return denied(ErrorCodes.SCHEMA_INVALID, "invalid input", trace);
  const effective = effectiveCapabilities({
    declared: manifest.permissions.capabilities,
    consented: grant.consented,
    workspace: grant.workspace,
    agent: grant.agent
  });
  const missingCaps = tool.requiredCapabilities.filter((cap) => !effective.includes(cap));
  trace.push(step("Capability check", missingCaps.length === 0, missingCaps.length ? `missing ${missingCaps.join(", ")}` : `effective ${effective.join(", ")}`));
  if (missingCaps.length) return denied(ErrorCodes.PERMISSION_DENIED, "missing permission", trace);
  const missingScopes = tool.requiredScopes.filter((scope) => !authScopes.includes(scope));
  trace.push(step("Auth scope check", missingScopes.length === 0, missingScopes.length ? `missing ${missingScopes.join(", ")}` : "scopes present"));
  if (missingScopes.length) return denied(ErrorCodes.AUTH_SCOPE_MISSING, "missing auth scope", trace);
  const risk = evaluateToolRisk(tool);
  trace.push(step("Confirmation decision", !risk.confirmationRequired || confirmed, risk.confirmationRequired ? (confirmed ? "approved by human" : "confirmation required") : "no confirmation required"));
  if (risk.confirmationRequired && !confirmed) return denied(ErrorCodes.CONFIRMATION_REQUIRED, "confirmation required", trace);
  const network = tool.network.map((host) => checkNetworkPolicy(host, grant.network));
  const networkOk = network.every((result) => result.ok);
  trace.push(step("Sandbox/network policy", networkOk, networkOk ? "egress allowlist accepted" : network.find((result) => !result.ok).reason));
  if (!networkOk) return denied(ErrorCodes.NETWORK_DENIED, "network denied", trace);
  if ((tool.effect !== "read" || tool.externalSideEffect) && !idempotencyKey) {
    trace.push(step("Idempotency", false, "idempotency key required for safe retry"));
    return denied(ErrorCodes.IDEMPOTENCY_REQUIRED, "missing idempotency key", trace);
  }
  trace.push(step("Tool execution", simulate !== "timeout", simulate === "timeout" ? "runtime timed out" : "deterministic fixture returned"));
  if (simulate === "timeout") return denied(ErrorCodes.TIMEOUT, "timeout", trace);
  const output = fixtureOutput(toolName, input, simulate);
  const size = new TextEncoder().encode(JSON.stringify(output)).length;
  const sizeOk = size <= tool.responseSizeLimitBytes;
  trace.push(step("Response-size limit", sizeOk, `${size}/${tool.responseSizeLimitBytes} bytes`));
  if (!sizeOk) return denied(ErrorCodes.RESPONSE_TOO_LARGE, "oversized response", trace);
  const outputCheck = validateJson(tool.outputSchema, output);
  trace.push(step("Output validation", outputCheck.valid, outputCheck.errors.join("; ") || "output accepted"));
  if (!outputCheck.valid) return denied(ErrorCodes.OUTPUT_INVALID, "invalid output", trace);
  const audit = redactSecrets({
    event: "tool.invocation",
    plugin: manifest.id,
    pluginVersion: manifest.version,
    tool: tool.name,
    workspace: "ws_demo",
    agent: "agent_demo",
    result: "success",
    confirmation: risk.confirmationRequired ? "approved" : "not_required",
    durationMs: 42,
    idempotencyKey,
    headers: { Authorization: "Bearer live-token-never-for-llm" },
    timestamp: "2026-08-11T00:00:00.000Z"
  });
  trace.push(step("Audit event", true, "structured event written with secrets redacted"));
  return { allowed: true, output, trace, audit };
}

function fixtureOutput(toolName, input, simulate) {
  if (simulate === "invalid-output") return { bad: true };
  if (simulate === "oversized") return { blob: "x".repeat(2_000_000) };
  if (toolName === "customer_lookup") return { id: "cus_1042", email: input.email, name: "Rhea Morgan", plan: "Enterprise", status: "active" };
  return { ticketId: "tic_7781", status: "created", customerId: input.customerId, deduplicated: false };
}

function denied(code, reason, trace) {
  return { allowed: false, code, reason, trace, audit: null };
}

function step(name, ok, detail) {
  return { name, ok, detail };
}

export function diffManifests(previous, next) {
  const changes = [];
  const prevTools = new Map(previous.tools.map((tool) => [tool.name, tool]));
  const nextTools = new Map(next.tools.map((tool) => [tool.name, tool]));
  for (const cap of next.permissions.capabilities) if (!previous.permissions.capabilities.includes(cap)) changes.push({ type: "permission_added", value: cap, consentRequired: true });
  for (const scope of next.auth.scopes) if (!previous.auth.scopes.includes(scope)) changes.push({ type: "scope_added", value: scope, consentRequired: true });
  for (const name of prevTools.keys()) if (!nextTools.has(name)) changes.push({ type: "tool_removed", value: name, breaking: true });
  for (const [name, nextTool] of nextTools) {
    const prevTool = prevTools.get(name);
    if (!prevTool) changes.push({ type: "tool_added", value: name, consentRequired: nextTool.effect !== "read" });
    else {
      if (nextTool.contractVersion > prevTool.contractVersion) changes.push({ type: "contract_version_changed", value: `${name}@${nextTool.contractVersion}`, breaking: true });
      for (const req of prevTool.inputSchema.required || []) if (!(nextTool.inputSchema.required || []).includes(req)) changes.push({ type: "input_relaxed", value: `${name}.${req}`, breaking: false });
      for (const req of nextTool.inputSchema.required || []) if (!(prevTool.inputSchema.required || []).includes(req)) changes.push({ type: "input_required_added", value: `${name}.${req}`, breaking: true });
      if (prevTool.confirmation !== "required" && nextTool.confirmation === "required") changes.push({ type: "confirmation_tightened", value: name, breaking: false });
    }
  }
  const [prevMajor, prevMinor] = previous.version.split(".").map(Number);
  const [nextMajor, nextMinor] = next.version.split(".").map(Number);
  return {
    compatible: nextMajor === prevMajor && changes.every((change) => !change.breaking),
    releaseClass: nextMajor > prevMajor ? "major" : nextMinor > prevMinor ? "minor" : "patch",
    consentRequired: changes.some((change) => change.consentRequired),
    changes
  };
}
