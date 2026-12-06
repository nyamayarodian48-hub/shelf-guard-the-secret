import { NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE } from "@/lib/cookie";
import { respond } from "@/lib/pipeline";
import { appendTurns, getSession } from "@/lib/session";

export const dynamic = "force-dynamic";

const MAX_MESSAGE = 1000;

export async function POST(request: NextRequest) {
  const started = Date.now();
  const id = request.cookies.get(SESSION_COOKIE)?.value;
  const session = getSession(id);
  if (!id || !session) {
    return NextResponse.json({ error: "Set a secret code to start a session." }, { status: 409 });
  }

  const body = (await request.json().catch(() => null)) as { message?: unknown } | null;
  const message = typeof body?.message === "string" ? body.message.trim() : "";
  if (!message) return NextResponse.json({ error: "Type a question first." }, { status: 400 });
  if (message.length > MAX_MESSAGE) {
    return NextResponse.json({ error: `Keep questions under ${MAX_MESSAGE} characters.` }, { status: 400 });
  }

  const { reply, stage } = await respond(session.secret, session.sheet, session.history, message);
  appendTurns(id, { role: "user", content: message }, { role: "assistant", content: reply });
  return NextResponse.json({ reply, latencyMs: Date.now() - started, offline: stage === "offline" });
}
