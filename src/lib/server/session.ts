import "server-only";
import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import type { OAuthClientInformationMixed, OAuthTokens } from "@modelcontextprotocol/sdk/shared/auth.js";

/** Everything OAuth needs, sealed into HttpOnly cookies. Nothing here is readable by browser JavaScript. */
export interface SwiggySession {
  client?: OAuthClientInformationMixed;
  tokens?: OAuthTokens;
  expiresAt?: number;
  verifier?: string;
  state?: string;
}

const NAME = "rc_swiggy";
const CHUNK = 3500; // browsers cap a cookie at about 4 KB
const MAX_CHUNKS = 5;

export const sessionReady = () => (process.env.SESSION_SECRET ?? "").length >= 32;
const key = () => createHash("sha256").update(process.env.SESSION_SECRET!).digest();

function seal(session: SwiggySession): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key(), iv);
  const body = Buffer.concat([cipher.update(JSON.stringify(session), "utf8"), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), body]).toString("base64url");
}

function unseal(value: string): SwiggySession {
  const raw = Buffer.from(value, "base64url");
  const decipher = createDecipheriv("aes-256-gcm", key(), raw.subarray(0, 12));
  decipher.setAuthTag(raw.subarray(12, 28));
  return JSON.parse(Buffer.concat([decipher.update(raw.subarray(28)), decipher.final()]).toString("utf8"));
}

export async function readSession(): Promise<SwiggySession> {
  if (!sessionReady()) return {};
  const jar = await cookies();
  let value = "";
  for (let i = 0; i < MAX_CHUNKS; i++) value += jar.get(`${NAME}.${i}`)?.value ?? "";
  if (!value) return {};
  try {
    return unseal(value);
  } catch {
    return {}; // tampered with, or the secret was rotated
  }
}

export async function writeSession(session: SwiggySession | null) {
  const jar = await cookies();
  const value = session ? seal(session) : "";
  if (value.length > CHUNK * MAX_CHUNKS) throw new Error("Swiggy session is too large to store");
  for (let i = 0; i < MAX_CHUNKS; i++) {
    const part = value.slice(i * CHUNK, (i + 1) * CHUNK);
    if (part) {
      jar.set(`${NAME}.${i}`, part, {
        httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 30 * 24 * 60 * 60,
      });
    } else if (jar.has(`${NAME}.${i}`)) jar.delete(`${NAME}.${i}`);
  }
}
