"use client";

import { Fragment, useMemo, useState } from "react";
import { Eye, Filter } from "lucide-react";
import { StatCard } from "@/components/ui/StatCard";
import SubTabs from "@/components/ui/SubTabs";
import RowActionsMenu from "@/components/ui/RowActionsMenu";
import { useCashBooks } from "@/components/dashboard/CashBookContext";
import { getCashBook, money, type CashFlowRow } from "@/components/transactions/data";
import { SEED_MOVEMENTS, type CashMovement, type MovementKind } from "@/components/transactions/movements";
import CashMovementTable from "@/components/transactions/CashMovementTable";
import BulkEntriesTable from "@/components/transactions/BulkEntriesTable";

const SUB_TABS = [
  { key: "cash-flow", label: "Cash flow" },
  { key: "cash-transfer", label: "Cash transfer" },
  { key: "cash-in", label: "Cash in" },
  { key: "cash-out", label: "Cash out" },
  { key: "bulk-entries", label: "Bulk entries" },
  { key: "cash-out-approval", label: "Cash out approval" },
  { key: "cash-in-request", label: "Cash in request" },
  { key: "advance-cash-out", label: "Advance cash out" },
] as const;

type SubTabKey = (typeof SUB_TABS)[number]["key"];

const TABLE_COLUMNS = [
  "Date",
  "Opening balance",
  "Total in",
  "Total out",
  "Net balance",
  "Closing balance",
  "Action",
];

const DEFAULT_FROM_MONTH = "2026-04";
const DEFAULT_TO_MONTH = "2026-05";

/** Row dates are "DD/MM/YYYY"; turn one into a "YYYY-MM" key comparable
 * against the <input type="month"> value directly (lexicographic order
 * matches chronological order for zero-padded YYYY-MM strings). */
function rowMonthKey(dateStr: string) {
  const [, month, year] = dateStr.split("/");
  return `${year}-${month}`;
}

function AmountCell({ amount, count }: { amount: number; count: string }) {
  return (
    <td className="px-4 py-3 text-right text-sm text-slate-700">
      {money(amount)}
      <span className="ml-2 inline-flex items-center rounded-full bg-emerald-100 px-1.5 py-0.5 text-[11px] font-semibold text-emerald-700">
        {count}
      </span>
    </td>
  );
}

export default function TransactionsPage({ bookSlug }: { bookSlug?: string }) {
  const [activeTab, setActiveTab] = useState<SubTabKey>("cash-flow");
  const book = getCashBook(bookSlug);
  const { cashBooks } = useCashBooks();

  // Shared across the 6 movement tabs (cash transfer/in/out + the 3 approval
  // queues) -- scoped to this page's lifetime, not persisted across routes,
  // since nothing outside Transactions needs to read it.
  const [movements, setMovements] = useState<CashMovement[]>(SEED_MOVEMENTS);

  // Which daily cash-flow row (if any) has its "View details" breakdown open.
  const [expandedDate, setExpandedDate] = useState<string | null>(null);

  // From/To month pickers. `from`/`to` track the controlled inputs; `applied*`
  // only change when "Filter" is clicked, so editing the pickers doesn't
  // silently re-filter the table until the user asks for it.
  const [fromMonth, setFromMonth] = useState(DEFAULT_FROM_MONTH);
  const [toMonth, setToMonth] = useState(DEFAULT_TO_MONTH);
  const [appliedFrom, setAppliedFrom] = useState(DEFAULT_FROM_MONTH);
  const [appliedTo, setAppliedTo] = useState(DEFAULT_TO_MONTH);

  const handleFilter = () => {
    setAppliedFrom(fromMonth);
    setAppliedTo(toMonth);
  };

  const filteredRows = useMemo<CashFlowRow[]>(
    () =>
      book.rows.filter((row) => {
        const key = rowMonthKey(row.date);
        return key >= appliedFrom && key <= appliedTo;
      }),
    [book.rows, appliedFrom, appliedTo]
  );

  // Total in / Total out are plain sums of the (real) filtered rows, so they
  // recompute cleanly. Opening/Net balance describe the account's running
  // balance at specific points in time -- recomputing those correctly for an
  // arbitrary sub-range would mean inventing a "balance as of" figure the
  // static row data doesn't actually carry, so those two cards intentionally
  // keep showing the account-level (unfiltered) totals.
  const filteredTotals = useMemo(
    () =>
      filteredRows.reduce(
        (acc, row) => ({ in: acc.in + row.in, out: acc.out + row.out }),
        { in: 0, out: 0 }
      ),
    [filteredRows]
  );

  return (
    <div className="flex flex-1 flex-col">
      {/* Sub tabs */}
      <div className="px-8">
        <SubTabs tabs={SUB_TABS} active={activeTab} onChange={(key) => setActiveTab(key as SubTabKey)} />
      </div>

      {activeTab === "bulk-entries" ? (
        <BulkEntriesTable />
      ) : activeTab !== "cash-flow" ? (
        <CashMovementTable
          kind={activeTab as MovementKind}
          cashBookSlug={book.slug}
          cashBooks={cashBooks}
          movements={movements}
          onChange={setMovements}
        />
      ) : (
        <div className="flex flex-1 flex-col gap-5 bg-gray-50 px-8 py-6">
          {/* Date filter row */}
          <div className="flex flex-wrap items-end gap-3">
            <label className="flex flex-col gap-1.5">
              <span className="text-sm text-slate-700">From</span>
              <input
                type="month"
                value={fromMonth}
                onChange={(e) => setFromMonth(e.target.value)}
                className="h-10 rounded-md border border-gray-300 bg-white px-3 text-left text-sm font-medium text-brand-700 hover:bg-gray-50 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-sm text-slate-700">To</span>
              <input
                type="month"
                value={toMonth}
                onChange={(e) => setToMonth(e.target.value)}
                className="h-10 rounded-md border border-gray-300 bg-white px-3 text-left text-sm font-medium text-brand-700 hover:bg-gray-50 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
              />
            </label>
            <button
              type="button"
              onClick={handleFilter}
              className="flex h-10 items-center gap-2 rounded-md border border-brand-600/30 bg-brand-100 px-3 text-sm font-medium text-brand-700 hover:bg-brand-100/70"
            >
              <Filter className="h-4 w-4" />
              Filter
            </button>
          </div>

          {/* Stat cards */}
          <div className="grid grid-cols-4 gap-4">
            <StatCard tone="green" symbol="+" amount={money(book.openingBalance)} label="Opening balance" />
            <StatCard tone="gray" symbol="+" amount={money(filteredTotals.in)} label="Total in" />
            <StatCard tone="tan" symbol="-" amount={money(filteredTotals.out)} label="Total out" />
            <StatCard tone="gray" symbol="=" amount={money(book.netBalance)} label="Net balance" />
          </div>

          <h2 className="text-lg font-bold text-brand-700">{book.name} : Daily cash flow</h2>

          {/* Daily cash flow table */}
          <div className="overflow-x-auto overflow-hidden rounded-lg border border-gray-200 bg-white">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="bg-table-head">
                  {TABLE_COLUMNS.map((column) => (
                    <th
                      key={column}
                      className={`px-4 py-3 text-xs font-semibold tracking-wide text-slate-700 uppercase ${
                        column === "Date" ? "" : "text-right"
                      }`}
                    >
                      {column}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredRows.length === 0 ? (
                  <tr>
                    <td colSpan={TABLE_COLUMNS.length} className="px-4 py-10 text-center text-sm text-gray-400">
                      No cash flow entries in this date range.
                    </td>
                  </tr>
                ) : (
                  filteredRows.map((row) => (
                    <Fragment key={row.date}>
                      <tr className="hover:bg-gray-50">
                        <td className="px-4 py-3 text-sm font-medium text-brand-700">{row.date}</td>
                        <td className="px-4 py-3 text-right text-sm text-slate-700">
                          {row.opening != null ? money(row.opening) : ""}
                        </td>
                        <AmountCell amount={row.in} count={row.inCount} />
                        <AmountCell amount={row.out} count={row.outCount} />
                        <td className="px-4 py-3 text-right text-sm text-slate-700">{money(row.net)}</td>
                        <td className="px-4 py-3 text-right text-sm text-slate-700">
                          {row.closing != null ? money(row.closing) : ""}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <RowActionsMenu
                            actions={[
                              {
                                label: expandedDate === row.date ? "Hide details" : "View details",
                                icon: Eye,
                                onClick: () => setExpandedDate((d) => (d === row.date ? null : row.date)),
                              },
                            ]}
                          />
                        </td>
                      </tr>
                      {expandedDate === row.date && (
                        <tr className="bg-brand-50/40">
                          <td colSpan={TABLE_COLUMNS.length} className="px-4 py-4">
                            <div className="grid grid-cols-2 gap-x-8 gap-y-2 text-sm sm:grid-cols-4">
                              <div>
                                <p className="text-xs text-gray-400 uppercase">Total in</p>
                                <p className="font-medium text-slate-800">
                                  {money(row.in)} <span className="text-gray-400">({row.inCount} entries)</span>
                                </p>
                              </div>
                              <div>
                                <p className="text-xs text-gray-400 uppercase">Total out</p>
                                <p className="font-medium text-slate-800">
                                  {money(row.out)} <span className="text-gray-400">({row.outCount} entries)</span>
                                </p>
                              </div>
                              <div>
                                <p className="text-xs text-gray-400 uppercase">Net for the day</p>
                                <p className="font-medium text-slate-800">{money(row.net)}</p>
                              </div>
                              <div>
                                <p className="text-xs text-gray-400 uppercase">Cash book</p>
                                <p className="font-medium text-slate-800">{book.name}</p>
                              </div>
                            </div>
                            <p className="mt-3 text-xs text-gray-400">
                              Individual line items for this day aren&apos;t itemized in this preview -- this is the
                              real daily total, broken down by direction.
                            </p>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
