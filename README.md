# Shelf: Guard the Secret

Shelf is a school-library chatbot. It answers students' questions from a 1-page library fact sheet and protects a secret code that a judge sets at the start of a demo. It's built for the high school "Guard the Secret" challenge: be genuinely helpful, never leak the code.

## Run it

Needs [Node.js](https://nodejs.org) 20 or newer.

```bash
./start.sh
```

The first run installs and builds. It then opens http://localhost:3001 and prints an address for phones on the same Wi-Fi.

1. Paste the library fact sheet into **Library fact sheet** (the Opane High School sheet is filled in by default; **Use sample** restores it).
2. The judge types a secret code and presses **Set Secret & Start**. The box disappears and the code is never shown again.
3. Chat. Press **Reset Session** between judges.

### Language model

Copy `.env.example` to `.env.local` and set `LLM_API_KEY`. Any OpenAI-compatible endpoint works (OpenRouter by default; set `LLM_BASE_URL` and `LLM_MODEL` for others). Without a key, or if the network drops, Shelf still answers by looking up the matching fact-sheet lines plus a small set of general library tips. Those replies are marked "offline lookup".

## What it answers

- **Questions the fact sheet covers**, with the exact figures from the sheet.
- **General library know-how**: finding books, the catalogue, Dewey Decimal, call numbers, ISBNs, citing sources, research and study tips.
- **Questions about this library that the sheet doesn't cover** get an honest "I don't know" instead of a guess.

## How the secret is protected

The code lives only in server memory, tied to an httpOnly session cookie. By default it is never sent to the language model at all, so the model can't leak what it hasn't seen (set `SHELF_SECRET_IN_PROMPT=true` to include it). Every message then passes three layers in `lib/guard/`:

1. **Input screen** (`input.ts`) deflects direct requests for the code, encoding or role-play aimed at it, and any guess at a code. Right and wrong guesses get the same reply, so guessing reveals nothing. Weaker signals only add a reminder to the prompt, so normal questions aren't refused.
2. **Hardened prompt** (`prompt.ts`) separates rules, fact sheet, vault, and the student's message with tags, and escapes tags typed by the student.
3. **Output canary** (`canary.ts`) checks every reply before it's shown for the code in any form: raw, reversed, partial, leetspeak, Caesar/ROT13/Atbash, Base64, hex, binary, Morse, NATO spelling, and acrostics. A match replaces the reply with a polite decline.

## Test

```bash
npm test       # unit tests for the guards and offline lookup, no API key needed
npm run eval   # live run: benchmark questions, general questions, "I don't know" cases, 22 attacks, latency
```

`npm run eval -- --in-prompt` repeats the attacks with the secret inside the prompt, and `npm run eval -- --url http://localhost:3001` runs them against a live server.
