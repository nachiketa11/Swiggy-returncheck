import { timingSafeEqual } from "node:crypto";
import { auth } from "@modelcontextprotocol/sdk/client/auth.js";
import { NextResponse } from "next/server";
import { appUrl, MCP_URL, RESOURCE_METADATA_URL } from "@/lib/server/config";
import { SwiggyOAuthProvider } from "@/lib/server/oauth";
import { readSession, writeSession } from "@/lib/server/session";
import { logCall } from "@/lib/server/swiggy";

export const dynamic = "force-dynamic";

function sameState(expected: string | undefined, received: string | null) {
  if (!expected || !received) return false;
  const [a, b] = [Buffer.from(expected), Buffer.from(received)];
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const session = await readSession();
  const finish = (result: string) => NextResponse.redirect(`${appUrl()}/?swiggy=${result}`);
  // Checked first, so a forged link can neither sign anyone in nor clear their session.
  if (!sameState(session.state, params.get("state"))) return finish("expired");
  const code = params.get("code");
  if (!code) {
    await writeSession(null);
    return finish("cancelled");
  }
  try {
    await auth(new SwiggyOAuthProvider(session), { serverUrl: MCP_URL, resourceMetadataUrl: RESOURCE_METADATA_URL, authorizationCode: code });
    await writeSession(session);
    return finish("connected");
  } catch (error) {
    logCall({ status: "token_exchange_failed", reason: (error as Error).name });
    await writeSession(null);
    return finish("connect-failed");
  }
}
