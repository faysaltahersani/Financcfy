"use client";

import { Fragment, useMemo, useState } from "react";
import { AlertCircle, ChevronDown, ChevronUp, Eye, RefreshCw, X } from "lucide-react";
import SubTabs from "@/components/ui/SubTabs";
import ReportCard from "@/components/reports/ReportCard";
import GeneratePdfMenu from "@/components/reports/GeneratePdfMenu";
import { parseDMY, toInputDate, fromInputDate } from "@/lib/dateRange";
import { parseMoney, formatMoney } from "@/lib/money";

const REPORT_TABS = [
  { key: "all", label: "All" },
  { key: "day", label: "By day" },
  { key: "category", label: "By category" },
  { key: "contact", label: "Contact" },
  { key: "payment-mode", label: "By payment mode" },
  { key: "month", label: "By month" },
] as const;

const TRANSACTION_ROWS = [
  { date: "04/05/2026", voucher: "#TRI023", amount: "BDT 7,500.00", flow: "CI", contact: "istiyak hossain", category: "Receive payment", mode: "Bank" },
  { date: "28/04/2026", voucher: "#TRI022", amount: "BDT 10,000.00", flow: "CI", contact: "Abrar Rasel", category: "DONATION", mode: "Bank" },
  { date: "28/04/2026", voucher: "#TRI019", amount: "BDT 1,000.00", flow: "CO", contact: "Abid Vai", category: "Cash book advance", mode: "Cash" },
  { date: "25/04/2026", voucher: "#TRI017", amount: "BDT 10,000.00", flow: "CO", contact: "mr.riaz", category: "boosting expense", mode: "bkash" },
  { date: "25/04/2026", voucher: "#TRI018", amount: "BDT 20,000.00", flow: "CI", contact: "istiyak hossain", category: "Receive payment", mode: "Cash" },
];

// This preview only ever represents one business/cash book, so "Branch books" and
// "Members" have exactly one real, honest option instead of an invented list.
const BOOK_NAME = "Md Tanzil Ul Raheem";
// Matches the real project names already seeded in the Projects feature
// (src/components/projects/ProjectsPage.tsx) and already referenced by
// AccountingReportsPage's own journal data — not invented here.
const PROJECT_OPTIONS = ["dhaka", "QURBANI"];

const TRANSACTION_TYPE_OPTIONS = [
  { value: "CI", label: "Cash in (CI)" },
  { value: "CO", label: "Cash out (CO)" },
];

function distinct(values: string[]) {
  return Array.from(new Set(values)).sort();
}

const CONTACT_OPTIONS = distinct(TRANSACTION_ROWS.map((r) => r.contact));
const PAYMENT_MODE_OPTIONS = distinct(TRANSACTION_ROWS.map((r) => r.mode));
const CATEGORY_OPTIONS = distinct(TRANSACTION_ROWS.map((r) => r.category));

type Filters = {
  branch: string;
  transactionType: string;
  contact: string;
  paymentMode: string;
  project: string;
  category: string;
  member: string;
  reference: string;
  fromDate: string;
  toDate: string;
};

const DEFAULT_FILTERS: Filters = {
  branch: "",
  transactionType: "",
  contact: "",
  paymentMode: "",
  project: "",
  category: "",
  member: "",
  reference: "",
  fromDate: "06/04/2026",
  toDate: "06/05/2026",
};

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

/** dd/MM/yyyy -> "May 2026", for the "By month" grouping. */
function monthLabel(value: string): string {
  const parts = value.split("/");
  if (parts.length !== 3) return value;
  const [, month, year] = parts.map(Number);
  return `${MONTH_NAMES[(month - 1 + 12) % 12]} ${year}`;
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
  options: { value: string; label: string }[];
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
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  );
}

function DateField({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <div className="flex h-10 items-center justify-between rounded-md border border-gray-300 bg-white pr-2 pl-3 text-sm text-slate-700 focus-within:border-brand-600 focus-within:ring-1 focus-within:ring-brand-600">
      <input
        type="date"
        value={toInputDate(value)}
        onChange={(e) => onChange(e.target.value ? fromInputDate(e.target.value) : "")}
        className="h-full w-full border-none bg-transparent p-0 text-sm text-slate-700 focus:outline-none"
      />
      <button
        type="button"
        aria-label="Clear date"
        onClick={() => onChange("")}
        disabled={!value}
        className="ml-2 shrink-0 text-rose-400 hover:text-rose-500 disabled:cursor-not-allowed disabled:text-gray-300"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

type TransactionRow = (typeof TRANSACTION_ROWS)[number];
type GroupTabKey = Exclude<(typeof REPORT_TABS)[number]["key"], "all">;

const GROUP_CONFIG: Record<GroupTabKey, { label: string; keyOf: (row: TransactionRow) => string }> = {
  day: { label: "Day", keyOf: (r) => r.date },
  category: { label: "Category", keyOf: (r) => r.category },
  contact: { label: "Contact", keyOf: (r) => r.contact },
  "payment-mode": { label: "Payment mode", keyOf: (r) => r.mode },
  month: { label: "Month", keyOf: (r) => monthLabel(r.date) },
};

type ReportGroup = { key: string; rows: TransactionRow[]; cashIn: number; cashOut: number };

function groupRows(rows: TransactionRow[], tab: GroupTabKey): ReportGroup[] {
  const map = new Map<string, ReportGroup>();
  for (const row of rows) {
    const key = GROUP_CONFIG[tab].keyOf(row);
    if (!map.has(key)) map.set(key, { key, rows: [], cashIn: 0, cashOut: 0 });
    const group = map.get(key)!;
    group.rows.push(row);
    const amount = parseMoney(row.amount);
    if (row.flow === "CI") group.cashIn += amount;
    else group.cashOut += amount;
  }
  const groups = Array.from(map.values());
  if (tab === "day" || tab === "month") {
    groups.sort((a, b) => (parseDMY(a.rows[0].date) ?? 0) - (parseDMY(b.rows[0].date) ?? 0));
  } else {
    groups.sort((a, b) => a.key.localeCompare(b.key));
  }
  return groups;
}

function GroupedReportTable({ tab, rows }: { tab: GroupTabKey; rows: TransactionRow[] }) {
  const { label } = GROUP_CONFIG[tab];
  const groups = useMemo(() => groupRows(rows, tab), [rows, tab]);
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  const toggle = (key: string) =>
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });

  const totalIn = groups.reduce((sum, g) => sum + g.cashIn, 0);
  const totalOut = groups.reduce((sum, g) => sum + g.cashOut, 0);

  return (
    <div className="overflow-x-auto rounded-md border border-gray-200">
      <table className="w-full min-w-[700px] border-collapse text-left">
        <thead>
          <tr className="bg-table-head">
            <th className="px-3 py-2 text-xs font-semibold tracking-wide text-slate-700 uppercase">{label}</th>
            <th className="px-3 py-2 text-right text-xs font-semibold tracking-wide text-slate-700 uppercase">
              Transactions
            </th>
            <th className="px-3 py-2 text-right text-xs font-semibold tracking-wide text-slate-700 uppercase">
              Cash in
            </th>
            <th className="px-3 py-2 text-right text-xs font-semibold tracking-wide text-slate-700 uppercase">
              Cash out
            </th>
            <th className="px-3 py-2 text-right text-xs font-semibold tracking-wide text-slate-700 uppercase">Net</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {groups.map((group) => {
            const isOpen = expanded.has(group.key);
            return (
              <Fragment key={group.key}>
                <tr
                  onClick={() => toggle(group.key)}
                  className="cursor-pointer hover:bg-gray-50"
                >
                  <td className="px-3 py-2 text-sm font-medium text-brand-700">
                    <span className="inline-flex items-center gap-1.5">
                      {isOpen ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                      {group.key || "(none)"}
                    </span>
                  </td>
                  <td className="px-3 py-2 text-right text-sm text-slate-700">{group.rows.length}</td>
                  <td className="px-3 py-2 text-right text-sm text-emerald-700">{formatMoney(group.cashIn)}</td>
                  <td className="px-3 py-2 text-right text-sm text-rose-600">{formatMoney(group.cashOut)}</td>
                  <td className="px-3 py-2 text-right text-sm font-semibold text-slate-900">
                    {formatMoney(group.cashIn - group.cashOut)}
                  </td>
                </tr>
                {isOpen &&
                  group.rows.map((row, index) => (
                    <tr key={`${group.key}-${index}`} className="bg-gray-50/60">
                      <td className="px-3 py-1.5 pl-9 text-xs text-slate-600">{row.date}</td>
                      <td colSpan={2} className="px-3 py-1.5 text-xs text-slate-600">
                        {row.voucher} · {row.contact} · {row.mode}
                      </td>
                      <td colSpan={2} className="px-3 py-1.5 text-right text-xs text-slate-600">
                        {row.amount}{" "}
                        <span className="ml-1 rounded border border-gray-300 px-1 py-0.5 text-[10px] font-semibold text-slate-500">
                          {row.flow}
                        </span>
                      </td>
                    </tr>
                  ))}
              </Fragment>
            );
          })}
          {groups.length === 0 && (
            <tr>
              <td colSpan={5} className="px-3 py-8 text-center text-sm text-gray-400">
                No transactions match the selected filters.
              </td>
            </tr>
          )}
        </tbody>
        {groups.length > 0 && (
          <tfoot>
            <tr className="border-t border-gray-200 bg-gray-50 font-semibold">
              <td className="px-3 py-2 text-sm text-slate-900">Total</td>
              <td className="px-3 py-2 text-right text-sm text-slate-700">
                {groups.reduce((sum, g) => sum + g.rows.length, 0)}
              </td>
              <td className="px-3 py-2 text-right text-sm text-emerald-700">{formatMoney(totalIn)}</td>
              <td className="px-3 py-2 text-right text-sm text-rose-600">{formatMoney(totalOut)}</td>
              <td className="px-3 py-2 text-right text-sm text-slate-900">{formatMoney(totalIn - totalOut)}</td>
            </tr>
          </tfoot>
        )}
      </table>
    </div>
  );
}

export default function ReportsPage() {
  const [tab, setTab] = useState<(typeof REPORT_TABS)[number]["key"]>("all");
  const [showPreview, setShowPreview] = useState(false);
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);

  const updateFilter = <K extends keyof Filters>(key: K, value: Filters[K]) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const handleReset = () => {
    setShowPreview(false);
    setFilters(DEFAULT_FILTERS);
  };

  const fromTime = parseDMY(filters.fromDate);
  const toTime = parseDMY(filters.toDate);

  const filteredRows = TRANSACTION_ROWS.filter((row) => {
    if (filters.transactionType && row.flow !== filters.transactionType) return false;
    if (filters.contact && row.contact !== filters.contact) return false;
    if (filters.paymentMode && row.mode !== filters.paymentMode) return false;
    if (filters.category && row.category !== filters.category) return false;
    if (filters.reference && !row.voucher.toLowerCase().includes(filters.reference.toLowerCase())) return false;
    const rowTime = parseDMY(row.date);
    if (fromTime !== null && rowTime !== null && rowTime < fromTime) return false;
    if (toTime !== null && rowTime !== null && rowTime > toTime) return false;
    return true;
  });

  const csvColumns = [
    { key: "date", label: "Date" },
    { key: "voucher", label: "Voucher no." },
    { key: "amount", label: "Amount" },
    { key: "cashBook", label: "Cash book" },
    { key: "contact", label: "Contact" },
    { key: "category", label: "Category" },
    { key: "mode", label: "Payment mode" },
    { key: "enteredBy", label: "Entered by" },
  ];
  const csvRows = filteredRows.map((row) => ({
    date: row.date,
    voucher: row.voucher,
    amount: `${row.amount} (${row.flow})`,
    cashBook: BOOK_NAME,
    contact: row.contact,
    category: row.category,
    mode: row.mode,
    enteredBy: BOOK_NAME,
  }));

  const activeTabLabel = REPORT_TABS.find((t) => t.key === tab)?.label ?? "";
  const reportTitle = tab === "all" ? `${BOOK_NAME} : Transaction list` : `${BOOK_NAME} : Transaction list — ${activeTabLabel}`;
  const reportDateRange = `${filters.fromDate || "Any date"} to ${filters.toDate || "Any date"}`;

  return (
    <div className="flex-1 px-8 py-6">
      <h1 className="text-2xl font-bold text-brand-700">Transaction reports</h1>

      <div className="mt-3">
        <SubTabs tabs={REPORT_TABS} active={tab} onChange={(key) => setTab(key as typeof tab)} />
      </div>

      <>
          <div className="mt-5 grid grid-cols-3 gap-x-6 gap-y-4 lg:grid-cols-6">
            <label className="flex flex-col gap-1.5 text-sm text-slate-700">
              Branch books list
              <SelectField
                placeholder="Branch books list"
                value={filters.branch}
                onChange={(v) => updateFilter("branch", v)}
                options={[{ value: BOOK_NAME, label: BOOK_NAME }]}
              />
            </label>
            <label className="flex flex-col gap-1.5 text-sm text-slate-700">
              Transaction type
              <SelectField
                placeholder="Transaction type"
                value={filters.transactionType}
                onChange={(v) => updateFilter("transactionType", v)}
                options={TRANSACTION_TYPE_OPTIONS}
              />
            </label>
            <label className="flex flex-col gap-1.5 text-sm text-slate-700">
              Contact
              <SelectField
                placeholder="Contact"
                value={filters.contact}
                onChange={(v) => updateFilter("contact", v)}
                options={CONTACT_OPTIONS.map((c) => ({ value: c, label: c }))}
              />
            </label>
            <label className="flex flex-col gap-1.5 text-sm text-slate-700">
              Payment mode
              <SelectField
                placeholder="Payment mode"
                value={filters.paymentMode}
                onChange={(v) => updateFilter("paymentMode", v)}
                options={PAYMENT_MODE_OPTIONS.map((m) => ({ value: m, label: m }))}
              />
            </label>
            <label className="flex flex-col gap-1.5 text-sm text-slate-700">
              Projects
              <SelectField
                placeholder="Projects"
                value={filters.project}
                onChange={(v) => updateFilter("project", v)}
                options={PROJECT_OPTIONS.map((p) => ({ value: p, label: p }))}
              />
            </label>
            <label className="flex flex-col gap-1.5 text-sm text-slate-700">
              Category
              <SelectField
                placeholder="Category"
                value={filters.category}
                onChange={(v) => updateFilter("category", v)}
                options={CATEGORY_OPTIONS.map((c) => ({ value: c, label: c }))}
              />
            </label>

            <label className="flex flex-col gap-1.5 text-sm text-slate-700">
              Members
              <SelectField
                placeholder="Members"
                value={filters.member}
                onChange={(v) => updateFilter("member", v)}
                options={[{ value: BOOK_NAME, label: BOOK_NAME }]}
              />
            </label>
            <label className="flex flex-col gap-1.5 text-sm text-slate-700">
              From
              <DateField value={filters.fromDate} onChange={(v) => updateFilter("fromDate", v)} />
            </label>
            <label className="flex flex-col gap-1.5 text-sm text-slate-700">
              To
              <DateField value={filters.toDate} onChange={(v) => updateFilter("toDate", v)} />
            </label>
            <label className="flex flex-col gap-1.5 text-sm text-slate-700">
              Reference
              <input
                value={filters.reference}
                onChange={(e) => updateFilter("reference", e.target.value)}
                className="h-10 rounded-md border border-gray-300 bg-white px-3 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
                placeholder="Voucher no."
              />
            </label>
            <div className="flex items-end gap-2">
              <button
                type="button"
                onClick={handleReset}
                className="flex h-10 items-center gap-1.5 rounded-full border border-gray-300 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-gray-50"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Reset
              </button>
              <button
                type="button"
                onClick={() => setShowPreview(true)}
                className="flex h-10 items-center gap-1.5 rounded-md bg-brand-700 px-4 text-sm font-medium text-white hover:bg-brand-800"
              >
                <Eye className="h-4 w-4" />
                Preview report
              </button>
            </div>
          </div>

          {!showPreview && (
            <div className="mt-5 flex items-center gap-2 rounded-md bg-brand-100 px-4 py-3 text-sm text-brand-700">
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-500" />
              To preview report please click on the preview report button.
            </div>
          )}

          <div className="mt-5 flex items-center justify-between rounded-t-lg border border-b-0 border-gray-200 bg-white px-4 py-3">
            <p className="font-bold text-slate-900">{reportTitle}</p>
            {showPreview ? (
              <GeneratePdfMenu columns={csvColumns} rows={csvRows} fileName="transaction-report" />
            ) : (
              <button
                type="button"
                disabled
                className="rounded-md bg-slate-200 px-4 py-2 text-sm font-medium text-slate-400"
              >
                Generate PDF
              </button>
            )}
          </div>

          {showPreview && (
            <ReportCard title={reportTitle} dateRange={reportDateRange}>
              {tab === "all" ? (
                <div className="overflow-x-auto rounded-md border border-gray-200">
                  <table className="w-full min-w-[900px] border-collapse text-left">
                    <thead>
                      <tr className="bg-table-head">
                        {["Date", "Voucher no.", "Amount", "Cash book", "Contact", "Category", "Payment mode", "Entry by"].map(
                          (col) => (
                            <th key={col} className="px-3 py-2 text-xs font-semibold tracking-wide text-slate-700 uppercase">
                              {col}
                            </th>
                          ),
                        )}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {filteredRows.map((row, index) => (
                        <tr key={index}>
                          <td className="px-3 py-2 text-sm text-slate-700">{row.date}</td>
                          <td className="px-3 py-2 text-sm text-brand-700">{row.voucher}</td>
                          <td className="px-3 py-2 text-sm text-slate-700">
                            {row.amount}{" "}
                            <span className="ml-1 rounded border border-gray-300 px-1 py-0.5 text-[10px] font-semibold text-slate-500">
                              {row.flow}
                            </span>
                          </td>
                          <td className="px-3 py-2 text-sm text-slate-700">Md Tanzil Ul Raheem</td>
                          <td className="px-3 py-2 text-sm text-slate-700">{row.contact}</td>
                          <td className="px-3 py-2 text-sm text-slate-700">{row.category}</td>
                          <td className="px-3 py-2 text-sm text-slate-700">{row.mode}</td>
                          <td className="px-3 py-2 text-sm text-slate-700">Md Tanzil Ul Raheem</td>
                        </tr>
                      ))}
                      {filteredRows.length === 0 && (
                        <tr>
                          <td colSpan={8} className="px-3 py-8 text-center text-sm text-gray-400">
                            No transactions match the selected filters.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              ) : (
                <GroupedReportTable tab={tab} rows={filteredRows} />
              )}
            </ReportCard>
          )}
        </>
    </div>
  );
}
