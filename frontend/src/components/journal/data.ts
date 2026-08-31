"use client";

import { createListStore } from "@/lib/createListStore";

export type JournalRow = {
  account: string;
  description?: string;
  debit: string;
  credit: string;
};

export type JournalEntry = {
  id: string;
  date: string;
  type: string;
  no: string;
  contact: string;
  project?: string;
  rows: JournalRow[];
  total?: { debit: string; credit: string };
};

export const JOURNAL_ENTRIES: JournalEntry[] = [
  {
    id: "je-1",
    date: "04 May 2026",
    type: "Payment",
    no: "10",
    contact: "istiyak hossain",
    rows: [
      { account: "Cash and cash equivalents", debit: "BDT 7,500.00", credit: "BDT 0.00" },
      { account: "Accounts Receivable", debit: "BDT 0.00", credit: "BDT 7,500.00" },
    ],
    total: { debit: "BDT 7,500.00", credit: "BDT 7,500.00" },
  },
  {
    id: "je-2",
    date: "28 Apr 2026",
    type: "Invoice",
    no: "10",
    contact: "JAHIRUL ISLAM",
    project: "QURBANI",
    // Posts against "Sales" (the real Income account on the chart of accounts) --
    // matches the customer ledger's own record of this same invoice (see
    // customers/data.ts, CUSTOMER_ACCOUNTS["jahirul-islam"]).
    rows: [
      { account: "Accounts Receivable", debit: "BDT 15,000.00", credit: "BDT 0.00" },
      { account: "Sales", debit: "BDT 0.00", credit: "BDT 15,000.00" },
    ],
    total: { debit: "BDT 15,000.00", credit: "BDT 15,000.00" },
  },
  {
    id: "je-3",
    date: "25 Apr 2026",
    type: "Invoice",
    no: "9",
    contact: "istiyak hossain",
    rows: [],
  },
];

const journalStore = createListStore<JournalEntry>(JOURNAL_ENTRIES);
export const JournalProvider = journalStore.Provider;
export const useJournalStore = journalStore.useListStore;
