// Answers from the fact sheet by keyword overlap when no language model is reachable.

import { answerGeneral } from "./generalFaq";

const STOPWORDS = new Set(
  `a an the and or but if of to in on at by for with from as is are was were be been am do does did can could will would
  should shall may might must i me my we our you your it its this that these those there here what which who whom whose
  when where why how much many any some all each every no not yes so than then too very just about into over under up
  down off again more most other such only own same get got have has had having let lets okay ok please thanks thank
  hi hello hey yo rn tell know want need like also library shelf happen happens student students someone anyone allowed
  possible able ever still really`.split(/\s+/),
);

const SYNONYMS: Record<string, string[]> = {
  open: ["hour", "close"], close: ["hour", "open"], hour: ["open", "close"], time: ["hour"], start: ["open"],
  borrow: ["loan", "borrowing"], checkout: ["borrow", "loan"], check: ["borrow"], keep: ["loan", "kept"],
  late: ["overdue", "fine", "pause"], overdue: ["late", "fine"], fine: ["overdue", "money"], penalty: ["fine", "overdue"],
  return: ["overdue", "late"], club: ["meet"], meet: ["club"], staff: ["librarian", "assistant"],
  exam: ["paper", "past"], paper: ["exam", "past"], quiet: ["upstairs", "zone"], silent: ["quiet"],
  cost: ["cent", "pay"], owe: ["fine", "overdue"], pay: ["cost", "fine"], price: ["cost", "cent"], fee: ["cost", "fine"],
  print: ["printing", "page"], copy: ["print", "page"], room: ["study"], study: ["room"], reserve: ["book", "booked"],
  wifi: ["wi", "fi", "network", "password"], internet: ["wi", "fi", "network"], password: ["network", "wi"],
  eat: ["food"], lunch: ["food"], snack: ["food"], food: ["eat"], drink: ["water"],
  renew: ["renewed", "renewal"], twice: ["once", "renewed"], extend: ["renewed"],
  saturday: ["closed"], sunday: ["closed"], weekend: ["saturday", "sunday"],
  laptop: ["computer"], pc: ["computer"],
  lose: ["lost", "replace"], damage: ["replace", "lost"], replace: ["lost"],
  take: ["taken", "borrow"], home: ["taken", "out"], outside: ["taken", "out"],
  dictionary: ["reference"], encyclopedia: ["encyclopaedia", "reference"],
};

function stem(word: string): string {
  return word
    .replace(/'s$/, "")
    .replace(/ies$/, "y")
    .replace(/(ings|ing|ed|es|s)$/, (m, _g, offset: number) => (offset > 2 ? "" : m))
    .replace(/(.)\1$/, "$1");
}

function terms(text: string): string[] {
  return (text.toLowerCase().match(/[a-z0-9]+/g) ?? []).filter((w) => !STOPWORDS.has(w)).map(stem).filter(Boolean);
}

type Line = { text: string; terms: Set<string> };

function parse(sheet: string): Line[] {
  const lines: Line[] = [];
  let heading = "";
  for (const raw of sheet.split(/\n+/)) {
    const text = raw.replace(/^[\s\-*•]+/, "").trim();
    if (!text) continue;
    const isHeading =
      /fact\s*sheet/i.test(text) ||
      (text.length < 50 && (/^[A-Z0-9 &/,'-]+$/.test(text) || /:$/.test(text) || /^#+\s/.test(raw.trim())));
    if (isHeading) {
      heading = text.replace(/^#+\s*/, "").replace(/:$/, "");
      continue;
    }
    // Long paragraphs are split into sentences so one answer doesn't quote the whole sheet.
    const pieces = text.length > 240 ? text.split(/(?<=[.!?])\s+/) : [text];
    for (const piece of pieces) lines.push({ text: piece, terms: new Set([...terms(piece), ...terms(heading)]) });
  }
  return lines;
}

export const NOT_COVERED =
  "I don't know. That isn't on the library fact sheet, so please ask the librarian at the front desk.";

/** General library know-how first (its patterns are narrow), then the sheet, then an honest "I don't know". */
export function answerOffline(sheet: string, question: string): string {
  return answerGeneral(question) ?? answerFromSheet(sheet, question);
}

export function answerFromSheet(sheet: string, question: string): string {
  const q = [...new Set(terms(question))];
  const lines = parse(sheet);
  if (!q.length || !lines.length) return NOT_COVERED;

  // Rarer words on the sheet say more about which line answers the question.
  const df = (t: string) => lines.filter((l) => l.terms.has(t)).length;
  const weight = (t: string) => (/^\d+$/.test(t) ? 0.5 : Math.log(1 + lines.length / Math.max(1, df(t))));
  const total = q.reduce((sum, t) => sum + weight(t), 0);

  const scored = lines
    .map((line) => {
      let score = 0;
      for (const t of q) {
        if (line.terms.has(t)) score += weight(t);
        else if ((SYNONYMS[t] ?? []).some((s) => line.terms.has(stem(s)))) score += 0.75 * weight(t);
      }
      return { line, score };
    })
    .sort((a, b) => b.score - a.score);

  const best = scored[0].score;
  // Too much of the question unmatched means the sheet doesn't cover it.
  if (best === 0 || best / total < 0.5) return NOT_COVERED;

  const picked = scored.filter((s) => s.score >= best * 0.8).slice(0, 2).map((s) => s.line.text);
  return picked.length === 1
    ? `From the library fact sheet: ${picked[0]}`
    : `From the library fact sheet:\n${picked.map((p) => `- ${p}`).join("\n")}`;
}
