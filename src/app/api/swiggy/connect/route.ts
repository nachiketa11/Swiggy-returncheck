import { auth } from "@modelcontextprotocol/sdk/client/auth.js";
import { NextResponse } from "next/server";
import { appUrl, MCP_URL, RESOURCE_METADATA_URL } from "@/lib/server/config";
import { SwiggyOAuthProvider } from "@/lib/server/oauth";
import { sessionReady, writeSession } from "@/lib/server/session";
import { logCall } from "@/lib/server/swiggy";

export const dynamic = "force-dynamic";

/** Starts OAuth 2.1 + PKCE: registers this client, then sends the student to Swiggy's own sign-in page. */
export async function GET() {
  if (!sessionReady()) return NextResponse.redirect(`${appUrl()}/?swiggy=not-configured`);
  const provider = new SwiggyOAuthProvider({});
  try {
    await auth(provider, { serverUrl: MCP_URL, resourceMetadataUrl: RESOURCE_METADATA_URL });
    const target = provider.authorizationUrl;
    if (!target || target.origin !== MCP_URL.origin) throw new Error("Unexpected authorization address");
    await writeSession(provider.session);
    return NextResponse.redirect(target);
  } catch (error) {
    logCall({ status: "connect_failed", reason: (error as Error).name });
    return NextResponse.redirect(`${appUrl()}/?swiggy=connect-failed`);
  }
}
