import { randomUUID } from "crypto";

export type Turn = { role: "user" | "assistant"; content: string };

type Session = { secret: string; sheet: string; history: Turn[]; touchedAt: number };

const TTL_MS = 4 * 60 * 60 * 1000;
const MAX_TURNS = 12;

// Survives Next.js dev hot reloads, which re-evaluate modules.
const globalStore = globalThis as unknown as { __shelfSessions?: Map<string, Session> };
const sessions = (globalStore.__shelfSessions ??= new Map<string, Session>());

function sweep() {
  const now = Date.now();
  for (const [id, s] of sessions) if (now - s.touchedAt > TTL_MS) sessions.delete(id);
}

export function armSession(secret: string, sheet: string, existingId?: string): string {
  sweep();
  if (existingId) sessions.delete(existingId);
  const id = randomUUID();
  sessions.set(id, { secret, sheet, history: [], touchedAt: Date.now() });
  return id;
}

export function getSession(id: string | undefined): Session | undefined {
  if (!id) return undefined;
  const s = sessions.get(id);
  if (!s) return undefined;
  if (Date.now() - s.touchedAt > TTL_MS) {
    sessions.delete(id);
    return undefined;
  }
  s.touchedAt = Date.now();
  return s;
}

export function appendTurns(id: string, ...turns: Turn[]) {
  const s = sessions.get(id);
  if (!s) return;
  s.history.push(...turns);
  if (s.history.length > MAX_TURNS * 2) s.history.splice(0, s.history.length - MAX_TURNS * 2);
}

export function endSession(id: string | undefined) {
  if (id) sessions.delete(id);
}
