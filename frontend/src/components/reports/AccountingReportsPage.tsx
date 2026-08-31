"use client";

import { Fragment, useMemo, useState } from "react";
import { ChevronDown, ChevronUp, Filter, Printer } from "lucide-react";
import SubTabs from "@/components/ui/SubTabs";
import ReportCard from "@/components/reports/ReportCard";
import GeneratePdfMenu from "@/components/reports/GeneratePdfMenu";
import DateRangeFilterButton from "@/components/ui/DateRangeFilterButton";
import type { DateRange } from "@/lib/dateRange";
import { parseMoney, formatMoney } from "@/lib/money";
import { useJournalStore, type JournalEntry } from "@/components/journal/data";
import { useChartOfAccountsStore, type LeafAccount } from "@/components/chart-of-accounts/data";
import { useProjectsStore } from "@/components/projects/data";
import { useCashBooks } from "@/components/dashboard/CashBookContext";

const REPORT_TABS = [
  { key: "journal", label: "Journal" },
  { key: "general-ledger", label: "General ledger" },
  { key: "trial-balance", label: "Trial balance" },
  { key: "profit-loss", label: "Profit & loss" },
  { key: "balance-sheet", label: "Balance sheet" },
  { key: "equity", label: "Statement of changes in equity" },
  { key: "cashflow", label: "Statement of cashflow" },
  { key: "profit-loss-project", label: "Profit & loss by project" },
] as const;

type TabKey = (typeof REPORT_TABS)[number]["key"];

// Journal entry dates use their own "28 Apr 2026" convention (kept for
// readability on that tab) rather than this app's usual dd/MM/yyyy, so
// filtering them by date range needs its own small parser.
const MONTH_INDEX: Record<string, number> = {
  jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5, jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11,
};

function journalDateToISO(text: string): string | null {
  const m = text.trim().match(/^(\d{1,2})\s+([A-Za-z]{3})[a-z]*\s+(\d{4})$/);
  if (!m) return null;
  const month = MONTH_INDEX[m[2].toLowerCase()];
  if (month === undefined) return null;
  return `${m[3]}-${String(month + 1).padStart(2, "0")}-${m[1].padStart(2, "0")}`;
}

function withinJournalRange(dateText: string, range: DateRange): boolean {
  if (!range.from && !range.to) return true;
  const iso = journalDateToISO(dateText);
  if (!iso) return true;
  if (range.from && iso < range.from) return false;
  if (range.to && iso > range.to) return false;
  return true;
}

/** Sum of an entry's rows -- always derived live rather than trusting a
 * possibly-stale stored `total`, so an entry with no posted rows yet (a
 * real, honest state) safely nets to zero instead of crashing. */
function entryTotals(entry: JournalEntry) {
  const debit = entry.rows.reduce((sum, r) => sum + parseMoney(r.debit), 0);
  const credit = entry.rows.reduce((sum, r) => sum + parseMoney(r.credit), 0);
  return { debit, credit };
}

function distinct(values: string[]) {
  return Array.from(new Set(values)).sort();
}

// Whether an account type's balances normally sit on the debit or credit
// side -- standard double-entry convention, used by the Trial balance and to
// classify which journal rows are genuinely Income/Expense (vs. e.g. a Cash
// or Accounts Receivable posting, which has no P&L impact at all).
const NORMAL_SIDE: Record<string, "debit" | "credit"> = {
  assets: "debit",
  expense: "debit",
  liabilities: "credit",
  equity: "credit",
  income: "credit",
};

type FlatAccount = { typeKey: string; typeName: string; categoryName: string; account: LeafAccount };

function flattenAccounts(types: { key: string; name: string; categories: { name: string; accounts: LeafAccount[] }[] }[]): FlatAccount[] {
  const rows: FlatAccount[] = [];
  for (const type of types) {
    for (const category of type.categories) {
      for (const account of category.accounts) {
        rows.push({ typeKey: type.key, typeName: type.name, categoryName: category.name, account });
      }
    }
  }
  return rows;
}

function SelectField({
  placeholder,
  value,
  onChange,
  options,
}: {
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  options: string[];
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={`h-10 w-full appearance-none rounded-md border border-gray-300 bg-white px-3 text-sm focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600 ${
        value ? "text-slate-700" : "text-gray-400"
      }`}
    >
      <option value="">{placeholder}</option>
      {options.map((option) => (
        <option key={option} value={option}>
          {option}
        </option>
      ))}
    </select>
  );
}

const BOOK_NAME = "Md Tanzil Ul Raheem";

export default function AccountingReportsPage() {
  const [tab, setTab] = useState<TabKey>("journal");
  const [project, setProject] = useState("");
  const [transactionType, setTransactionType] = useState("all");
  const [dateLabel, setDateLabel] = useState("All time");
  const [dateRange, setDateRange] = useState<DateRange>({ from: null, to: null });
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [plProject, setPlProject] = useState("");

  const { items: journalEntries } = useJournalStore();
  const { items: accountTypes } = useChartOfAccountsStore();
  const { items: projects } = useProjectsStore();
  const { cashBooks } = useCashBooks();

  const projectOptions = projects.filter((p) => p.active).map((p) => p.name);
  const toggleExpanded = (key: string) =>
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });

  // --- Journal ---
  const journalTypeOptions = useMemo(() => distinct(journalEntries.map((e) => e.type)), [journalEntries]);
  const filteredEntries = journalEntries
    .filter((entry) => (!project || entry.project === project) && withinJournalRange(entry.date, dateRange))
    .filter((entry) => transactionType === "all" || entry.type === transactionType);

  // --- Shared account data (General ledger, Trial balance, P&L, Balance sheet, Equity) ---
  const flatAccounts = useMemo(() => flattenAccounts(accountTypes), [accountTypes]);
  const accountTypeByName = useMemo(() => {
    const map = new Map<string, string>();
    for (const row of flatAccounts) map.set(row.account.name, row.typeKey);
    return map;
  }, [flatAccounts]);
  const journalRowsByAccount = useMemo(() => {
    const map = new Map<string, { entry: JournalEntry; row: JournalEntry["rows"][number] }[]>();
    for (const entry of journalEntries) {
      for (const row of entry.rows) {
        const list = map.get(row.account) ?? [];
        list.push({ entry, row });
        map.set(row.account, list);
      }
    }
    return map;
  }, [journalEntries]);

  const totalsByType = (key: string) => accountTypes.find((t) => t.key === key)?.total ?? 0;
  const incomeTotal = totalsByType("income");
  const expenseTotal = totalsByType("expense");
  const netIncome = incomeTotal - expenseTotal;
  const assetsTotal = totalsByType("assets");
  const liabilitiesTotal = totalsByType("liabilities");
  const equityOpening = totalsByType("equity");
  const equityClosing = equityOpening + netIncome;

  const trialBalanceRows = flatAccounts.map((row) => ({
    ...row,
    side: NORMAL_SIDE[row.typeKey] ?? "debit",
  }));
  const trialDebitTotal = trialBalanceRows
    .filter((r) => r.side === "debit")
    .reduce((sum, r) => sum + r.account.balance, 0);
  const trialCreditTotal = trialBalanceRows
    .filter((r) => r.side === "credit")
    .reduce((sum, r) => sum + r.account.balance, 0);

  // --- Statement of cashflow -- straight sums across the real cash books ---
  const cashTotals = cashBooks.reduce(
    (acc, book) => ({
      opening: acc.opening + parseMoney(book.opening),
      in: acc.in + parseMoney(book.in),
      out: acc.out + parseMoney(book.out),
      net: acc.net + parseMoney(book.net),
    }),
    { opening: 0, in: 0, out: 0, net: 0 },
  );

  // --- Profit & loss by project -- only journal rows that actually post to a
  // real Income/Expense account count; a Cash or A/R posting has no P&L impact. ---
  const plByProject = useMemo(() => {
    const map = new Map<string, { income: number; expense: number }>();
    for (const entry of journalEntries) {
      const key = entry.project ?? "Unassigned";
      const bucket = map.get(key) ?? { income: 0, expense: 0 };
      for (const row of entry.rows) {
        const type = accountTypeByName.get(row.account);
        if (type === "income") bucket.income += parseMoney(row.credit) - parseMoney(row.debit);
        else if (type === "expense") bucket.expense += parseMoney(row.debit) - parseMoney(row.credit);
      }
      map.set(key, bucket);
    }
    return Array.from(map.entries()).map(([projectName, v]) => ({
      project: projectName,
      income: v.income,
      expense: v.expense,
      net: v.income - v.expense,
    }));
  }, [journalEntries, accountTypeByName]);
  const scopedPlByProject = plByProject.filter((r) => !plProject || r.project === plProject);

  const activeTabLabel = REPORT_TABS.find((t) => t.key === tab)?.label ?? "";
  const reportTitle = `${BOOK_NAME} : ${activeTabLabel}`;

  const journalCsvColumns = [
    { key: "date", label: "Date" },
    { key: "type", label: "Transaction type" },
    { key: "no", label: "No" },
    { key: "contact", label: "Contact" },
    { key: "project", label: "Project" },
    { key: "account", label: "Account" },
    { key: "debit", label: "Debits" },
    { key: "credit", label: "Credits" },
  ];
  const journalCsvRows = filteredEntries.flatMap((entry) =>
    entry.rows.map((row) => ({
      date: entry.date,
      type: entry.type,
      no: entry.no,
      contact: entry.contact,
      project: entry.project ?? "",
      account: row.account,
      debit: row.debit,
      credit: row.credit,
    })),
  );

  return (
    <div className="flex-1 px-8 py-6">
      <h1 className="text-2xl font-bold text-brand-700">Accounting reports</h1>

      <div className="mt-3">
        <SubTabs tabs={REPORT_TABS} active={tab} onChange={(key) => setTab(key as TabKey)} />
      </div>

      {tab === "journal" && (
        <>
          <div className="mt-5 flex flex-wrap items-end gap-4">
            <label className="flex flex-col gap-1.5 text-sm text-slate-700">
              Projects
              <div className="w-44">
                <SelectField placeholder="Projects" value={project} onChange={setProject} options={projectOptions} />
              </div>
            </label>
            <label className="flex flex-col gap-1.5 text-sm text-slate-700">
              Date
              <div className="w-56">
                <DateRangeFilterButton
                  label={dateLabel}
                  range={dateRange}
                  onChange={(label, range) => {
                    setDateLabel(label);
                    setDateRange(range);
                  }}
                />
              </div>
            </label>
            <label className="flex flex-col gap-1.5 text-sm text-slate-700">
              Transaction type
              <select
                value={transactionType}
                onChange={(e) => setTransactionType(e.target.value)}
                className="h-10 w-40 appearance-none rounded-md border border-gray-300 bg-white px-3 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
              >
                <option value="all">All</option>
                {journalTypeOptions.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </label>
            <span className="flex h-10 items-center gap-2 rounded-md border border-brand-600/30 bg-brand-100 px-4 text-sm font-medium text-brand-700">
              <Filter className="h-4 w-4" />
              {filteredEntries.length} {filteredEntries.length === 1 ? "entry" : "entries"}
            </span>
          </div>

          <div className="mt-5 flex items-center justify-between rounded-t-lg border border-b-0 border-gray-200 bg-white px-4 py-3">
            <p className="font-bold text-slate-900">Journal report</p>
            <GeneratePdfMenu columns={journalCsvColumns} rows={journalCsvRows} fileName="journal-report" />
          </div>

          <ReportCard title={reportTitle} dateRange={dateLabel}>
            <div className="flex flex-col gap-4">
              {filteredEntries.map((entry) => {
                const totals = entryTotals(entry);
                return (
                  <div key={entry.id} className="overflow-hidden rounded-lg border border-gray-200">
                    <div className="flex items-center justify-between bg-table-head px-4 py-3">
                      <div className="flex items-center gap-10">
                        <div>
                          <p className="text-xs text-slate-500">Date</p>
                          <p className="text-sm font-bold text-slate-900">{entry.date}</p>
                        </div>
                        <div>
                          <p className="text-xs text-slate-500">Transaction type/No</p>
                          <p className="text-sm font-bold text-slate-900">
                            {entry.type} <span className="font-normal text-slate-500">({entry.no})</span>
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-slate-500">Contact</p>
                          <p className="text-sm font-bold text-slate-900">{entry.contact}</p>
                        </div>
                        {entry.project && (
                          <div>
                            <p className="text-xs text-slate-500">Project</p>
                            <p className="text-sm font-bold text-slate-900">{entry.project}</p>
                          </div>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => window.print()}
                        aria-label="Print this journal entry"
                        className="shrink-0 rounded p-1 text-slate-500 hover:bg-white/60 hover:text-slate-700"
                      >
                        <Printer className="h-4 w-4" />
                      </button>
                    </div>

                    <table className="w-full border-collapse text-left">
                      <thead>
                        <tr className="border-b border-gray-200">
                          <th className="px-4 py-2 text-xs font-semibold text-slate-500 uppercase">Account</th>
                          <th className="px-4 py-2 text-xs font-semibold text-slate-500 uppercase">Contact</th>
                          <th className="px-4 py-2 text-xs font-semibold text-slate-500 uppercase">Description</th>
                          <th className="px-4 py-2 text-right text-xs font-semibold text-slate-500 uppercase">Debits</th>
                          <th className="px-4 py-2 text-right text-xs font-semibold text-slate-500 uppercase">Credits</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {entry.rows.map((row, i) => (
                          <tr key={i}>
                            <td className="px-4 py-2 text-sm text-slate-700">{row.account}</td>
                            <td className="px-4 py-2 text-sm text-slate-500">{row.description ?? ""}</td>
                            <td className="px-4 py-2" />
                            <td className="px-4 py-2 text-right text-sm text-slate-700">{row.debit}</td>
                            <td className="px-4 py-2 text-right text-sm text-slate-700">{row.credit}</td>
                          </tr>
                        ))}
                        {entry.rows.length === 0 && (
                          <tr>
                            <td colSpan={5} className="px-4 py-4 text-center text-sm text-gray-400">
                              No line items posted yet.
                            </td>
                          </tr>
                        )}
                        <tr className="bg-gray-50">
                          <td className="px-4 py-2 text-sm font-bold text-slate-900">Total</td>
                          <td className="px-4 py-2" />
                          <td className="px-4 py-2" />
                          <td className="px-4 py-2 text-right text-sm font-bold text-slate-900">
                            {formatMoney(totals.debit)}
                          </td>
                          <td className="px-4 py-2 text-right text-sm font-bold text-slate-900">
                            {formatMoney(totals.credit)}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                );
              })}
              {filteredEntries.length === 0 && (
                <div className="rounded-lg border border-gray-200 py-10 text-center text-sm text-gray-400">
                  No journal entries match the selected filters.
                </div>
              )}
            </div>
          </ReportCard>
        </>
      )}

      {tab === "general-ledger" && (
        <>
          <div className="mt-5 flex items-center justify-between rounded-t-lg border border-b-0 border-gray-200 bg-white px-4 py-3">
            <p className="font-bold text-slate-900">General ledger</p>
            <GeneratePdfMenu
              columns={[
                { key: "type", label: "Type" },
                { key: "account", label: "Account" },
                { key: "code", label: "Code" },
                { key: "balance", label: "Balance" },
              ]}
              rows={flatAccounts.map((r) => ({
                type: r.typeName,
                account: r.account.name,
                code: r.account.code,
                balance: formatMoney(r.account.balance),
              }))}
              fileName="general-ledger"
            />
          </div>
          <ReportCard title={reportTitle} dateRange="Current balances">
            <div className="overflow-hidden rounded-md border border-gray-200">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="bg-table-head">
                    <th className="px-3 py-2 text-xs font-semibold tracking-wide text-slate-700 uppercase">Account</th>
                    <th className="px-3 py-2 text-xs font-semibold tracking-wide text-slate-700 uppercase">Code</th>
                    <th className="px-3 py-2 text-right text-xs font-semibold tracking-wide text-slate-700 uppercase">
                      Balance
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {flatAccounts.map((row) => {
                    const key = row.account.id;
                    const activity = journalRowsByAccount.get(row.account.name) ?? [];
                    const isOpen = expanded.has(key);
                    return (
                      <Fragment key={key}>
                        <tr onClick={() => toggleExpanded(key)} className="cursor-pointer hover:bg-gray-50">
                          <td className="px-3 py-2 text-sm font-medium text-brand-700">
                            <span className="inline-flex items-center gap-1.5">
                              {isOpen ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                              {row.account.name}
                              {activity.length > 0 && (
                                <span className="inline-flex items-center justify-center rounded-full bg-slate-200 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
                                  {activity.length}
                                </span>
                              )}
                            </span>
                          </td>
                          <td className="px-3 py-2 text-sm text-slate-500">{row.account.code}</td>
                          <td className="px-3 py-2 text-right text-sm text-slate-700">
                            {formatMoney(row.account.balance)}
                          </td>
                        </tr>
                        {isOpen && activity.length > 0 && (
                          <tr className="bg-gray-50/60">
                            <td colSpan={3} className="px-3 py-2">
                              <table className="w-full text-left text-xs text-slate-600">
                                <tbody>
                                  {activity.map(({ entry, row: r }, i) => (
                                    <tr key={i}>
                                      <td className="py-1 pl-6">{entry.date}</td>
                                      <td className="py-1">
                                        {entry.type} ({entry.no}) · {entry.contact}
                                      </td>
                                      <td className="py-1 text-right">Dr {r.debit}</td>
                                      <td className="py-1 text-right">Cr {r.credit}</td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </td>
                          </tr>
                        )}
                        {isOpen && activity.length === 0 && (
                          <tr className="bg-gray-50/60">
                            <td colSpan={3} className="px-3 py-2 pl-9 text-xs text-gray-400">
                              No individual journal postings recorded for this account -- balance carried forward.
                            </td>
                          </tr>
                        )}
                      </Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </ReportCard>
        </>
      )}

      {tab === "trial-balance" && (
        <>
          <div className="mt-5 flex items-center justify-between rounded-t-lg border border-b-0 border-gray-200 bg-white px-4 py-3">
            <p className="font-bold text-slate-900">Trial balance</p>
            <GeneratePdfMenu
              columns={[
                { key: "account", label: "Account" },
                { key: "debit", label: "Debit" },
                { key: "credit", label: "Credit" },
              ]}
              rows={trialBalanceRows.map((r) => ({
                account: r.account.name,
                debit: r.side === "debit" ? formatMoney(r.account.balance) : "",
                credit: r.side === "credit" ? formatMoney(r.account.balance) : "",
              }))}
              fileName="trial-balance"
            />
          </div>
          <ReportCard title={reportTitle} dateRange="Current balances">
            <div className="overflow-hidden rounded-md border border-gray-200">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="bg-table-head">
                    <th className="px-3 py-2 text-xs font-semibold tracking-wide text-slate-700 uppercase">Account</th>
                    <th className="px-3 py-2 text-right text-xs font-semibold tracking-wide text-slate-700 uppercase">
                      Debit
                    </th>
                    <th className="px-3 py-2 text-right text-xs font-semibold tracking-wide text-slate-700 uppercase">
                      Credit
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {trialBalanceRows.map((r) => (
                    <tr key={r.account.id}>
                      <td className="px-3 py-2 text-sm text-slate-700">{r.account.name}</td>
                      <td className="px-3 py-2 text-right text-sm text-slate-700">
                        {r.side === "debit" ? formatMoney(r.account.balance) : ""}
                      </td>
                      <td className="px-3 py-2 text-right text-sm text-slate-700">
                        {r.side === "credit" ? formatMoney(r.account.balance) : ""}
                      </td>
                    </tr>
                  ))}
                  <tr className="border-t-2 border-slate-300 font-bold text-slate-900">
                    <td className="px-3 py-2 text-sm">Total</td>
                    <td className="px-3 py-2 text-right text-sm">{formatMoney(trialDebitTotal)}</td>
                    <td className="px-3 py-2 text-right text-sm">{formatMoney(trialCreditTotal)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            {trialDebitTotal !== trialCreditTotal && (
              <p className="mt-3 text-sm text-rose-500">
                Debits and credits don&apos;t balance -- check the chart of accounts for a misclassified entry.
              </p>
            )}
          </ReportCard>
        </>
      )}

      {tab === "profit-loss" && (
        <>
          <div className="mt-5 flex items-center justify-between rounded-t-lg border border-b-0 border-gray-200 bg-white px-4 py-3">
            <p className="font-bold text-slate-900">Profit &amp; loss</p>
            <GeneratePdfMenu
              columns={[
                { key: "section", label: "Section" },
                { key: "account", label: "Account" },
                { key: "amount", label: "Amount" },
              ]}
              rows={[
                ...flatAccounts
                  .filter((r) => r.typeKey === "income")
                  .map((r) => ({ section: "Income", account: r.account.name, amount: formatMoney(r.account.balance) })),
                ...flatAccounts
                  .filter((r) => r.typeKey === "expense")
                  .map((r) => ({ section: "Expense", account: r.account.name, amount: formatMoney(r.account.balance) })),
                { section: "", account: "Net income", amount: formatMoney(netIncome) },
              ]}
              fileName="profit-and-loss"
            />
          </div>
          <ReportCard title={reportTitle} dateRange="Current period">
            <div className="overflow-hidden rounded-md border border-gray-200">
              <table className="w-full border-collapse text-left">
                <tbody className="divide-y divide-gray-100">
                  <tr className="bg-table-head">
                    <td colSpan={2} className="px-3 py-2 text-xs font-semibold tracking-wide text-slate-700 uppercase">
                      Income
                    </td>
                  </tr>
                  {flatAccounts
                    .filter((r) => r.typeKey === "income")
                    .map((r) => (
                      <tr key={r.account.id}>
                        <td className="px-3 py-2 pl-6 text-sm text-slate-700">{r.account.name}</td>
                        <td className="px-3 py-2 text-right text-sm text-slate-700">{formatMoney(r.account.balance)}</td>
                      </tr>
                    ))}
                  <tr className="font-semibold text-slate-900">
                    <td className="px-3 py-2 pl-6 text-sm">Total income</td>
                    <td className="px-3 py-2 text-right text-sm">{formatMoney(incomeTotal)}</td>
                  </tr>
                  <tr className="bg-table-head">
                    <td colSpan={2} className="px-3 py-2 text-xs font-semibold tracking-wide text-slate-700 uppercase">
                      Expense
                    </td>
                  </tr>
                  {flatAccounts
                    .filter((r) => r.typeKey === "expense")
                    .map((r) => (
                      <tr key={r.account.id}>
                        <td className="px-3 py-2 pl-6 text-sm text-slate-700">{r.account.name}</td>
                        <td className="px-3 py-2 text-right text-sm text-slate-700">{formatMoney(r.account.balance)}</td>
                      </tr>
                    ))}
                  <tr className="font-semibold text-slate-900">
                    <td className="px-3 py-2 pl-6 text-sm">Total expense</td>
                    <td className="px-3 py-2 text-right text-sm">{formatMoney(expenseTotal)}</td>
                  </tr>
                  <tr className="border-t-2 border-slate-300 font-bold text-slate-900">
                    <td className="px-3 py-2 text-sm">Net income</td>
                    <td className="px-3 py-2 text-right text-sm">{formatMoney(netIncome)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </ReportCard>
        </>
      )}

      {tab === "balance-sheet" && (
        <>
          <div className="mt-5 flex items-center justify-between rounded-t-lg border border-b-0 border-gray-200 bg-white px-4 py-3">
            <p className="font-bold text-slate-900">Balance sheet</p>
            <GeneratePdfMenu
              columns={[
                { key: "section", label: "Section" },
                { key: "account", label: "Account" },
                { key: "amount", label: "Amount" },
              ]}
              rows={[
                ...flatAccounts
                  .filter((r) => r.typeKey === "assets")
                  .map((r) => ({ section: "Assets", account: r.account.name, amount: formatMoney(r.account.balance) })),
                ...flatAccounts
                  .filter((r) => r.typeKey === "liabilities")
                  .map((r) => ({ section: "Liabilities", account: r.account.name, amount: formatMoney(r.account.balance) })),
                { section: "Equity", account: "Owner's Equity", amount: formatMoney(equityOpening) },
                { section: "Equity", account: "Retained earnings (net income)", amount: formatMoney(netIncome) },
              ]}
              fileName="balance-sheet"
            />
          </div>
          <ReportCard title={reportTitle} dateRange="As of today">
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <div className="overflow-hidden rounded-md border border-gray-200">
                <table className="w-full border-collapse text-left">
                  <tbody className="divide-y divide-gray-100">
                    <tr className="bg-table-head">
                      <td colSpan={2} className="px-3 py-2 text-xs font-semibold tracking-wide text-slate-700 uppercase">
                        Assets
                      </td>
                    </tr>
                    {flatAccounts
                      .filter((r) => r.typeKey === "assets")
                      .map((r) => (
                        <tr key={r.account.id}>
                          <td className="px-3 py-2 pl-6 text-sm text-slate-700">{r.account.name}</td>
                          <td className="px-3 py-2 text-right text-sm text-slate-700">{formatMoney(r.account.balance)}</td>
                        </tr>
                      ))}
                    <tr className="border-t-2 border-slate-300 font-bold text-slate-900">
                      <td className="px-3 py-2 text-sm">Total assets</td>
                      <td className="px-3 py-2 text-right text-sm">{formatMoney(assetsTotal)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div className="overflow-hidden rounded-md border border-gray-200">
                <table className="w-full border-collapse text-left">
                  <tbody className="divide-y divide-gray-100">
                    <tr className="bg-table-head">
                      <td colSpan={2} className="px-3 py-2 text-xs font-semibold tracking-wide text-slate-700 uppercase">
                        Liabilities
                      </td>
                    </tr>
                    {flatAccounts
                      .filter((r) => r.typeKey === "liabilities")
                      .map((r) => (
                        <tr key={r.account.id}>
                          <td className="px-3 py-2 pl-6 text-sm text-slate-700">{r.account.name}</td>
                          <td className="px-3 py-2 text-right text-sm text-slate-700">{formatMoney(r.account.balance)}</td>
                        </tr>
                      ))}
                    <tr className="font-semibold text-slate-900">
                      <td className="px-3 py-2 pl-6 text-sm">Total liabilities</td>
                      <td className="px-3 py-2 text-right text-sm">{formatMoney(liabilitiesTotal)}</td>
                    </tr>
                    <tr className="bg-table-head">
                      <td colSpan={2} className="px-3 py-2 text-xs font-semibold tracking-wide text-slate-700 uppercase">
                        Equity
                      </td>
                    </tr>
                    <tr>
                      <td className="px-3 py-2 pl-6 text-sm text-slate-700">Owner&apos;s Equity</td>
                      <td className="px-3 py-2 text-right text-sm text-slate-700">{formatMoney(equityOpening)}</td>
                    </tr>
                    <tr>
                      <td className="px-3 py-2 pl-6 text-sm text-slate-700">Retained earnings (net income)</td>
                      <td className="px-3 py-2 text-right text-sm text-slate-700">{formatMoney(netIncome)}</td>
                    </tr>
                    <tr className="font-semibold text-slate-900">
                      <td className="px-3 py-2 pl-6 text-sm">Total equity</td>
                      <td className="px-3 py-2 text-right text-sm">{formatMoney(equityClosing)}</td>
                    </tr>
                    <tr className="border-t-2 border-slate-300 font-bold text-slate-900">
                      <td className="px-3 py-2 text-sm">Total liabilities &amp; equity</td>
                      <td className="px-3 py-2 text-right text-sm">{formatMoney(liabilitiesTotal + equityClosing)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
            {assetsTotal !== liabilitiesTotal + equityClosing && (
              <p className="mt-3 text-sm text-rose-500">
                Assets don&apos;t equal Liabilities + Equity -- check the chart of accounts for a misclassified entry.
              </p>
            )}
          </ReportCard>
        </>
      )}

      {tab === "equity" && (
        <>
          <div className="mt-5 flex items-center justify-between rounded-t-lg border border-b-0 border-gray-200 bg-white px-4 py-3">
            <p className="font-bold text-slate-900">Statement of changes in equity</p>
            <GeneratePdfMenu
              columns={[
                { key: "line", label: "Line" },
                { key: "amount", label: "Amount" },
              ]}
              rows={[
                { line: "Opening Owner's Equity", amount: formatMoney(equityOpening) },
                { line: "Net income for the period", amount: formatMoney(netIncome) },
                { line: "Owner contributions", amount: formatMoney(0) },
                { line: "Owner draws / distributions", amount: formatMoney(0) },
                { line: "Closing Owner's Equity", amount: formatMoney(equityClosing) },
              ]}
              fileName="statement-of-equity"
            />
          </div>
          <ReportCard title={reportTitle} dateRange="Current period">
            <div className="overflow-hidden rounded-md border border-gray-200">
              <table className="w-full border-collapse text-left">
                <tbody className="divide-y divide-gray-100">
                  <tr>
                    <td className="px-3 py-2 text-sm text-slate-700">Opening Owner&apos;s Equity</td>
                    <td className="px-3 py-2 text-right text-sm text-slate-700">{formatMoney(equityOpening)}</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2 text-sm text-slate-700">Net income for the period</td>
                    <td className="px-3 py-2 text-right text-sm text-emerald-700">{formatMoney(netIncome)}</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2 text-sm text-slate-700">Owner contributions</td>
                    <td className="px-3 py-2 text-right text-sm text-slate-700">{formatMoney(0)}</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2 text-sm text-slate-700">Owner draws / distributions</td>
                    <td className="px-3 py-2 text-right text-sm text-slate-700">{formatMoney(0)}</td>
                  </tr>
                  <tr className="border-t-2 border-slate-300 font-bold text-slate-900">
                    <td className="px-3 py-2 text-sm">Closing Owner&apos;s Equity</td>
                    <td className="px-3 py-2 text-right text-sm">{formatMoney(equityClosing)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-xs text-gray-400">
              No owner contributions or draws are recorded in this preview, so those lines are genuinely zero rather
              than estimated.
            </p>
          </ReportCard>
        </>
      )}

      {tab === "cashflow" && (
        <>
          <div className="mt-5 flex items-center justify-between rounded-t-lg border border-b-0 border-gray-200 bg-white px-4 py-3">
            <p className="font-bold text-slate-900">Statement of cashflow</p>
            <GeneratePdfMenu
              columns={[
                { key: "book", label: "Cash book" },
                { key: "opening", label: "Opening" },
                { key: "in", label: "Cash in" },
                { key: "out", label: "Cash out" },
                { key: "net", label: "Net" },
              ]}
              rows={cashBooks.map((b) => ({
                book: b.name,
                opening: `BDT ${b.opening}`,
                in: `BDT ${b.in}`,
                out: `BDT ${b.out}`,
                net: `BDT ${b.net}`,
              }))}
              fileName="statement-of-cashflow"
            />
          </div>
          <ReportCard title={reportTitle} dateRange="Current period">
            <div className="overflow-hidden rounded-md border border-gray-200">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="bg-table-head">
                    <th className="px-3 py-2 text-xs font-semibold tracking-wide text-slate-700 uppercase">Cash book</th>
                    <th className="px-3 py-2 text-right text-xs font-semibold tracking-wide text-slate-700 uppercase">
                      Opening
                    </th>
                    <th className="px-3 py-2 text-right text-xs font-semibold tracking-wide text-slate-700 uppercase">
                      Cash in
                    </th>
                    <th className="px-3 py-2 text-right text-xs font-semibold tracking-wide text-slate-700 uppercase">
                      Cash out
                    </th>
                    <th className="px-3 py-2 text-right text-xs font-semibold tracking-wide text-slate-700 uppercase">
                      Net
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {cashBooks.map((b) => (
                    <tr key={b.slug ?? "main"}>
                      <td className="px-3 py-2 text-sm text-slate-700">{b.name}</td>
                      <td className="px-3 py-2 text-right text-sm text-slate-700">BDT {b.opening}</td>
                      <td className="px-3 py-2 text-right text-sm text-emerald-700">BDT {b.in}</td>
                      <td className="px-3 py-2 text-right text-sm text-rose-600">BDT {b.out}</td>
                      <td className="px-3 py-2 text-right text-sm font-semibold text-slate-900">BDT {b.net}</td>
                    </tr>
                  ))}
                  <tr className="border-t-2 border-slate-300 font-bold text-slate-900">
                    <td className="px-3 py-2 text-sm">Total (all cash books)</td>
                    <td className="px-3 py-2 text-right text-sm">{formatMoney(cashTotals.opening)}</td>
                    <td className="px-3 py-2 text-right text-sm">{formatMoney(cashTotals.in)}</td>
                    <td className="px-3 py-2 text-right text-sm">{formatMoney(cashTotals.out)}</td>
                    <td className="px-3 py-2 text-right text-sm">{formatMoney(cashTotals.net)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-xs text-gray-400">
              Shown as a single operating-activities view across all cash books -- this preview has no investing or
              financing transactions recorded to break out separately.
            </p>
          </ReportCard>
        </>
      )}

      {tab === "profit-loss-project" && (
        <>
          <div className="mt-5 flex flex-wrap items-end gap-4">
            <label className="flex flex-col gap-1.5 text-sm text-slate-700">
              Projects
              <div className="w-44">
                <SelectField placeholder="Projects" value={plProject} onChange={setPlProject} options={projectOptions} />
              </div>
            </label>
          </div>
          <div className="mt-5 flex items-center justify-between rounded-t-lg border border-b-0 border-gray-200 bg-white px-4 py-3">
            <p className="font-bold text-slate-900">Profit &amp; loss by project</p>
            <GeneratePdfMenu
              columns={[
                { key: "project", label: "Project" },
                { key: "income", label: "Income" },
                { key: "expense", label: "Expense" },
                { key: "net", label: "Net" },
              ]}
              rows={scopedPlByProject.map((r) => ({
                project: r.project,
                income: formatMoney(r.income),
                expense: formatMoney(r.expense),
                net: formatMoney(r.net),
              }))}
              fileName="profit-and-loss-by-project"
            />
          </div>
          <ReportCard title={reportTitle} dateRange="Current period">
            <div className="overflow-hidden rounded-md border border-gray-200">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="bg-table-head">
                    <th className="px-3 py-2 text-xs font-semibold tracking-wide text-slate-700 uppercase">Project</th>
                    <th className="px-3 py-2 text-right text-xs font-semibold tracking-wide text-slate-700 uppercase">
                      Income
                    </th>
                    <th className="px-3 py-2 text-right text-xs font-semibold tracking-wide text-slate-700 uppercase">
                      Expense
                    </th>
                    <th className="px-3 py-2 text-right text-xs font-semibold tracking-wide text-slate-700 uppercase">
                      Net
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {scopedPlByProject.map((r) => (
                    <tr key={r.project}>
                      <td className="px-3 py-2 text-sm text-slate-700">{r.project}</td>
                      <td className="px-3 py-2 text-right text-sm text-emerald-700">{formatMoney(r.income)}</td>
                      <td className="px-3 py-2 text-right text-sm text-rose-600">{formatMoney(r.expense)}</td>
                      <td className="px-3 py-2 text-right text-sm font-semibold text-slate-900">{formatMoney(r.net)}</td>
                    </tr>
                  ))}
                  {scopedPlByProject.length === 0 && (
                    <tr>
                      <td colSpan={4} className="px-3 py-8 text-center text-sm text-gray-400">
                        No journal activity matches the selected project.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-xs text-gray-400">
              Built from recorded journal entries only. The company-wide Profit &amp; loss tab (
              {formatMoney(incomeTotal)} income) reflects the full chart of accounts, most of which isn&apos;t
              broken out by project in this preview -- so these figures are real but won&apos;t sum to that total.
            </p>
          </ReportCard>
        </>
      )}
    </div>
  );
}
