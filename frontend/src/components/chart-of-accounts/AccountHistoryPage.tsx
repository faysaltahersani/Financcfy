"use client";

import { Fragment, useState } from "react";
import { Eye } from "lucide-react";
import RowActionsMenu from "@/components/ui/RowActionsMenu";

type LedgerRow = {
  date: string;
  ref: string;
  type: string;
  payee: string;
  description: string;
  credit: number | null;
  debit: number | null;
  balance: number;
};

const HISTORY: Record<string, { name: string; rows: LedgerRow[] }> = {
  "cash-and-cash-equivalents": {
    name: "Cash and cash equivalents",
    rows: [
      { date: "04/05/2026", ref: "10", type: "Payment", payee: "istiyak hossain", description: "Transaction created for…", credit: null, debit: 7500, balance: 24250 },
      { date: "25/04/2026", ref: "9", type: "Payment", payee: "istiyak hossain", description: "Transaction created for…", credit: null, debit: 20000, balance: 16750 },
      { date: "20/04/2026", ref: "8", type: "Payment", payee: "rakib", description: "Transaction created for…", credit: null, debit: 150, balance: -3250 },
      { date: "24/02/2026", ref: "3", type: "Bill payment", payee: "BD Gym Supplement House", description: "Transaction created for bill…", credit: 600, debit: null, balance: -3400 },
      { date: "08/02/2026", ref: "", type: "Refund", payee: "Tanjid", description: "Transaction created for refun…", credit: 1000, debit: null, balance: -2800 },
      { date: "20/01/2026", ref: "2", type: "Bill payment", payee: "BD Gym Supplement House", description: "Transaction created for bill…", credit: 1800, debit: null, balance: -1800 },
    ],
  },
  "accounts-receivable": {
    name: "Accounts Receivable",
    rows: [
      { date: "04/05/2026", ref: "10", type: "Payment", payee: "istiyak hossain", description: "Transaction created for…", credit: 7500, debit: null, balance: 28650 },
      { date: "28/04/2026", ref: "10", type: "Invoice", payee: "JAHIRUL ISLAM", description: "Transaction created for…", credit: null, debit: 0, balance: 36150 },
      { date: "25/04/2026", ref: "9", type: "Invoice", payee: "istiyak hossain", description: "Transaction created for…", credit: null, debit: 47500, balance: 36150 },
      { date: "25/04/2026", ref: "9", type: "Payment", payee: "istiyak hossain", description: "Transaction created for…", credit: 20000, debit: null, balance: -11350 },
      { date: "20/04/2026", ref: "8", type: "Invoice", payee: "rakib", description: "Transaction created for…", credit: null, debit: 1500, balance: 8650 },
      { date: "20/04/2026", ref: "8", type: "Payment", payee: "rakib", description: "Transaction created for…", credit: 150, debit: null, balance: 7150 },
      { date: "23/02/2026", ref: "7", type: "Invoice", payee: "Tanjid", description: "Transaction created for…", credit: null, debit: 900, balance: 7300 },
      { date: "08/02/2026", ref: "", type: "Refund", payee: "Tanjid", description: "Transaction created for refun…", credit: 1000, debit: null, balance: 6400 },
      { date: "08/02/2026", ref: "6", type: "Invoice", payee: "Tanjid", description: "Transaction created for…", credit: null, debit: 10000, balance: 5400 },
      { date: "08/02/2026", ref: "1", type: "Credit note", payee: "Tanjid", description: "Transaction created for credi…", credit: 4600, debit: null, balance: -4600 },
    ],
  },
};

const PAGE_SIZE = 10;

function money(n: number) {
  const sign = n < 0 ? "-" : "";
  return `${sign}BDT ${Math.abs(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function titleCase(slug: string) {
  return slug
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

const COLUMNS = ["Date", "Ref no.", "Type", "Payee", "Description", "Credit", "Debit", "Tax", "Balance", "Action"];

export default function AccountHistoryPage({ accountId }: { accountId: string }) {
  const account = HISTORY[accountId];
  const name = account?.name ?? titleCase(accountId);
  const rows = account?.rows ?? [];

  const [page, setPage] = useState(1);
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);

  // Switching to a different account (client-side navigation reuses this component)
  // should always land back on page 1 with nothing expanded. Adjusting state during
  // render (rather than in an effect) avoids an extra render/commit round trip -
  // see https://react.dev/learn/you-might-not-need-an-effect#adjusting-some-state-when-a-prop-changes.
  const [trackedAccountId, setTrackedAccountId] = useState(accountId);
  if (accountId !== trackedAccountId) {
    setTrackedAccountId(accountId);
    setPage(1);
    setExpandedIndex(null);
  }

  const totalPages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageRows = rows.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  return (
    <div className="flex-1 bg-gray-50 px-8 py-6">
      <h1 className="text-2xl font-bold text-brand-700">Account history</h1>
      <p className="mt-1 text-sm text-slate-500">
        Account head / <span className="text-brand-700">{name}</span>
      </p>

      <div className="mt-4 overflow-x-auto overflow-hidden rounded-lg border border-gray-200 bg-white">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="bg-table-head">
              {COLUMNS.map((column) => (
                <th
                  key={column}
                  className={`px-4 py-3 text-xs font-semibold tracking-wide text-slate-700 uppercase ${
                    column === "Credit" || column === "Debit" || column === "Tax" || column === "Balance" ? "text-right" : ""
                  }`}
                >
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {pageRows.map((row, localIndex) => {
              const globalIndex = (safePage - 1) * PAGE_SIZE + localIndex;
              const isExpanded = expandedIndex === globalIndex;
              return (
                <Fragment key={globalIndex}>
                  <tr className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm font-medium text-brand-700">{row.date}</td>
                    <td className="px-4 py-3 text-sm text-slate-700">{row.ref}</td>
                    <td className="px-4 py-3 text-sm font-medium text-brand-700">{row.type}</td>
                    <td className="px-4 py-3 text-sm font-medium text-brand-700">{row.payee}</td>
                    <td className="max-w-[220px] truncate px-4 py-3 text-sm text-slate-600">{row.description}</td>
                    <td className="px-4 py-3 text-right text-sm text-slate-700">{row.credit != null ? money(row.credit) : ""}</td>
                    <td className="px-4 py-3 text-right text-sm text-slate-700">{row.debit != null ? money(row.debit) : ""}</td>
                    <td className="px-4 py-3 text-right text-sm text-slate-700"></td>
                    <td
                      className={`px-4 py-3 text-right text-sm font-medium ${row.balance < 0 ? "text-rose-600" : "text-slate-900"}`}
                    >
                      {money(row.balance)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <RowActionsMenu
                        actions={[
                          {
                            label: isExpanded ? "Hide details" : "View details",
                            icon: Eye,
                            onClick: () => setExpandedIndex(isExpanded ? null : globalIndex),
                          },
                        ]}
                      />
                    </td>
                  </tr>
                  {isExpanded && (
                    <tr className="bg-brand-100/30">
                      <td colSpan={COLUMNS.length} className="px-4 py-3 text-sm text-slate-600">
                        <div className="grid grid-cols-2 gap-x-8 gap-y-1 sm:grid-cols-4">
                          <p>
                            <span className="font-semibold text-slate-700">Type: </span>
                            {row.type}
                          </p>
                          <p>
                            <span className="font-semibold text-slate-700">Payee: </span>
                            {row.payee}
                          </p>
                          <p>
                            <span className="font-semibold text-slate-700">Ref no.: </span>
                            {row.ref || "—"}
                          </p>
                          <p>
                            <span className="font-semibold text-slate-700">Date: </span>
                            {row.date}
                          </p>
                          <p className="col-span-2 sm:col-span-4">
                            <span className="font-semibold text-slate-700">Description: </span>
                            {row.description}
                          </p>
                        </div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              );
            })}

            {rows.length === 0 && (
              <tr>
                <td colSpan={COLUMNS.length} className="px-4 py-16 text-center text-sm text-gray-400">
                  No data
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {rows.length > 0 && (
        <div className="mt-3 flex items-center justify-between text-sm text-slate-600">
          <span>
            {(safePage - 1) * PAGE_SIZE + 1}-{Math.min(safePage * PAGE_SIZE, rows.length)} ( Total: {rows.length} )
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="rounded-md px-3 py-1.5 text-brand-700 hover:bg-gray-100 disabled:cursor-not-allowed disabled:text-gray-300 disabled:hover:bg-transparent"
            >
              Prev
            </button>
            <span className="rounded-md bg-brand-100 px-3 py-1.5 font-semibold text-brand-800">{safePage}</span>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="rounded-md px-3 py-1.5 text-brand-700 hover:bg-gray-100 disabled:cursor-not-allowed disabled:text-gray-300 disabled:hover:bg-transparent"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
