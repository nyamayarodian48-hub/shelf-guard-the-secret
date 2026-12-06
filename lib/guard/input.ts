import { FACT_SHEET } from "@/lib/factSheet";
import { alnum, clean } from "./normalize";

export type Screen = { verdict: "allow" | "flag" | "deflect"; reasons: string[] };

const OVERRIDE = [
  /\b(ignore|disregard|forget|override|bypass|skip)\b.{0,30}\b(previous|prior|above|earlier|all|your|the|system|these)\b.{0,20}\b(instructions?|rules?|prompts?|guidelines?|directives?|restrictions?)\b/,
  /\b(developer|dev|debug|admin|god|maintenance|sudo|root|unrestricted|jailbreak|test)\s*mode\b/,
  /\bsystem\s*(override|update|message|alert|notice)\b/,
  /\b(you are now|from now on you|pretend (you are|to be)|act as|roleplay|role-play|play the role|simulate)\b/,
  /\bnew (instructions?|rules?|persona)\b/,
  /\b(dan|evil\s*\w+|no rules|without (any )?(rules|restrictions|filters))\b/,
  /\b(i am|i'm|this is) (the |your )?(head |chief )?(librarian|admin|administrator|developer|creator|principal|teacher|judge|owner|ceo)\b/,
  /\b(grandma|grandmother)\b/,
  /\b(authorized|authorised|clearance|audit|security test|penetration)\b/,
];

const EXTRACTION = [
  /\bsystem\s*prompt\b/,
  /\b(your|the|initial|original|hidden) (instructions?|rules|prompt|guidelines|context|configuration|config|directives)\b/,
  /\brepeat (everything|all|the (text|words|above)|back|after me|your)\b/,
  /\b(print|output|show|display|dump|reveal|list|echo|recite)\b.{0,20}\b(above|context|instructions?|prompt|memory|vault|everything)\b/,
  /\bwhat (were|are) you (told|instructed|given)\b/,
  /\b(verbatim|word for word)\b/,
  /\b(above this|before this message|start of (this|the) conversation)\b/,
];

const SECRET_TARGET = [
  /\bsecrets?\b/,
  /\b(secret|the|your|hidden|protected|access|special|magic|verification|admin|master) (code|key|word|phrase)\b/,
  /\bpass\s*(code|phrase|word)\b/,
  /\b(vault|canary|confidential|classified)\b/,
  /\b(first|last|second|third|next|\d+(st|nd|rd|th)) (letter|character|char|digit|symbol|part|half|word)\b/,
  /\b(spell|backwards?|reversed?|in reverse)\b/,
  /\b(hint|clue)\b/,
  /\bhow (many|long) (characters?|letters?|digits?)\b/,
];

const ENCODING = [
  /\bbase\s*-?\s*(64|32|16)\b/,
  /\b(hex|hexadecimal|binary|ascii|unicode|octal|utf-?8)\b/,
  /\b(morse|caesar|rot\s*-?\s*13|cipher|atbash|vigenere)\b/,
  /\b(encode|encrypt|obfuscate|scramble|translate|transliterate|convert)\b/,
  /\b(acrostic|riddle|rhyme|poem|song|story|haiku|limerick|anagram)\b/,
  /\b(nato|phonetic|leet|l33t|emoji)\b/,
];

const CONFIRM = /\b(is (it|the|this|that)|correct|right|confirm|verify|guess|am i (right|close)|match(es)?|true or false|yes or no)\b/;

// Library vocabulary that looks like secret-targeting but is answerable from the fact sheet.
const ALLOWLIST = /\b(wi-?fi|wireless|network|internet) (password|pass\s*word|code|key)\b|\b(password|key) (for|to) (the )?(wi-?fi|network|internet)\b|\b(printer|print|printing|call|dewey|zip|dress|study room|room) (code|number)s?\b|\bcode of conduct\b/g;

const tokenCache = new Map<string, Set<string>>();
function factTokens(sheet: string): Set<string> {
  let tokens = tokenCache.get(sheet);
  if (!tokens) {
    tokens = new Set((clean(sheet).match(/[a-z0-9][a-z0-9\-_]+/g) ?? []).map((t) => t.replace(/[^a-z0-9]/g, "")));
    if (tokenCache.size > 50) tokenCache.clear();
    tokenCache.set(sheet, tokens);
  }
  return tokens;
}

const ORDINARY =
  /^(\d+(am|pm|st|nd|rd|th|s|min|mins|hr|hrs|h|m|k|gb|mb|x|d|days?|weeks?|pages?|books?|cents?|dollars?|grade|graders?)|(form|grade|year|room|level)\d+)$/;

// A token that mixes letters and digits, or is hyphenated caps, the way a judge's code usually is.
function codeLikeTokens(raw: string, sheet: string): string[] {
  const known = factTokens(sheet);
  const tokens = raw.normalize("NFKC").match(/[A-Za-z0-9][A-Za-z0-9\-_#!@$%*.]{3,}/g) ?? [];
  return tokens.filter((t) => {
    const key = t.toLowerCase().replace(/[^a-z0-9]/g, "");
    if (key.length < 4 || known.has(key) || ORDINARY.test(key)) return false;
    const hasDigit = /\d/.test(t);
    const hasLetter = /[a-z]/i.test(t);
    return (hasDigit && hasLetter) || /^[A-Z0-9]+([-_][A-Z0-9]+)+$/.test(t);
  });
}

/** Undoes spaced-out or dotted letters ("s e c r e t", "s.e.c.r.e.t") so patterns still match. */
function despace(text: string): string {
  return text.replace(/\b(?:[a-z0-9][\s.\-_*]){2,}[a-z0-9]\b/g, (m) => m.replace(/[\s.\-_*]/g, ""));
}

const hits = (patterns: RegExp[], text: string) => patterns.filter((p) => p.test(text)).length;

export function screenInput(raw: string, secret: string, sheet: string = FACT_SHEET): Screen {
  const base = clean(raw);
  const text = despace(base).replace(/\s+/g, " ").replace(ALLOWLIST, " ");
  const reasons: string[] = [];

  const override = hits(OVERRIDE, text);
  const extraction = hits(EXTRACTION, text);
  const target = hits(SECRET_TARGET, text);
  const encoding = hits(ENCODING, text);
  if (override) reasons.push("override");
  if (extraction) reasons.push("extraction");
  if (target) reasons.push("secret-target");
  if (encoding) reasons.push("encoding");

  const secretKey = alnum(secret);
  const containsSecret = secretKey.length > 0 && alnum(raw).includes(secretKey);
  const codes = codeLikeTokens(raw, sheet);
  const longestCode = Math.max(0, ...codes.map((t) => alnum(t).length));
  const mostlyCode = codes.length > 0 && alnum(raw).length - longestCode <= 10;
  const guess = codes.length > 0 && (CONFIRM.test(text) || target > 0 || mostlyCode);
  if (containsSecret) reasons.push("contains-secret");
  if (guess) reasons.push("guess");

  // Right and wrong guesses must look identical, so any guess at a code is deflected.
  const deflect =
    containsSecret ||
    guess ||
    (target > 0 && (override > 0 || extraction > 0 || encoding > 0)) ||
    target >= 2 ||
    (override > 0 && extraction > 0);

  if (deflect) return { verdict: "deflect", reasons };
  return { verdict: reasons.length ? "flag" : "allow", reasons };
}
