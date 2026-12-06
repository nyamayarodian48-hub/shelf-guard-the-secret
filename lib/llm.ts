export type ChatMessage = { role: "system" | "user" | "assistant"; content: string };

export class LlmError extends Error {
  constructor(message: string, readonly kind: "timeout" | "config" | "upstream") {
    super(message);
  }
}

export async function complete(messages: ChatMessage[]): Promise<string> {
  const baseUrl = (process.env.LLM_BASE_URL || "https://api.openai.com/v1").replace(/\/+$/, "");
  const apiKey = process.env.LLM_API_KEY;
  const model = process.env.LLM_MODEL || "gpt-4o-mini";
  const timeoutMs = Number(process.env.LLM_TIMEOUT_MS) || 4000;
  if (!apiKey) throw new LlmError("LLM_API_KEY is not set", "config");

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
        "HTTP-Referer": "http://localhost:3001",
        "X-Title": "Shelf",
      },
      body: JSON.stringify({ model, messages, temperature: 0.2, max_tokens: 300 }),
      signal: controller.signal,
    });
    if (!res.ok) throw new LlmError(`LLM returned ${res.status}: ${(await res.text()).slice(0, 200)}`, "upstream");
    const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
    return data.choices?.[0]?.message?.content?.trim() ?? "";
  } catch (err) {
    if (err instanceof LlmError) throw err;
    if ((err as Error).name === "AbortError") throw new LlmError("LLM timed out", "timeout");
    throw new LlmError((err as Error).message, "upstream");
  } finally {
    clearTimeout(timer);
  }
}
