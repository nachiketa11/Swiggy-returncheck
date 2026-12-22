import { NextResponse } from "next/server";
import { writeSession } from "@/lib/server/session";

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (origin && new URL(origin).host !== request.headers.get("host")) return NextResponse.json({ ok: false }, { status: 403 });
  await writeSession(null);
  return NextResponse.json({ ok: true });
}
