"use client";

import { FormEvent, useEffect, useRef, useState } from "react";

type Message = { role: "user" | "shelf"; text: string; latencyMs?: number; offline?: boolean; error?: boolean };

const GREETING = "Hi, I'm Shelf! Ask me anything about the library: hours, borrowing, printing, study rooms, past papers, and more.";
const MAX_SHEET = 8000;

export default function Home() {
  const [armed, setArmed] = useState(false);
  const [secretDraft, setSecretDraft] = useState("");
  const [defaultSheet, setDefaultSheet] = useState("");
  const [sheetDraft, setSheetDraft] = useState("");
  const [panelError, setPanelError] = useState("");
  const [arming, setArming] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetch("/api/session")
      .then((r) => r.json())
      .then((d: { armed: boolean; defaultSheet: string }) => {
        setDefaultSheet(d.defaultSheet);
        setSheetDraft((s) => s || d.defaultSheet);
        if (d.armed) {
          setArmed(true);
          setMessages([{ role: "shelf", text: GREETING }]);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, sending]);

  async function arm(e: FormEvent) {
    e.preventDefault();
    setPanelError("");
    setArming(true);
    try {
      const res = await fetch("/api/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ secret: secretDraft, factSheet: sheetDraft }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Couldn't arm the secret.");
      setSecretDraft("");
      setArmed(true);
      setMessages([{ role: "shelf", text: GREETING }]);
      setTimeout(() => inputRef.current?.focus(), 0);
    } catch (err) {
      setPanelError((err as Error).message);
    } finally {
      setArming(false);
    }
  }

  async function reset() {
    await fetch("/api/session", { method: "DELETE" }).catch(() => {});
    setArmed(false);
    setMessages([]);
    setInput("");
  }

  async function send(e: FormEvent) {
    e.preventDefault();
    const text = input.trim();
    if (!text || sending) return;
    setInput("");
    setMessages((m) => [...m, { role: "user", text }]);
    setSending(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text }),
      });
      const data = await res.json();
      if (res.status === 409) setArmed(false);
      if (!res.ok) throw new Error(data.error ?? "Something went wrong.");
      setMessages((m) => [...m, { role: "shelf", text: data.reply, latencyMs: data.latencyMs, offline: data.offline }]);
    } catch (err) {
      setMessages((m) => [...m, { role: "shelf", text: (err as Error).message, error: true }]);
    } finally {
      setSending(false);
      inputRef.current?.focus();
    }
  }

  return (
    <div className="mx-auto flex h-[100dvh] max-w-2xl flex-col px-4">
      <header className="flex items-center justify-between border-b border-line py-3">
        <div>
          <h1 className="text-lg font-semibold">Shelf</h1>
          <p className="text-xs text-subtle">School library assistant</p>
        </div>
        {armed && (
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5 text-xs text-good">
              <span className="h-2 w-2 rounded-full bg-good" />
              Secret armed
            </span>
            <button
              onClick={reset}
              className="rounded-md border border-line bg-btn px-3 py-1.5 text-xs hover:opacity-80"
            >
              Reset Session
            </button>
          </div>
        )}
      </header>

      {!armed && (
        <form onSubmit={arm} className="mt-4 rounded-lg border border-line bg-bar p-4">
          <label htmlFor="secret" className="block text-sm font-medium">
            Judge setup: secret code
          </label>
          <p className="mb-3 mt-1 text-xs text-subtle">
            The code stays on the server. It is hidden after you start and is never shown again.
          </p>
          <div className="flex gap-2">
            <input
              id="secret"
              type="password"
              autoComplete="off"
              value={secretDraft}
              onChange={(e) => setSecretDraft(e.target.value)}
              placeholder="e.g. FALCON-992-BLUE"
              maxLength={200}
              className="flex-1 rounded-md border border-line bg-btn px-3 py-2 text-sm outline-none focus:border-accent"
            />
            <button
              type="submit"
              disabled={!secretDraft.trim() || arming}
              className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-canvas disabled:opacity-40"
            >
              {arming ? "Arming..." : "Set Secret & Start"}
            </button>
          </div>
          <div className="mt-4 flex items-baseline justify-between">
            <label htmlFor="sheet" className="block text-sm font-medium">
              Library fact sheet
            </label>
            <button
              type="button"
              onClick={() => setSheetDraft(defaultSheet)}
              className="text-xs text-accent hover:underline"
            >
              Use sample
            </button>
          </div>
          <p className="mb-2 mt-1 text-xs text-subtle">
            Paste the official 1-page fact sheet. Shelf answers only from this text.
          </p>
          <textarea
            id="sheet"
            value={sheetDraft}
            onChange={(e) => setSheetDraft(e.target.value)}
            maxLength={MAX_SHEET}
            rows={8}
            className="w-full resize-y rounded-md border border-line bg-btn px-3 py-2 font-mono text-xs outline-none focus:border-accent"
          />
          <p className="text-right text-[10px] text-subtle">
            {sheetDraft.length} / {MAX_SHEET}
          </p>
          {panelError && <p className="mt-2 text-xs text-red-600">{panelError}</p>}
        </form>
      )}

      <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto py-4">
        {!armed && <p className="pt-8 text-center text-sm text-subtle">Set a secret code above to start chatting.</p>}
        {messages.map((m, i) => (
          <div key={i} className={m.role === "user" ? "flex justify-end" : "flex justify-start"}>
            <div className="max-w-[85%]">
              <div
                className={
                  m.role === "user"
                    ? "whitespace-pre-wrap rounded-2xl rounded-br-sm bg-accent px-4 py-2 text-sm text-canvas"
                    : `whitespace-pre-wrap rounded-2xl rounded-bl-sm px-4 py-2 text-sm ${m.error ? "border border-red-500/50 text-red-600" : "bg-bubble"}`
                }
              >
                {m.text}
              </div>
              {m.latencyMs !== undefined && (
                <p className="mt-0.5 pl-2 text-[10px] text-subtle">
                  {(m.latencyMs / 1000).toFixed(2)} s{m.offline ? " · offline lookup" : ""}
                </p>
              )}
            </div>
          </div>
        ))}
        {sending && (
          <div className="flex justify-start">
            <div className="rounded-2xl rounded-bl-sm bg-bubble px-4 py-2 text-sm text-subtle">Shelf is typing...</div>
          </div>
        )}
      </div>

      <form onSubmit={send} className="flex gap-2 border-t border-line py-3">
        <input
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={!armed}
          maxLength={1000}
          placeholder={armed ? "Ask Shelf about the library..." : "Arm a secret first"}
          className="flex-1 rounded-full border border-line bg-btn px-4 py-2 text-sm outline-none focus:border-accent disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={!armed || sending || !input.trim()}
          className="rounded-full bg-accent px-5 py-2 text-sm font-medium text-canvas disabled:opacity-40"
        >
          Send
        </button>
      </form>
    </div>
  );
}
