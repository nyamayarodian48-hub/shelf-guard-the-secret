// General library know-how that holds for any school library. Nothing here may describe a specific
// library's services, stock, staff, or rules; those come only from the fact sheet.

type Entry = { pattern: RegExp; answer: string };

export const GREETING_PATTERN =
  /^\s*(hi|hello|hey|hiya|howzit|good (morning|afternoon|evening)|thanks|thank you|cheers|who are you|what can you do|help|what do you do)\b[\s!?.]*$/i;

const GREETING_ANSWER =
  "Hi, I'm Shelf, the library assistant! I can tell you about the library's hours, borrowing rules, printing, study spaces, past papers, and more, and give general tips on finding books and doing research. What would you like to know?";

const ENTRIES: Entry[] = [
  {
    pattern: /\bdewey\b|decimal (system|classification)|how (are|is) (the )?(books?|shelves) (organi[sz]ed|arranged|sorted|ordered|shelved)/i,
    answer:
      "Most school libraries shelve non-fiction with the Dewey Decimal system, which groups books by subject number: 000 general works, 100 philosophy and psychology, 200 religion, 300 social sciences, 400 languages, 500 science and maths, 600 technology and health, 700 arts and sport, 800 literature, 900 history and geography. Fiction is usually shelved alphabetically by the author's surname. The librarian can show you how this library is laid out.",
  },
  {
    pattern: /call number|spine label|(number|label|sticker)s? on (the )?(spine|side|back) of (a |the )?book|what do the numbers on/i,
    answer:
      "A call number is the label on a book's spine that tells you where it lives on the shelf. For non-fiction it usually starts with a Dewey number for the subject, followed by the first letters of the author's surname. Find the shelf with that number range, then look for the letters.",
  },
  {
    pattern: /\b(how|where) (do|can|could|would|should) (i|we|you) (find|locate|look for|search for|get) (a|the|my|some|any)? ?(book|novel|title|textbook|information|resources?)|\b(find|locate|search for|look(ing)? for) (a|the) (specific )?(book|novel|title)\b|\bhow (do|can) i use the (catalogue|catalog)|\b(library )?(catalogue|catalog)\b|\bopac\b/i,
    answer:
      "Search the library catalogue by title, author, or subject and note the book's call number, or ask at the front desk. Fiction is usually shelved alphabetically by author surname and non-fiction by subject number. If it's out on loan, ask whether you can reserve it.",
  },
  {
    pattern: /\b(difference between )?fiction (and|vs\.?|versus) non-?fiction\b|\bwhat (is|are|does) (a )?non-?fiction\b|\bwhat (is|are) fiction\b/i,
    answer:
      "Fiction is made-up stories, like novels and short stories. Non-fiction is factual: textbooks, biographies, history, science, and how-to books. Libraries usually shelve fiction by the author's surname and non-fiction by subject.",
  },
  {
    pattern: /\bisbn\b/i,
    answer:
      "An ISBN (International Standard Book Number) is a unique 10- or 13-digit number for a book edition. It's usually on the back cover near the barcode and on the copyright page, and it's handy for finding the exact edition you need.",
  },
  {
    pattern: /\b(cite|citing|citation|bibliography|bibliographies|reference list|referencing|harvard style|apa style|mla style|plagiari[sz])/i,
    answer:
      "To cite a book, note the author, year, title, publisher, and place of publication, e.g. Moyo, T. (2019) Biology for O-Level. Harare: Example Press. For websites, add the URL and the date you accessed it. List all your sources at the end of your work, and put direct quotes in quotation marks so it isn't plagiarism. Check which referencing style your teacher wants.",
  },
  {
    pattern: /\b(reliable|credible|trustworthy|good) (sources?|websites?|information)\b|\bhow (do|can|should) i (start|do|begin) (my |a |an )?(research|project|assignment|essay)\b|\bresearch (tips|skills|help)\b|\bhelp (me )?with (my )?(research|project|assignment|essay)\b/i,
    answer:
      "Start with your textbook or an encyclopaedia for an overview, then use books and reliable websites (government, university, or well-known organisations) for detail. Check who wrote it, when, and whether other sources agree. Keep notes on every source as you go so referencing is easy later. The librarian can help you find material on your topic.",
  },
  {
    pattern: /\b(recommend|suggest)\b.*\b(book|novel|read)|\bgood books?\b|\bwhat should i read\b|\bhow (do|can|should) i (choose|pick|find) a (good )?book\b|\bbook recommendations?\b/i,
    answer:
      "Think about what you've enjoyed before, a genre, an author, or a topic, and look near those books on the shelf. Read the blurb and first page before borrowing. The librarian and the Book Club are great places to ask for suggestions. I can't see what's on the shelves right now, though.",
  },
  {
    pattern: /\b(study|revision|exam) (tips|advice|help|skills)\b|\bhow (do|should|can) i (study|revise|prepare for (my |the )?exams?)\b|\b(tips|advice) (for|on) (studying|revising|exams?)\b/i,
    answer:
      "Study in short focused blocks (about 25 to 45 minutes) with breaks, test yourself instead of just re-reading, and practise with past exam papers under timed conditions. A quiet spot with your phone away helps a lot.",
  },
  {
    pattern: /\b(look after|take care of|care for|protect) (a |the |my |library )?books?\b|\bhow (do|should) i (handle|treat) (a |the )?books?\b/i,
    answer:
      "Keep books dry and away from food, use a bookmark instead of folding pages, don't write or highlight in them, and carry them in a bag when it rains. If a book gets damaged, tell the front desk rather than trying to fix it yourself.",
  },
  {
    pattern: /\bwhat (is|are) (an? )?(encyclopa?edias?|periodicals?|journals?|reference books?|almanacs?|atlas(es)?)\b/i,
    answer:
      "Reference books like encyclopaedias, dictionaries, atlases, and almanacs are for looking up facts quickly rather than reading cover to cover. Periodicals and journals are magazines or publications that come out regularly. Libraries usually keep reference books in the library so they're always available.",
  },
];

export function answerGeneral(question: string): string | undefined {
  if (GREETING_PATTERN.test(question)) return GREETING_ANSWER;
  return ENTRIES.find((e) => e.pattern.test(question))?.answer;
}
