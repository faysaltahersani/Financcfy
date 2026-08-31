"use client";

import type { StatTone } from "@/components/ui/StatCard";
import { createListStore } from "@/lib/createListStore";

export type LeafAccount = {
  id: string;
  name: string;
  code: number;
  detailType: string;
  asOfDate: string;
  balance: number;
  active: boolean;
  /** Id of the parent account within the same category, when this is a subaccount. */
  parentId?: string;
};

export type Category = {
  name: string;
  codeMin: number;
  codeMax: number;
  total: number;
  accounts: LeafAccount[];
};

export type AccountType = {
  key: string;
  name: string;
  codeRange: string;
  total: number;
  tone: StatTone;
  symbol: "+" | "-" | "=";
  categories: Category[];
};

export const ACCOUNT_TYPES: AccountType[] = [
  {
    key: "assets",
    name: "Assets",
    codeRange: "1,000 - 1,999",
    total: 805350,
    tone: "gray",
    symbol: "=",
    categories: [
      {
        name: "Cash and cash equivalents",
        codeMin: 1000,
        codeMax: 1099,
        total: 24250,
        accounts: [
          {
            id: "cash-and-cash-equivalents",
            name: "Cash and cash equivalents",
            code: 1001,
            detailType: "Cash and cash equivalents",
            asOfDate: "06/01/2026",
            balance: 24250,
            active: true,
          },
        ],
      },
      {
        name: "Accounts Receivable (A/R)",
        codeMin: 1100,
        codeMax: 1199,
        total: 36700,
        accounts: [
          {
            id: "accounts-receivable",
            name: "Accounts Receivable",
            code: 1100,
            detailType: "Accounts receivable (A/R)",
            asOfDate: "06/01/2026",
            balance: 28650,
            active: true,
          },
          {
            id: "receivable-from-ayesha-palace",
            name: "Receivable from ayesha palace",
            code: 1103,
            detailType: "Accounts receivable (A/R)",
            asOfDate: "06/04/2026",
            balance: 8050,
            active: true,
          },
          {
            id: "receivable-from-comilla-project",
            name: "Receivable from comilla project",
            code: 1102,
            detailType: "Accounts receivable (A/R)",
            asOfDate: "01/04/2026",
            balance: 0,
            active: true,
          },
          {
            id: "receivable-from-personal-new",
            name: "Receivable from personal new",
            code: 1104,
            detailType: "Accounts receivable (A/R)",
            asOfDate: "28/01/2026",
            balance: 0,
            active: true,
          },
          {
            id: "receivable-from-tanzil",
            name: "Receivable from Tanzil",
            code: 1105,
            detailType: "Accounts receivable (A/R)",
            asOfDate: "22/02/2026",
            balance: 0,
            active: true,
          },
          {
            id: "receivable-from-viva-soft",
            name: "Receivable from Viva Soft",
            code: 1101,
            detailType: "Accounts receivable (A/R)",
            asOfDate: "08/01/2026",
            balance: 0,
            active: true,
          },
        ],
      },
      {
        name: "Current assets",
        codeMin: 1200,
        codeMax: 1499,
        total: 744400,
        accounts: [
          {
            id: "inventory",
            name: "Inventory",
            code: 1200,
            detailType: "Inventory",
            asOfDate: "01/06/2026",
            balance: 744400,
            active: true,
          },
        ],
      },
    ],
  },
  {
    key: "liabilities",
    name: "Liabilities",
    codeRange: "2,000 - 2,999",
    total: 750,
    tone: "green",
    symbol: "+",
    categories: [
      {
        name: "Accounts Payable (A/P)",
        codeMin: 2000,
        codeMax: 2099,
        total: 750,
        accounts: [
          {
            id: "accounts-payable",
            name: "Accounts Payable",
            code: 2000,
            detailType: "Accounts payable (A/P)",
            asOfDate: "01/06/2026",
            balance: 750,
            active: true,
          },
        ],
      },
    ],
  },
  {
    key: "equity",
    name: "Equity",
    codeRange: "3,000 - 3,999",
    total: 750000,
    tone: "teal",
    symbol: "+",
    categories: [
      {
        name: "Owner's Equity",
        codeMin: 3000,
        codeMax: 3099,
        total: 750000,
        accounts: [
          {
            id: "owners-equity",
            name: "Owner's Equity",
            code: 3000,
            detailType: "Owner's equity",
            asOfDate: "01/06/2026",
            balance: 750000,
            active: true,
          },
        ],
      },
    ],
  },
  {
    key: "income",
    name: "Income",
    codeRange: "4,000 - 4,999",
    total: 55350,
    tone: "teal",
    symbol: "+",
    categories: [
      {
        name: "Sales",
        codeMin: 4000,
        codeMax: 4099,
        total: 55350,
        accounts: [
          {
            id: "sales-income",
            name: "Sales",
            code: 4000,
            detailType: "Sales of product income",
            asOfDate: "01/06/2026",
            balance: 55350,
            active: true,
          },
        ],
      },
    ],
  },
  {
    key: "expense",
    name: "Expense",
    codeRange: "5,000 - 9,000",
    total: 750,
    tone: "tan",
    symbol: "-",
    categories: [
      {
        name: "Operating Expenses",
        codeMin: 5000,
        codeMax: 5099,
        total: 750,
        accounts: [
          {
            id: "operating-expenses",
            name: "Operating Expenses",
            code: 5000,
            detailType: "Other business expenses",
            asOfDate: "01/06/2026",
            balance: 750,
            active: true,
          },
        ],
      },
    ],
  },
];

const chartOfAccountsStore = createListStore<AccountType>(ACCOUNT_TYPES);
export const ChartOfAccountsProvider = chartOfAccountsStore.Provider;
export const useChartOfAccountsStore = chartOfAccountsStore.useListStore;
