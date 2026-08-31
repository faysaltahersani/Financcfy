/** `transactions/data.ts` keys the main book as "md-tanzil-ul-raheem", while
 * `CashBookContext`'s matching row uses `slug: null` (its route is the bare
 * `/transactions`, not `/transactions/[slug]`). Movements are keyed using the
 * former system, so this is the fixed translation between the two -- never
 * substitute the *currently viewed* book's slug for a null CashBookRow slug,
 * that's a different book whenever you're viewing a non-main book's page. */
export const MAIN_CASH_BOOK_SLUG = "md-tanzil-ul-raheem";

export type MovementKind =
  | "cash-transfer"
  | "cash-in"
  | "cash-out"
  | "cash-out-approval"
  | "cash-in-request"
  | "advance-cash-out";

export type MovementStatus = "Completed" | "Pending" | "Approved" | "Rejected";

export type CashMovement = {
  id: string;
  kind: MovementKind;
  date: string; // DD/MM/YYYY, matches the rest of the app
  cashBookSlug: string;
  /** Destination book -- cash-transfer only. */
  toCashBookSlug?: string;
  amount: number;
  /** cash-in / cash-out only. */
  category?: string;
  /** The three request/approval kinds only. */
  requestedBy?: string;
  reason?: string;
  status: MovementStatus;
  note?: string;
};

export const MOVEMENT_LABELS: Record<MovementKind, string> = {
  "cash-transfer": "Cash transfer",
  "cash-in": "Cash in",
  "cash-out": "Cash out",
  "cash-out-approval": "Cash out approval",
  "cash-in-request": "Cash in request",
  "advance-cash-out": "Advance cash out",
};

/** These three kinds represent a request that must be approved or rejected
 * before it's final; the other three complete immediately on save. */
export const NEEDS_APPROVAL: Record<MovementKind, boolean> = {
  "cash-transfer": false,
  "cash-in": false,
  "cash-out": false,
  "cash-out-approval": true,
  "cash-in-request": true,
  "advance-cash-out": true,
};

export const SEED_MOVEMENTS: CashMovement[] = [
  {
    id: "m1",
    kind: "cash-transfer",
    date: "02/05/2026",
    cashBookSlug: "md-tanzil-ul-raheem",
    toCashBookSlug: "viva-soft",
    amount: 5000,
    status: "Completed",
    note: "Branch float top-up",
  },
  {
    id: "m2",
    kind: "cash-in",
    date: "28/04/2026",
    cashBookSlug: "md-tanzil-ul-raheem",
    category: "Miscellaneous income",
    amount: 3000,
    status: "Completed",
  },
  {
    id: "m3",
    kind: "cash-out",
    date: "27/04/2026",
    cashBookSlug: "md-tanzil-ul-raheem",
    category: "Office supplies",
    amount: 1200,
    status: "Completed",
  },
  {
    id: "m4",
    kind: "cash-out-approval",
    date: "05/05/2026",
    cashBookSlug: "md-tanzil-ul-raheem",
    requestedBy: "Md Tanzil Ul Raheem",
    reason: "Vendor payment",
    amount: 15000,
    status: "Pending",
  },
  {
    id: "m5",
    kind: "cash-in-request",
    date: "04/05/2026",
    cashBookSlug: "viva-soft",
    requestedBy: "Md Tanzil Ul Raheem",
    reason: "Client advance received",
    amount: 8000,
    status: "Pending",
  },
  {
    id: "m6",
    kind: "advance-cash-out",
    date: "03/05/2026",
    cashBookSlug: "md-tanzil-ul-raheem",
    requestedBy: "Md Tanzil Ul Raheem",
    reason: "Travel advance",
    amount: 2500,
    status: "Pending",
  },
];

export function money(n: number) {
  return `BDT ${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function detailLine(m: CashMovement, cashBookName: (slug: string) => string) {
  switch (m.kind) {
    case "cash-transfer":
      return `To ${m.toCashBookSlug ? cashBookName(m.toCashBookSlug) : "—"}`;
    case "cash-in":
    case "cash-out":
      return m.category || "—";
    default:
      return [m.requestedBy, m.reason].filter(Boolean).join(" — ") || "—";
  }
}
