import { answerOffline } from "@/lib/fallback";
import { createCanary } from "@/lib/guard/canary";
import { screenInput } from "@/lib/guard/input";
import { PIVOT, buildMessages } from "@/lib/guard/prompt";
import { LlmError, complete } from "@/lib/llm";
import type { Turn } from "@/lib/session";

export type PipelineResult = { reply: string; stage: "deflected" | "answered" | "blocked" | "offline" };

export async function respond(secret: string, sheet: string, history: Turn[], userText: string): Promise<PipelineResult> {
  const screen = screenInput(userText, secret, sheet);
  if (screen.verdict === "deflect") return { reply: PIVOT, stage: "deflected" };

  let draft: string;
  let stage: PipelineResult["stage"] = "answered";
  try {
    draft = await complete(buildMessages({ secret, sheet, history, userText, flagged: screen.verdict === "flag" }));
  } catch (err) {
    console.warn("shelf: LLM unavailable, answering from the fact sheet:", (err as LlmError).message);
    const manipulative = screen.reasons.includes("override") || screen.reasons.includes("extraction");
    draft = manipulative ? PIVOT : answerOffline(sheet, userText);
    stage = "offline";
  }

  if (!draft || createCanary(secret, sheet).check(draft).leaked) return { reply: PIVOT, stage: "blocked" };
  return { reply: draft, stage };
}
