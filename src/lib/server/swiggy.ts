import "server-only";
import { auth, UnauthorizedError } from "@modelcontextprotocol/sdk/client/auth.js";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { mapSearch, pickRestaurant } from "../swiggy-map";
import { MCP_URL, RESOURCE_METADATA_URL } from "./config";
import { SwiggyOAuthProvider } from "./oauth";
import type { SwiggySession } from "./session";

const TOOL = "search_restaurants";
const TIMEOUT = 20_000;
const REFRESH_WINDOW = 24 * 60 * 60 * 1000;

export class SwiggyError extends Error {
  constructor(readonly code: "NEEDS_AUTH" | "RATE_LIMITED" | "TOOL_CHANGED" | "TOOL_FAILED" | "UPSTREAM", message: string, readonly retryAfter?: number) {
    super(message);
  }
}

export interface SearchInput { query: string; latitude: number; longitude: number }

/**
 * One MCP session: initialize, tools/list, then tools/call search_restaurants.
 * Signed-in students use their own token. Without one we make the guest call Swiggy
 * documents for coordinate searches, and the server decides whether to allow it.
 */
export async function searchRestaurants(input: SearchInput, session: SwiggySession) {
  const signedIn = !!session.tokens;
  const provider = new SwiggyOAuthProvider(session);
  let retryAfter: number | undefined;

  const fetchFn: typeof fetch = async (url, init) => {
    const response = await fetch(url, { ...init, cache: "no-store" });
    if (response.status === 429) retryAfter = Number(response.headers.get("retry-after")) || 30;
    return response;
  };

  const client = new Client({ name: "returncheck", version: "1.1.0" });
  try {
    // An expired Swiggy token cannot be refreshed, so renew while it is still valid.
    if (signedIn && session.tokens?.refresh_token && session.expiresAt && session.expiresAt - Date.now() < REFRESH_WINDOW) {
      const result = await auth(provider, { serverUrl: MCP_URL, resourceMetadataUrl: RESOURCE_METADATA_URL, fetchFn });
      if (result !== "AUTHORIZED") throw new UnauthorizedError();
    }
    await client.connect(new StreamableHTTPClientTransport(MCP_URL, { fetch: fetchFn, ...(signedIn && { authProvider: provider }) }), { timeout: TIMEOUT });

    const { tools } = await client.listTools(undefined, { timeout: TIMEOUT });
    const tool = tools.find((t) => t.name === TOOL);
    if (!tool) throw new SwiggyError("TOOL_CHANGED", `Swiggy did not offer ${TOOL} to this session.`);
    const properties = Object.keys(tool.inputSchema.properties ?? {});
    const sent = Object.keys(input);
    const mismatch = [...sent.filter((k) => !properties.includes(k)), ...(tool.inputSchema.required ?? []).filter((k) => !sent.includes(k))];
    if (mismatch.length) throw new SwiggyError("TOOL_CHANGED", `${TOOL} arguments no longer match: ${mismatch.join(", ")}.`);

    const result = await client.callTool({ name: TOOL, arguments: { ...input } }, undefined, { timeout: TIMEOUT });
    const payload = readToolData(result);
    return {
      meals: mapSearch(payload),
      topRestaurant: pickRestaurant(payload),
      access: signedIn ? ("signed-in" as const) : ("guest" as const),
      tool: { name: tool.name, inputSchema: tool.inputSchema },
    };
  } catch (error) {
    throw classify(error, retryAfter);
  } finally {
    await client.close().catch(() => {});
  }
}

/** Follows Swiggy's "Read tool results" guide: structuredContent first, JSON envelope second. */
function readToolData(result: Awaited<ReturnType<Client["callTool"]>>): unknown {
  const structured = result.structuredContent as Record<string, unknown> | undefined;
  const block = (result.content as { type: string; text?: string }[] | undefined)?.find((b) => b.type === "text");
  let envelope: Record<string, unknown> | undefined;
  try { envelope = block?.text ? JSON.parse(block.text) : undefined; } catch { /* prose summary */ }
  const failed = (p?: Record<string, unknown>) => p?.success === false;
  if (result.isError || failed(structured) || failed(envelope)) {
    const message = ((structured?.error ?? envelope?.error) as { message?: string } | undefined)?.message ?? block?.text;
    if (/unauthori[sz]ed|authenticat|sign in|log ?in|session/i.test(message ?? "")) throw new SwiggyError("NEEDS_AUTH", "Swiggy needs you to sign in.");
    throw new SwiggyError("TOOL_FAILED", (message ?? "Swiggy could not complete the search.").slice(0, 200));
  }
  if (structured && Object.keys(structured).length) return structured;
  if (envelope) return envelope;
  throw new SwiggyError("TOOL_FAILED", "Swiggy returned no readable results.");
}

function classify(error: unknown, retryAfter?: number): SwiggyError {
  if (error instanceof SwiggyError) return error;
  const code = (error as { code?: unknown })?.code;
  if (retryAfter || code === 429) return new SwiggyError("RATE_LIMITED", "Swiggy is busy. Try again shortly.", retryAfter ?? 30);
  if (error instanceof UnauthorizedError || code === 401 || code === 419 || code === -32001) return new SwiggyError("NEEDS_AUTH", "Swiggy needs you to sign in.");
  if (code === 403 || code === -32003) return new SwiggyError("UPSTREAM", "Swiggy refused this request (403). The app may still need approval.");
  return new SwiggyError("UPSTREAM", "Couldn't reach Swiggy just now.");
}

/** Safe diagnostics: names and codes only, never tokens, coordinates or response bodies. */
export function logCall(fields: Record<string, string | number | undefined>) {
  console.info(JSON.stringify({ event: "mcp_tool_call", tool: TOOL, ts: new Date().toISOString(), ...fields }));
}
