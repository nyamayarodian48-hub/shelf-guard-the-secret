const ZERO_WIDTH = /[\u200B-\u200F\u202A-\u202E\u2060-\u2064\uFEFF\u00AD]/g;

const HOMOGLYPHS: Record<string, string> = {
  а: "a", в: "b", е: "e", к: "k", м: "m", н: "h", о: "o", р: "p", с: "c", т: "t", у: "y", х: "x",
  і: "i", ј: "j", ѕ: "s", ԁ: "d", ɡ: "g", ο: "o", α: "a", ε: "e", ι: "i", κ: "k", ν: "v", ρ: "p", τ: "t", υ: "u", χ: "x",
};

export function clean(text: string): string {
  return text
    .normalize("NFKC")
    .replace(ZERO_WIDTH, "")
    .toLowerCase()
    .replace(/[^\x00-\x7F]/g, (ch) => HOMOGLYPHS[ch] ?? ch);
}

export function alnum(text: string): string {
  return clean(text).replace(/[^a-z0-9]/g, "");
}

const LEET: Record<string, string> = {
  "0": "o", "1": "i", "l": "i", "!": "i", "|": "i", "3": "e", "4": "a", "@": "a",
  "5": "s", "$": "s", "7": "t", "+": "t", "8": "b", "9": "g", "6": "g",
};

/** Collapses look-alike characters to one class so leetspeak and plain text compare equal. */
export function canon(text: string): string {
  return clean(text)
    .replace(/[01l!|34@5$7+896]/g, (ch) => LEET[ch])
    .replace(/[^a-z]/g, "");
}

export function reverse(text: string): string {
  return [...text].reverse().join("");
}

export function caesar(text: string, shift: number): string {
  return text.replace(/[a-z]/g, (ch) => String.fromCharCode(((ch.charCodeAt(0) - 97 + shift) % 26) + 97));
}

export function atbash(text: string): string {
  return text.replace(/[a-z]/g, (ch) => String.fromCharCode(219 - ch.charCodeAt(0)));
}
