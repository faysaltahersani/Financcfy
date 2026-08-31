export type CashFlowRow = {
  date: string;
  opening?: number;
  in: number;
  inCount: string;
  out: number;
  outCount: string;
  net: number;
  closing?: number;
};

export type CashBook = {
  slug: string;
  name: string;
  openingBalance: number;
  totalIn: number;
  totalOut: number;
  netBalance: number;
  rows: CashFlowRow[];
};

const DATES = [
  "06/05/2026",
  "05/05/2026",
  "04/05/2026",
  "03/05/2026",
  "02/05/2026",
  "01/05/2026",
  "30/04/2026",
  "29/04/2026",
  "28/04/2026",
  "27/04/2026",
];

/** A cash book with no activity in the visible window: flat net balance,
 * opening shown on 01/05, closing shown on 30/04 (matches the reference
 * screenshots for Viva Soft / personal new / Tanzil). */
function flatBook(slug: string, name: string, amount: number): CashBook {
  const rows: CashFlowRow[] = DATES.map((date) => {
    const row: CashFlowRow = { date, in: 0, inCount: "00", out: 0, outCount: "00", net: amount };
    if (date === "01/05/2026") row.opening = amount;
    if (date === "30/04/2026") row.closing = amount;
    return row;
  });
  return { slug, name, openingBalance: amount, totalIn: 0, totalOut: 0, netBalance: amount, rows };
}

export const CASH_BOOKS: Record<string, CashBook> = {
  "md-tanzil-ul-raheem": {
    slug: "md-tanzil-ul-raheem",
    name: "Md Tanzil Ul Raheem",
    openingBalance: 96100,
    totalIn: 37650,
    totalOut: 11000,
    netBalance: 122750,
    rows: [
      { date: "06/05/2026", in: 0, inCount: "00", out: 0, outCount: "00", net: 122750 },
      { date: "05/05/2026", in: 0, inCount: "00", out: 0, outCount: "00", net: 122750 },
      { date: "04/05/2026", in: 7500, inCount: "01", out: 0, outCount: "00", net: 122750 },
      { date: "03/05/2026", in: 0, inCount: "00", out: 0, outCount: "00", net: 115250 },
      { date: "02/05/2026", in: 0, inCount: "00", out: 0, outCount: "00", net: 115250 },
      { date: "01/05/2026", opening: 115250, in: 0, inCount: "00", out: 0, outCount: "00", net: 115250 },
      { date: "30/04/2026", in: 0, inCount: "00", out: 0, outCount: "00", net: 115250, closing: 115250 },
      { date: "29/04/2026", in: 0, inCount: "00", out: 0, outCount: "00", net: 115250 },
      { date: "28/04/2026", in: 10000, inCount: "01", out: 1000, outCount: "01", net: 115250 },
      { date: "27/04/2026", in: 0, inCount: "00", out: 0, outCount: "00", net: 106250 },
    ],
  },
  "viva-soft": flatBook("viva-soft", "Viva Soft", 20000),
  "personal-new": flatBook("personal-new", "personal new", 16020),
  tanzil: flatBook("tanzil", "Tanzil", 2220),
  "comilla-project": {
    slug: "comilla-project",
    name: "comilla project",
    openingBalance: 0,
    totalIn: 1450,
    totalOut: 700,
    netBalance: 750,
    // The reference capture cuts off before showing which day(s) carried the
    // 1,450 in / 700 out — every visible day in the window is already flat
    // at the 750 net balance, so that activity happened earlier than the
    // visible range. Reproduced as shown rather than guessed.
    rows: DATES.map((date) => {
      const row: CashFlowRow = { date, in: 0, inCount: "00", out: 0, outCount: "00", net: 750 };
      if (date === "01/05/2026") row.opening = 750;
      if (date === "30/04/2026") row.closing = 750;
      return row;
    }),
  },
  "annex-leather": flatBook("annex-leather", "Annex Leather", 0),
};

export const DEFAULT_CASH_BOOK = CASH_BOOKS["md-tanzil-ul-raheem"];

function titleCaseSlug(slug: string) {
  return slug
    .split("-")
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export function getCashBook(slug?: string): CashBook {
  if (!slug) return DEFAULT_CASH_BOOK;
  // An unknown slug (e.g. a cash book just created in this session) gets an
  // honest fresh/empty book rather than silently borrowing the main book's data.
  return CASH_BOOKS[slug] ?? flatBook(slug, titleCaseSlug(slug), 0);
}

export function money(n: number) {
  return `BDT ${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}
