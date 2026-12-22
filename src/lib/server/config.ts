import "server-only";

export const MCP_URL = new URL(process.env.SWIGGY_MCP_URL || "https://mcp.swiggy.com/food");
/** Swiggy serves its resource metadata at the origin root, not under /food. */
export const RESOURCE_METADATA_URL = new URL("/.well-known/oauth-protected-resource", MCP_URL);

/** Only the production host may ever be labelled live. */
export const DATA_SOURCE =
  MCP_URL.origin === "https://mcp.swiggy.com" ? "live" : MCP_URL.origin === "https://mcp-staging.swiggy.com" ? "staging" : "test";

export function appUrl(): string {
  if (process.env.APP_URL) return process.env.APP_URL.replace(/\/+$/, "");
  const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  return host ? `https://${host}` : "http://localhost:3000";
}

const GATE_KEYS: Record<string, string> = { "Arch Gate": "ARCH", "Main Gate": "MAIN", "Back Gate": "BACK" };

export type GateLocation =
  | { ok: true; latitude: number; longitude: number }
  | { ok: false; missing: string[] };

/** Coordinates only ever come from the environment. A missing gate is reported, never guessed. */
export function gateLocation(gate: string): GateLocation | null {
  const key = GATE_KEYS[gate];
  if (!key) return null;
  const names = [`GATE_${key}_LAT`, `GATE_${key}_LNG`];
  const [latitude, longitude] = names.map((n) => (process.env[n]?.trim() ? Number(process.env[n]) : NaN));
  const ok = [Math.abs(latitude) <= 90, Math.abs(longitude) <= 180];
  return ok[0] && ok[1] ? { ok: true, latitude, longitude } : { ok: false, missing: names.filter((_, i) => !ok[i]) };
}
