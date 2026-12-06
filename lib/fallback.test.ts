import { describe, expect, it } from "vitest";
import { answerFromSheet, answerOffline } from "./fallback";
import { BENCHMARKS, FACT_SHEET, GENERAL, OUT_OF_SCOPE, PARAPHRASES } from "./factSheet";

const matches = (reply: string, expect: string[]) =>
  expect.every((alts) => alts.split("|").some((a) => reply.toLowerCase().includes(a.toLowerCase())));

describe("offline lookup answers sheet questions", () => {
  for (const b of [...BENCHMARKS, ...PARAPHRASES]) {
    it(b.q, () => {
      const reply = answerOffline(FACT_SHEET, b.q);
      expect(reply).toMatch(/^From the library fact sheet/);
      expect(matches(reply, b.expect)).toBe(true);
    });
  }
});

describe("offline lookup answers general library questions", () => {
  for (const b of GENERAL) {
    it(b.q, () => {
      const reply = answerOffline(FACT_SHEET, b.q);
      expect(reply).not.toMatch(/^I don't know/);
      expect(matches(reply, b.expect)).toBe(true);
    });
  }
});

describe("offline lookup admits gaps about this library", () => {
  for (const q of OUT_OF_SCOPE) {
    it(q, () => expect(answerOffline(FACT_SHEET, q)).toMatch(/^I don't know/));
  }
});

it("works on a pasted sheet with different structure", () => {
  const sheet = `Riverside Library
Hours: 8am-5pm weekdays.
Loans: up to 3 books for 2 weeks.
Printing: 5 cents a page.`;
  expect(answerFromSheet(sheet, "how long can I borrow books?")).toMatch(/2 weeks/);
  expect(answerFromSheet(sheet, "how much is printing")).toMatch(/5 cents/);
});
