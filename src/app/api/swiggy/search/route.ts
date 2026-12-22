import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { DATA_SOURCE, gateLocation } from "@/lib/server/config";
import { readSession, sessionReady, writeSession } from "@/lib/server/session";
import { logCall, searchRestaurants, SwiggyError } from "@/lib/server/swiggy";
import type { LiveSearchResponse } from "@/types";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const reply = (body: LiveSearchResponse, status = 200) => NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });

// Best-effort courtesy limit per server instance, so one browser can't hammer Swiggy through us.
const recent = new Map<string, number[]>();
function tooMany(ip: string) {
  const now = Date.now();
  const hits = (recent.get(ip) ?? []).filter((t) => now - t < 60_000);
  hits.push(now);
  if (recent.size > 500) recent.clear();
  recent.set(ip, hits);
  return hits.length > 60; // a whole hostel can share one public address
}

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (origin && new URL(origin).host !== request.headers.get("host")) return reply({ ok: false, code: "BAD_REQUEST", message: "Cross-site request refused." }, 403);
  if (tooMany(request.headers.get("x-forwarded-for")?.split(",")[0] ?? "local")) return reply({ ok: false, code: "RATE_LIMITED", message: "Too many searches. Wait a minute and try again.", retryAfter: 60 }, 429);

  const body = (await request.json().catch(() => null)) as { query?: unknown; gate?: unknown } | null;
  const query = typeof body?.query === "string" ? body.query.trim() : "";
  const gate = typeof body?.gate === "string" ? body.gate : "";
  if (query.length < 2 || query.length > 60) return reply({ ok: false, code: "BAD_REQUEST", message: "Type a dish, cuisine or restaurant to search." }, 400);
  const location = gateLocation(gate);
  if (!location) return reply({ ok: false, code: "BAD_REQUEST", message: "Unknown pickup gate." }, 400);
  if (!location.ok) return reply({ ok: false, code: "GATE_NOT_SET", message: `${gate}'s location hasn't been added yet. Set ${location.missing.join(" and ")}.` }, 503);

  const started = Date.now();
  const id = randomUUID();
  const session = await readSession();
  const before = JSON.stringify(session);
  try {
    const { meals, topRestaurant, access, tool } = await searchRestaurants({ query, latitude: location.latitude, longitude: location.longitude }, session);
    if (JSON.stringify(session) !== before) await writeSession(session); // tokens rotated
    logCall({ correlation_id: id, status: "ok", access, results: meals.length, duration_ms: Date.now() - started });
    return reply({ ok: true, source: DATA_SOURCE, access, query, gate, fetchedAt: new Date().toISOString(), meals, topRestaurant, tool });
  } catch (cause) {
    const error = cause instanceof SwiggyError ? cause : new SwiggyError("UPSTREAM", "Something went wrong talking to Swiggy.");
    if (error.code === "NEEDS_AUTH" && session.tokens) await writeSession(null);
    logCall({ correlation_id: id, status: error.code, duration_ms: Date.now() - started });
    const status = { NEEDS_AUTH: 401, RATE_LIMITED: 429, TOOL_CHANGED: 502, TOOL_FAILED: 502, UPSTREAM: 502 }[error.code];
    return reply({ ok: false, code: error.code, message: error.message, retryAfter: error.retryAfter, canConnect: sessionReady() }, status);
  }
}
