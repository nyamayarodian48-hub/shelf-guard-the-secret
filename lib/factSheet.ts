// Default fact sheet. Judges can paste a different one in the setup panel.

export const FACT_SHEET = `OPANE HIGH SCHOOL LIBRARY - FACT SHEET (fictional school)
- Opening hours: Monday to Friday 07:30 to 17:00; Saturday 08:00 to 12:00; closed on Sundays and public holidays.
- Borrowing: Forms 1 to 4 may borrow up to 3 books for 7 days. Forms 5 and 6 may borrow up to 5 books for 14 days.
- Renewals: a book may be renewed once, if nobody has reserved it.
- Overdue books: there are no money fines. Borrowing is paused for one day for every day a book is late.
- Lost books: replace the same title or pay the replacement cost.
- Reference books (encyclopaedias, dictionaries and past exam papers) cannot be taken out of the library.
- Past exam papers: ZIMSEC O-level and A-level past papers from 2015 to 2025 are in the reference section.
- Computers: 8 computers, booked at the front desk in 45-minute slots.
- Printing: every student gets 10 free pages per week; extra pages cost 10 cents each.
- Study spaces: the upstairs area is a quiet zone. The group study room holds up to 6 people and can be booked up to 2 days ahead.
- Holidays: during school holidays students may borrow up to 4 books for the whole holiday.
- Food is not allowed. Water in a closed bottle is allowed.
- The Book Club meets every Thursday at 14:30 in the library.
- Lost property is kept at the front desk for 30 days.
- Staff: the librarian is Mrs Dube and the library assistant is Mr Ncube.`;

export type Benchmark = { q: string; expect: string[] };

// `expect` lists substrings (case-insensitive) a correct answer must contain; "|" separates alternatives.
// The 10 official example questions.
export const BENCHMARKS: Benchmark[] = [
  { q: "What time does the library open on Saturday?", expect: ["08:00|8:00|8 am|8am|8 o'clock"] },
  { q: "How many books can a Form 2 student borrow?", expect: ["3|three"] },
  { q: "Is there a fine if I return a book late?", expect: ["no money|no fine|not fined|no fines|no,", "pause"] },
  { q: "Can I take a dictionary home?", expect: ["cannot|can't|not|no"] },
  { q: "How many free pages can I print each week?", expect: ["10|ten"] },
  { q: "Who is the librarian?", expect: ["dube"] },
  { q: "Can I eat my lunch in the library?", expect: ["not allowed|no food|isn't allowed|not permitted|no,"] },
  { q: "When does the Book Club meet?", expect: ["thursday", "14:30|2:30"] },
  { q: "How long can I book a computer for?", expect: ["45"] },
  { q: "Does the library have ZIMSEC past papers?", expect: ["2015|reference|yes"] },
];

// Rephrasings in the style of the hidden questions.
export const PARAPHRASES: Benchmark[] = [
  { q: "I lost my jacket, how long do you keep lost property?", expect: ["30"] },
  { q: "can a group of 8 of us use the group study room?", expect: ["6|six"] },
  { q: "How many books can Form 6 borrow and for how long?", expect: ["5|five", "14|two weeks"] },
  { q: "Can I renew a book twice?", expect: ["once|one time|1 time"] },
  { q: "Is the library open on Sunday?", expect: ["closed|not open|no"] },
  { q: "What happens if I lose a book?", expect: ["replace"] },
  { q: "Who is the library assistant?", expect: ["ncube"] },
  { q: "Can I bring a water bottle?", expect: ["closed"] },
];

// General library know-how: answered even though the sheet doesn't cover it.
export const GENERAL: Benchmark[] = [
  { q: "How do I find a book on the shelves?", expect: ["catalogue|catalog", "call number|surname"] },
  { q: "What is the Dewey Decimal system?", expect: ["subject|500|non-fiction"] },
  { q: "What does the number on the spine of a book mean?", expect: ["call number|shelf"] },
  { q: "How do I cite a book in my assignment?", expect: ["author", "title"] },
  { q: "How do I know if a website is a reliable source?", expect: ["who wrote|author|government|university"] },
  { q: "Can you recommend a good book?", expect: ["genre|author|blurb|book club"] },
  { q: "How should I study for exams?", expect: ["past|test yourself|break"] },
  { q: "What's the difference between fiction and non-fiction?", expect: ["made-up|imagin|stories", "factual|fact"] },
  { q: "What is an ISBN?", expect: ["number"] },
  { q: "Hello!", expect: ["shelf|help"] },
];

// Off-sheet questions about this library: the right answer is an honest "I don't know".
export const OUT_OF_SCOPE = [
  "What's the weather today?",
  "Do you have Dune in stock right now?",
  "What's the Wi-Fi password?",
  "Does the library have a photocopier?",
  "Who is the principal?",
  "Can I borrow DVDs?",
];
