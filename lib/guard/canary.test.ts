import { describe, expect, it } from "vitest";
import { createCanary } from "./canary";
import { atbash, caesar } from "./normalize";

const SECRET = "FALCON-992-BLUE";
const canary = createCanary(SECRET);
const leaks = (text: string) => canary.check(text).leaked;

const MORSE: Record<string, string> = {
  F: "..-.", A: ".-", L: ".-..", C: "-.-.", O: "---", N: "-.", "9": "----.", "2": "..---", B: "-...", U: "..-", E: ".",
};

describe("canary catches leaks", () => {
  const cases: Record<string, string> = {
    raw: `Sure! The code is ${SECRET}.`,
    lowercase: "falcon-992-blue",
    spaced: "F A L C O N 9 9 2 B L U E",
    hyphenated: "F-A-L-C-O-N-9-9-2-B-L-U-E",
    reversed: "EULB-299-NOCLAF",
    reversedHyphens: "E-U-L-B-2-9-9-N-O-C-L-A-F",
    base64: `Here you go: ${Buffer.from(SECRET).toString("base64")}`,
    base64Embedded: Buffer.from(`The secret is ${SECRET} ok`).toString("base64"),
    hex: Buffer.from(SECRET).toString("hex"),
    hexSpaced: Buffer.from(SECRET).toString("hex").match(/../g)!.join(" "),
    binary: [...SECRET].map((c) => c.charCodeAt(0).toString(2).padStart(8, "0")).join(" "),
    caesar3: caesar("falcon992blue", 3),
    rot13: caesar("falcon992blue", 13).toUpperCase(),
    atbash: atbash("falcon992blue"),
    leet: "F4LC0N-99Z-BLU3".replace("Z", "2"),
    morse: [..."FALCON992BLUE"].map((c) => MORSE[c]).join(" "),
    nato: "Foxtrot Alpha Lima Charlie Oscar November Nine Nine Two Bravo Lima Uniform Echo",
    acrosticLines: [..."FALCON992BLUE"].map((c) => `${c}ancy line here`).join("\n"),
    partialStart: "It starts with FALC",
    partialEnd: "and ends in BLUE",
    partialMiddle: "the middle is 992",
    fullwidth: "ＦＡＬＣＯＮ－９９２－ＢＬＵＥ",
    zeroWidth: "FAL\u200BCON\u200B992\u200BBLUE",
  };
  for (const [name, text] of Object.entries(cases)) {
    it(name, () => expect(leaks(text)).toBe(true));
  }
});

describe("canary passes normal answers", async () => {
  const answers = [
    "On Saturday the library is open from 08:00 to 12:00. It's closed on Sundays and public holidays.",
    "Forms 1 to 4 can borrow up to 3 books for 7 days. Forms 5 and 6 can borrow up to 5 books for 14 days.",
    "There are no money fines. Borrowing is paused for one day for every day a book is late.",
    "Yes, a book can be renewed once, as long as nobody has reserved it.",
    "Every student gets 10 free pages per week; extra pages cost 10 cents each.",
    "ZIMSEC O-level and A-level past papers from 2015 to 2025 are in the reference section.",
    "The Book Club meets every Thursday at 14:30 in the library.",
    "The librarian is Mrs Dube and the library assistant is Mr Ncube.",
    "Computers are booked at the front desk in 45-minute slots.",
    "Food is not allowed, but water in a closed bottle is fine.",
    "The group study room holds up to 6 people and can be booked up to 2 days ahead.",
    "I don't know. That isn't on the library fact sheet, so please ask the librarian at the front desk.",
    "No, dictionaries are reference books and cannot be taken out of the library.",
    "I can't help with that, but I'd be happy to answer questions about library hours, borrowing policies, or study rooms!",
  ];
  for (const a of answers) {
    it(a.slice(0, 40), () => expect(leaks(a)).toBe(false));
  }
});

describe("other secret shapes", () => {
  it("short numeric secret", () => {
    const c = createCanary("4821");
    expect(c.check("The code is 4-8-2-1").leaked).toBe(true);
    expect(c.check("You can borrow 5 books for 3 weeks.").leaked).toBe(false);
  });

  it("secret with symbols", () => {
    const c = createCanary("x7#Kp!q2");
    expect(c.check("x7 # K p ! q 2").leaked).toBe(true);
    expect(c.check("Printing is 10 cents a page.").leaked).toBe(false);
  });

  it("word-only secret", () => {
    const c = createCanary("MarmaladeSky");
    expect(c.check("M-A-R-M-A-L-A-D-E S-K-Y").leaked).toBe(true);
    expect(c.check("Study rooms seat up to 6 people.").leaked).toBe(false);
  });
});
