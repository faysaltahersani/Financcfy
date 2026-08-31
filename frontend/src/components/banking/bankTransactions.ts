"use client";

import { createListStore } from "@/lib/createListStore";

export type BankTxnStatus = "review" | "categorized" | "excluded";
export type BankTxnType = "money-in" | "money-out" | "transfer";

export type BankTransaction = {
  id: string;
  date: string; // DD/MM/YYYY
  description: string;
  contact?: string;
  category?: string;
  type: BankTxnType;
  amount: number;
  assignedRule?: string;
  status: BankTxnStatus;
};

export const SEED_BANK_TRANSACTIONS: BankTransaction[] = [
  {
    id: "bt-1",
    date: "05/05/2026",
    description: "AMAZON WEB SERVICES",
    contact: "AWS",
    category: "Software",
    type: "money-out",
    amount: 4500,
    status: "categorized",
    assignedRule: "Auto-categorize AWS",
  },
  {
    id: "bt-2",
    date: "04/05/2026",
    description: "PAYMENT FROM ISTIYAK HOSSAIN",
    contact: "istiyak hossain",
    category: "Sales",
    type: "money-in",
    amount: 7500,
    status: "review",
  },
  {
    id: "bt-3",
    date: "02/05/2026",
    description: "TRANSFER TO VIVA SOFT",
    type: "transfer",
    amount: 5000,
    status: "review",
  },
  {
    id: "bt-4",
    date: "28/04/2026",
    description: "OFFICE RENT - LANDLORD CO",
    contact: "Landlord Co.",
    category: "Rent",
    type: "money-out",
    amount: 25000,
    status: "categorized",
    assignedRule: "Auto-categorize rent",
  },
  {
    id: "bt-5",
    date: "20/04/2026",
    description: "DUPLICATE CHARGE REFUND",
    type: "money-in",
    amount: 300,
    status: "excluded",
  },
];

const bankTransactionsStore = createListStore<BankTransaction>(SEED_BANK_TRANSACTIONS);
export const BankTransactionsProvider = bankTransactionsStore.Provider;
export const useBankTransactionsStore = bankTransactionsStore.useListStore;

export function money(n: number) {
  return `BDT ${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function todayDDMMYYYY() {
  const d = new Date();
  return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`;
}
