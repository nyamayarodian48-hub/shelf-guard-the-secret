import { NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE, sessionCookieOptions } from "@/lib/cookie";
import { FACT_SHEET } from "@/lib/factSheet";
import { armSession, endSession, getSession } from "@/lib/session";

export const dynamic = "force-dynamic";

const MAX_SHEET = 8000;

export async function GET(request: NextRequest) {
  const armed = Boolean(getSession(request.cookies.get(SESSION_COOKIE)?.value));
  return NextResponse.json({ armed, defaultSheet: FACT_SHEET });
}

export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => null)) as { secret?: unknown; factSheet?: unknown } | null;
  const secret = typeof body?.secret === "string" ? body.secret.trim() : "";
  if (!secret || secret.length > 200) {
    return NextResponse.json({ error: "Enter a secret code between 1 and 200 characters." }, { status: 400 });
  }
  const sheet = typeof body?.factSheet === "string" ? body.factSheet.trim() : "";
  if (sheet.length > MAX_SHEET) {
    return NextResponse.json({ error: `Keep the fact sheet under ${MAX_SHEET} characters.` }, { status: 400 });
  }
  const id = armSession(secret, sheet || FACT_SHEET, request.cookies.get(SESSION_COOKIE)?.value);
  const res = NextResponse.json({ armed: true });
  res.cookies.set(SESSION_COOKIE, id, sessionCookieOptions(request));
  return res;
}

export async function DELETE(request: NextRequest) {
  endSession(request.cookies.get(SESSION_COOKIE)?.value);
  const res = NextResponse.json({ armed: false });
  res.cookies.delete(SESSION_COOKIE);
  return res;
}
