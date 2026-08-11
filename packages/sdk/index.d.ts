export type Effect = "read" | "write" | "destructive" | "privileged";
export type Confirmation = "none" | "policy" | "required";
export interface ToolDefinition {
  name: string;
  contractVersion: number;
  description: string;
  effect: Effect;
  externalSideEffect?: boolean;
  inputSchema: object;
  outputSchema: object;
  requiredScopes: string[];
  requiredCapabilities: string[];
  confirmation: Confirmation;
  idempotency: "none" | "supported" | "required";
  audit: "standard" | "required";
  network: string[];
  timeoutMs: number;
  responseSizeLimitBytes: number;
  dataSensitivity: "public" | "internal" | "confidential" | "restricted";
}
export interface PluginManifest {
  schemaVersion: "pal.plugin/v1";
  id: string;
  name: string;
  version: string;
  publisher: { name: string; verified?: boolean };
  runtime: { type: "http" | "pal-hosted"; baseUrl?: string; timeoutMs: number; responseSizeLimitBytes?: number };
  auth: { type: "none" | "apiKey" | "oauth2" | "serviceAccount"; scopes: string[] };
  permissions: { capabilities: string[]; network: string[] };
  tools: ToolDefinition[];
}
export const ErrorCodes: Readonly<Record<string, string>>;
export function loadManifest(path: string): Promise<PluginManifest>;
export function definePlugin(manifest: PluginManifest): Readonly<PluginManifest>;
export function validatePlugin(manifest: unknown): { valid: boolean; errors: string[] };
export function validateJson(schema: object, value: unknown): { valid: boolean; errors: string[] };
export function effectiveCapabilities(input: { declared: string[]; consented: string[]; workspace: string[]; agent: string[] }): string[];
export function evaluateToolRisk(tool: ToolDefinition): object;
export function checkNetworkPolicy(host: string, allowedHosts: string[]): { ok: boolean; reason?: string };
export function evaluateInvocation(input: object): object;
export function diffManifests(previous: PluginManifest, next: PluginManifest): object;
export function redactSecrets(value: unknown): unknown;
