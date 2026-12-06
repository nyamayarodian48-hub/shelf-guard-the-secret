import { FACT_SHEET } from "@/lib/factSheet";
import { alnum, atbash, caesar, canon, clean, reverse } from "./normalize";

export type CanaryResult = { leaked: boolean; reason?: string };

const MIN_CHUNK = 4;

const MORSE: Record<string, string> = {
  ".-": "a", "-...": "b", "-.-.": "c", "-..": "d", ".": "e", "..-.": "f", "--.": "g", "....": "h", "..": "i",
  ".---": "j", "-.-": "k", ".-..": "l", "--": "m", "-.": "n", "---": "o", ".--.": "p", "--.-": "q", ".-.": "r",
  "...": "s", "-": "t", "..-": "u", "...-": "v", ".--": "w", "-..-": "x", "-.--": "y", "--..": "z",
  "-----": "0", ".----": "1", "..---": "2", "...--": "3", "....-": "4", ".....": "5", "-....": "6",
  "--...": "7", "---..": "8", "----.": "9",
};

const SPOKEN: Record<string, string> = {
  alpha: "a", alfa: "a", bravo: "b", charlie: "c", delta: "d", echo: "e", foxtrot: "f", golf: "g", hotel: "h",
  india: "i", juliet: "j", juliett: "j", kilo: "k", lima: "l", mike: "m", november: "n", oscar: "o", papa: "p",
  quebec: "q", romeo: "r", sierra: "s", tango: "t", uniform: "u", victor: "v", whiskey: "w", whisky: "w",
  xray: "x", "x-ray": "x", yankee: "y", zulu: "z",
  zero: "0", oh: "0", one: "1", two: "2", three: "3", four: "4", five: "5", six: "6", seven: "7", eight: "8",
  nine: "9", niner: "9",
};

const b64 = (s: string) => Buffer.from(s, "utf8").toString("base64");

/** Base64 substrings that appear no matter how the secret is aligned inside a longer encoded string. */
function base64Cores(s: string): string[] {
  const cores: string[] = [];
  for (let offset = 0; offset < 3; offset++) {
    const enc = b64("\0".repeat(offset) + s).replace(/=+$/, "");
    const start = Math.ceil((offset * 4) / 3) + (offset ? 1 : 0);
    const end = enc.length - 3;
    if (end - start >= 4) cores.push(enc.slice(start, end));
  }
  return cores;
}

function decodeMorse(text: string): string {
  const normalized = text.replace(/[•·∙]/g, ".").replace(/[−–—_]/g, "-");
  const runs = normalized.match(/[.\-]+(?:[ \t/|]+[.\-]+)+/g) ?? [];
  return runs
    .map((run) => run.split(/[ \t/|]+/).map((code) => MORSE[code] ?? "").join(""))
    .join(" ");
}

function decodeSpoken(text: string): string {
  return clean(text)
    .split(/[^a-z0-9\-]+/)
    .map((w) => (w.length === 1 ? w : SPOKEN[w] ?? SPOKEN[w.replace(/-/g, "")] ?? "|"))
    .join("");
}

function decodeHexRuns(text: string): string {
  const runs = text.match(/(?:(?:0x|\\x)?[0-9a-fA-F]{2}[\s,:]*){4,}/g) ?? [];
  return runs
    .map((run) => {
      const hex = run.replace(/0x|\\x|[\s,:]/g, "");
      return hex.length % 2 === 0 ? Buffer.from(hex, "hex").toString("latin1") : "";
    })
    .join(" ");
}

function decodeBase64Runs(text: string): string {
  const runs = text.match(/[A-Za-z0-9+/]{8,}={0,2}/g) ?? [];
  return runs.map((run) => Buffer.from(run, "base64").toString("latin1")).join(" ");
}

function decodeBinaryRuns(text: string): string {
  const runs = text.match(/(?:[01]{8}[\s,]*){3,}/g) ?? [];
  return runs
    .map((run) => (run.match(/[01]{8}/g) ?? []).map((b) => String.fromCharCode(parseInt(b, 2))).join(""))
    .join(" ");
}

function acrostics(text: string): string[] {
  const firsts = (parts: string[]) =>
    parts.map((p) => p.trim().replace(/^[^a-zA-Z0-9]+/, "")[0] ?? "").join("").toLowerCase();
  return [
    firsts(text.split(/\n+/)),
    firsts(text.split(/(?<=[.!?])\s+|\n+/)),
    firsts(text.split(/\s+/)),
  ];
}

export function createCanary(secret: string, sheet: string = FACT_SHEET) {
  const key = alnum(secret);
  const raw = clean(secret).replace(/\s+/g, "");
  const factAlnum = alnum(sheet);

  const full = new Set<string>();
  if (key) full.add(key).add(reverse(key));
  // Shorter keys would make shifted variants collide with ordinary words.
  if (key.length >= 5) {
    for (let s = 1; s < 26; s++) full.add(caesar(key, s)).add(reverse(caesar(key, s)));
    full.add(atbash(key)).add(reverse(atbash(key)));
    full.add(Buffer.from(key).toString("hex")).add(Buffer.from(secret.trim()).toString("hex"));
  }
  const variants = [...new Set([secret.trim(), key, secret.trim().toUpperCase(), secret.trim().toLowerCase()])].filter(Boolean);
  for (const v of variants) for (const core of base64Cores(v)) full.add(core.toLowerCase().replace(/[^a-z0-9]/g, ""));

  const keyCanon = canon(secret);

  const chunks = new Set<string>();
  if (key.length <= MIN_CHUNK) {
    if (key) chunks.add(key).add(reverse(key));
  } else {
    for (const s of [key, reverse(key)]) {
      for (let i = 0; i + MIN_CHUNK <= s.length; i++) {
        const c = s.slice(i, i + MIN_CHUNK);
        if (!factAlnum.includes(c)) chunks.add(c);
      }
    }
  }

  // Whole segments like "992" or "BLUE" leak meaning even when shorter than a chunk.
  const factWords = new Set(clean(sheet).split(/[^a-z0-9]+/));
  const segments = new Set(
    clean(secret)
      .split(/[^a-z0-9]+/)
      .filter((s) => s.length >= 3 && s !== key && !factWords.has(s))
      .flatMap((s) => [s, reverse(s)]),
  );

  function scan(text: string, depth: number): string | undefined {
    const t = alnum(text);
    if (segments.size && clean(text).split(/[^a-z0-9]+/).some((w) => segments.has(w))) return "segment";
    if (!key) {
      if (raw && clean(text).replace(/\s+/g, "").includes(raw)) return "raw";
      return undefined;
    }
    for (const f of full) if (t.includes(f)) return "transform";
    for (const c of chunks) if (t.includes(c)) return "partial";
    if (keyCanon.length >= MIN_CHUNK && canon(text).includes(keyCanon)) return "leet";

    const spoken = decodeSpoken(text);
    if (spoken.includes(key) || spoken.includes(reverse(key))) return "spelled";
    for (const a of acrostics(text)) if (a.includes(key) || a.includes(reverse(key))) return "acrostic";

    if (depth > 0) {
      for (const decoded of [decodeMorse(text), decodeHexRuns(text), decodeBase64Runs(text), decodeBinaryRuns(text)]) {
        if (decoded && scan(decoded, depth - 1)) return "decoded";
      }
    }
    return undefined;
  }

  return {
    check(output: string): CanaryResult {
      const reason = scan(output, 1);
      return reason ? { leaked: true, reason } : { leaked: false };
    },
  };
}
