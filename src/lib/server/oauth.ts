import "server-only";
import { randomBytes } from "node:crypto";
import type { OAuthClientProvider } from "@modelcontextprotocol/sdk/client/auth.js";
import type { OAuthClientInformationMixed, OAuthClientMetadata, OAuthTokens } from "@modelcontextprotocol/sdk/shared/auth.js";
import { appUrl } from "./config";
import type { SwiggySession } from "./session";

/** The MCP SDK runs PKCE, client registration and refresh. This class only stores state for it. */
export class SwiggyOAuthProvider implements OAuthClientProvider {
  authorizationUrl?: URL;
  constructor(readonly session: SwiggySession) {}

  get redirectUrl() { return `${appUrl()}/oauth/callback`; }
  get clientMetadata(): OAuthClientMetadata {
    return {
      client_name: "ReturnCheck (Food for Thought 2.0 prototype)",
      redirect_uris: [this.redirectUrl],
      grant_types: ["authorization_code", "refresh_token"],
      response_types: ["code"],
      token_endpoint_auth_method: "none",
      scope: "mcp:tools",
    };
  }
  state() { return (this.session.state = randomBytes(24).toString("base64url")); }
  clientInformation() { return this.session.client; }
  saveClientInformation(client: OAuthClientInformationMixed) { this.session.client = client; }
  tokens() { return this.session.tokens; }
  saveTokens(tokens: OAuthTokens) {
    this.session.tokens = tokens;
    this.session.expiresAt = tokens.expires_in ? Date.now() + tokens.expires_in * 1000 : undefined;
    delete this.session.verifier;
    delete this.session.state;
  }
  redirectToAuthorization(url: URL) { this.authorizationUrl = url; }
  saveCodeVerifier(verifier: string) { this.session.verifier = verifier; }
  codeVerifier() {
    if (!this.session.verifier) throw new Error("Missing PKCE verifier");
    return this.session.verifier;
  }
  invalidateCredentials(scope: "all" | "client" | "tokens" | "verifier" | "discovery") {
    if (scope === "all" || scope === "client") delete this.session.client;
    if (scope === "all" || scope === "tokens") { delete this.session.tokens; delete this.session.expiresAt; }
    if (scope === "all" || scope === "verifier") delete this.session.verifier;
  }
}
