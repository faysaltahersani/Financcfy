"use client";

import { Fragment, useState } from "react";
import { AlertCircle, Eye, RefreshCw, X } from "lucide-react";
import SubTabs from "@/components/ui/SubTabs";
import Pill, { type PillTone } from "@/components/ui/Pill";
import ReportCard from "@/components/reports/ReportCard";
import GeneratePdfMenu from "@/components/reports/GeneratePdfMenu";
import { formatMoney } from "@/lib/money";

const REPORT_TABS = [
  { key: "analysis", label: "Sales analysis" },
  { key: "invoice-summary", label: "Invoice summary" },
  { key: "payment-summary", label: "Payment summary" },
] as const;

type SalesRow = {
  type: "Invoice" | "Payment";
  no: string;
  date: string;
  dueDate?: string;
  status?: string;
  statusTone?: PillTone;
  amount?: string;
  payment?: string;
  balance?: string;
};

const SALES_GROUPS: { contact: string; rows: SalesRow[] }[] = [
  {
    contact: "JAHIRUL ISLAM",
    rows: [
      {
        type: "Invoice",
        no: "10",
        date: "28/04/2026",
        dueDate: "02/05/2026",
        status: "Paid",
        statusTone: "success",
        amount: "15,000",
        payment: "15,000",
        balance: "0",
      },
      { type: "Payment", no: "10", date: "02/05/2026", payment: "15,000" },
    ],
  },
  {
    contact: "istiyak hossain",
    rows: [
      {
        type: "Invoice",
        no: "9",
        date: "25/04/2026",
        dueDate: "09/05/2026",
        status: "Partial paid",
        statusTone: "warning",
        amount: "47,500",
        payment: "27,500",
        balance: "20,000",
      },
      { type: "Payment", no: "9", date: "25/04/2026", payment: "20,000" },
      { type: "Payment", no: "10", date: "04/05/2026", payment: "7,500" },
    ],
  },
  {
    contact: "rakib",
    rows: [
      {
        type: "Invoice",
        no: "8",
        date: "20/04/2026",
        dueDate: "21/04/2026",
        status: "Overdue partial",
        statusTone: "danger",
        amount: "1,500",
        payment: "150",
        balance: "1,350",
      },
      { type: "Payment", no: "8", date: "20/04/2026", payment: "150" },
    ],
  },
  {
    contact: "Tanjid",
    rows: [
      {
        type: "Invoice",
        no: "7",
        date: "23/02/2026",
        dueDate: "11/04/2026",
        status: "Overdue",
        statusTone: "danger",
        amount: "900",
        balance: "900",
      },
      {
        type: "Invoice",
        no: "6",
        date: "08/02/2026",
        dueDate: "14/03/2026",
        status: "Overdue partial",
        statusTone: "danger",
        amount: "10,000",
        payment: "4,600",
        balance: "5,400",
      },
      { type: "Payment", no: "6", date: "14/03/2026", payment: "4,600" },
    ],
  },
];

// This preview only ever represents one business/cash book, so "Branch books" has
// exactly one real, honest option instead of an invented list.
const BOOK_NAME = "Md Tanzil Ul Raheem";

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

function monthKey(value: string) {
  const [, month, year] = value.split("/");
  return `${year}-${month}`;
}

function monthLabel(key: string) {
  const [year, month] = key.split("-");
  return `${MONTH_NAMES[Number(month) - 1]} ${year}`;
}

function distinct(values: string[]) {
  return Array.from(new Set(values)).sort();
}

/** These amounts are plain "47,500"-style strings (no "BDT" prefix, unlike
 * every other report page), so they get their own tiny parser. */
function parseNum(value?: string): number {
  if (!value) return 0;
  const n = Number(value.replace(/[^0-9.-]/g, ""));
  return Number.isFinite(n) ? n : 0;
}

const CUSTOMER_OPTIONS = SALES_GROUPS.map((g) => g.contact);
const STATUS_OPTIONS = distinct(
  SALES_GROUPS.flatMap((g) => g.rows.map((r) => r.status)).filter((s): s is string => Boolean(s)),
);
const MONTH_OPTIONS = distinct(SALES_GROUPS.flatMap((g) => g.rows.map((r) => monthKey(r.date))));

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

function ChipField({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string | null;
  options: string[];
  onChange: (value: string | null) => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex flex-col gap-1.5 text-sm text-slate-700">
      {label}
      <div className="relative">
        <div className="flex h-10 items-center justify-between rounded-md border border-gray-300 bg-white px-3 text-sm text-slate-700">
          <button type="button" onClick={() => setOpen((v) => !v)} className="flex flex-1 items-center text-left">
            {value ? (
              <span className="inline-flex items-center gap-1 rounded bg-gray-100 px-2 py-0.5 text-xs">{value} (1)</span>
            ) : (
              <span className="text-gray-400">All {label.toLowerCase()}</span>
            )}
          </button>
          {value && (
            <button
              type="button"
              aria-label={`Clear ${label} filter`}
              onClick={() => onChange(null)}
              className="ml-2 shrink-0 text-gray-400 hover:text-gray-600"
            >
              <X className="h-3 w-3" />
            </button>
          )}
        </div>
        {open && (
          <>
            <button
              type="button"
              aria-label="Close menu"
              onClick={() => setOpen(false)}
              className="fixed inset-0 z-10 cursor-default"
            />
            <div className="absolute left-0 z-20 mt-1 w-full overflow-hidden rounded-md border border-gray-200 bg-white py-1 shadow-lg">
              {options.map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => {
                    onChange(option);
                    setOpen(false);
                  }}
                  className="block w-full px-3 py-2 text-left text-sm text-slate-700 hover:bg-gray-50"
                >
                  {option}
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

type Filters = { branch: string; customer: string | null; status: string | null; month: string };
const DEFAULT_FILTERS: Filters = { branch: "", customer: null, status: null, month: "" };

export default function SalesReportsPage() {
  const [tab, setTab] = useState<(typeof REPORT_TABS)[number]["key"]>("analysis");
  const [showPreview, setShowPreview] = useState(false);
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);

  const updateFilter = <K extends keyof Filters>(key: K, value: Filters[K]) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const handleReset = () => {
    setShowPreview(false);
    setFilters(DEFAULT_FILTERS);
  };

  const filteredGroups = SALES_GROUPS.filter((g) => !filters.customer || g.contact === filters.customer)
    .map((g) => ({
      contact: g.contact,
      rows: g.rows.filter((r) => {
        if (filters.status && r.status !== filters.status) return false;
        if (filters.month && monthKey(r.date) !== filters.month) return false;
        return true;
      }),
    }))
    .filter((g) => g.rows.length > 0);

  // Invoice summary respects Status (a real invoice concept); Payment summary
  // doesn't -- a payment transaction has no status of its own, so filtering by
  // one would just hide every payment regardless of which invoice it settled.
  const invoiceSummaryRows = SALES_GROUPS.filter((g) => !filters.customer || g.contact === filters.customer)
    .map((g) => {
      const invoices = g.rows
        .filter((r) => r.type === "Invoice")
        .filter((r) => !filters.status || r.status === filters.status)
        .filter((r) => !filters.month || monthKey(r.date) === filters.month);
      return {
        contact: g.contact,
        count: invoices.length,
        totalAmount: invoices.reduce((sum, r) => sum + parseNum(r.amount), 0),
        totalBalance: invoices.reduce((sum, r) => sum + parseNum(r.balance), 0),
      };
    })
    .filter((r) => r.count > 0);

  const paymentSummaryRows = SALES_GROUPS.filter((g) => !filters.customer || g.contact === filters.customer)
    .map((g) => {
      const payments = g.rows
        .filter((r) => r.type === "Payment")
        .filter((r) => !filters.month || monthKey(r.date) === filters.month);
      return {
        contact: g.contact,
        count: payments.length,
        totalReceived: payments.reduce((sum, r) => sum + parseNum(r.payment), 0),
      };
    })
    .filter((r) => r.count > 0);

  const activeTabLabel = REPORT_TABS.find((t) => t.key === tab)?.label ?? "";
  const reportDateRange = filters.month ? monthLabel(filters.month) : "All time";
  const reportTitle = `${BOOK_NAME} : ${activeTabLabel}`;

  const csvColumns =
    tab === "analysis"
      ? [
          { key: "contact", label: "Contact" },
          { key: "type", label: "Txn type" },
          { key: "no", label: "Txn number" },
          { key: "date", label: "Date" },
          { key: "dueDate", label: "Due date" },
          { key: "status", label: "Status" },
          { key: "amount", label: "Amount (BDT)" },
          { key: "payment", label: "Payment (BDT)" },
          { key: "balance", label: "Balance (BDT)" },
        ]
      : tab === "invoice-summary"
        ? [
            { key: "contact", label: "Contact" },
            { key: "count", label: "Invoices" },
            { key: "totalAmount", label: "Total amount" },
            { key: "totalBalance", label: "Total balance" },
          ]
        : [
            { key: "contact", label: "Contact" },
            { key: "count", label: "Payments" },
            { key: "totalReceived", label: "Total received" },
          ];

  const csvRows =
    tab === "analysis"
      ? filteredGroups.flatMap((g) =>
          g.rows.map((r) => ({
            contact: g.contact,
            type: r.type,
            no: r.no,
            date: r.date,
            dueDate: r.dueDate ?? "",
            status: r.status ?? "",
            amount: r.amount ?? "",
            payment: r.payment ?? "",
            balance: r.balance ?? "",
          })),
        )
      : tab === "invoice-summary"
        ? invoiceSummaryRows.map((r) => ({
            contact: r.contact,
            count: r.count,
            totalAmount: formatMoney(r.totalAmount),
            totalBalance: formatMoney(r.totalBalance),
          }))
        : paymentSummaryRows.map((r) => ({
            contact: r.contact,
            count: r.count,
            totalReceived: formatMoney(r.totalReceived),
          }));

  return (
    <div className="flex-1 px-8 py-6">
      <h1 className="text-2xl font-bold text-brand-700">Sales report</h1>

      <div className="mt-3">
        <SubTabs tabs={REPORT_TABS} active={tab} onChange={(key) => setTab(key as typeof tab)} />
      </div>

      <>
          <div className="mt-5 grid grid-cols-2 gap-x-6 gap-y-4 lg:grid-cols-5">
            <label className="flex flex-col gap-1.5 text-sm text-slate-700">
              Branch books
              <SelectField
                placeholder="Branch books"
                value={filters.branch}
                onChange={(v) => updateFilter("branch", v)}
                options={[BOOK_NAME]}
              />
            </label>
            <ChipField
              label="Customer"
              value={filters.customer}
              options={CUSTOMER_OPTIONS}
              onChange={(v) => updateFilter("customer", v)}
            />
            {tab !== "payment-summary" && (
              <ChipField
                label="Status"
                value={filters.status}
                options={STATUS_OPTIONS}
                onChange={(v) => updateFilter("status", v)}
              />
            )}
            <label className="flex flex-col gap-1.5 text-sm text-slate-700">
              Date
              <select
                value={filters.month}
                onChange={(e) => updateFilter("month", e.target.value)}
                className="h-10 rounded-md border border-gray-300 bg-white px-3 text-left text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
              >
                <option value="">All time</option>
                {MONTH_OPTIONS.map((key) => (
                  <option key={key} value={key}>
                    {monthLabel(key)}
                  </option>
                ))}
              </select>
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

          <div className="mt-5 flex items-center justify-between rounded-t-lg border border-b-0 border-gray-200 bg-white px-4 py-3">
            <p className="font-bold text-slate-900">Sales: {activeTabLabel} report</p>
            {showPreview ? (
              <GeneratePdfMenu columns={csvColumns} rows={csvRows} fileName={`sales-${tab}-report`} />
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

          {!showPreview && (
            <div className="flex items-center gap-2 rounded-b-md bg-brand-100 px-4 py-3 text-sm text-brand-700">
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-500" />
              To preview report please click on the preview report button.
            </div>
          )}

          {showPreview && (
            <ReportCard title={reportTitle} dateRange={reportDateRange}>
              {tab === "analysis" && (
                <div className="overflow-x-auto rounded-md border border-gray-200">
                  <table className="w-full min-w-[760px] border-collapse text-left">
                    <thead>
                      <tr className="bg-table-head">
                        {["Txn type", "Txn number", "Date", "Due date", "Status", "Amount (BDT)", "Payment (BDT)", "Balance (BDT)"].map(
                          (col, i) => (
                            <th
                              key={col}
                              className={`px-3 py-2 text-xs font-semibold tracking-wide text-slate-700 uppercase ${
                                i >= 5 ? "text-right" : ""
                              }`}
                            >
                              {col}
                            </th>
                          ),
                        )}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {filteredGroups.map((group) => (
                        <Fragment key={group.contact}>
                          <tr className="bg-gray-50">
                            <td colSpan={8} className="px-3 py-2 text-sm font-semibold text-slate-800">
                              {group.contact}
                            </td>
                          </tr>
                          {group.rows.map((row, index) => (
                            <tr key={index}>
                              <td className="px-3 py-2 pl-6 text-sm text-brand-700">{row.type}</td>
                              <td className="px-3 py-2 text-sm text-slate-700">{row.no}</td>
                              <td className="px-3 py-2 text-sm text-slate-700">{row.date}</td>
                              <td className="px-3 py-2 text-sm text-slate-700">{row.dueDate ?? ""}</td>
                              <td className="px-3 py-2 text-sm">
                                {row.status && <Pill tone={row.statusTone ?? "neutral"}>{row.status}</Pill>}
                              </td>
                              <td className="px-3 py-2 text-right text-sm text-slate-700">{row.amount ?? ""}</td>
                              <td className="px-3 py-2 text-right text-sm text-slate-700">{row.payment ?? ""}</td>
                              <td className="px-3 py-2 text-right text-sm text-slate-700">{row.balance ?? ""}</td>
                            </tr>
                          ))}
                        </Fragment>
                      ))}
                      {filteredGroups.length === 0 && (
                        <tr>
                          <td colSpan={8} className="px-3 py-8 text-center text-sm text-gray-400">
                            No sales match the selected filters.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              )}

              {tab === "invoice-summary" && (
                <div className="overflow-hidden rounded-md border border-gray-200">
                  <table className="w-full border-collapse text-left">
                    <thead>
                      <tr className="bg-table-head">
                        {["Customer", "Invoices", "Total amount", "Total balance"].map((col, i) => (
                          <th
                            key={col}
                            className={`px-3 py-2 text-xs font-semibold tracking-wide text-slate-700 uppercase ${i >= 1 ? "text-right" : ""}`}
                          >
                            {col}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {invoiceSummaryRows.map((r) => (
                        <tr key={r.contact}>
                          <td className="px-3 py-2 text-sm text-slate-700">{r.contact}</td>
                          <td className="px-3 py-2 text-right text-sm text-slate-700">{r.count}</td>
                          <td className="px-3 py-2 text-right text-sm font-semibold text-slate-900">
                            {formatMoney(r.totalAmount)}
                          </td>
                          <td className="px-3 py-2 text-right text-sm text-rose-600">{formatMoney(r.totalBalance)}</td>
                        </tr>
                      ))}
                      {invoiceSummaryRows.length === 0 && (
                        <tr>
                          <td colSpan={4} className="px-3 py-8 text-center text-sm text-gray-400">
                            No invoices match the selected filters.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              )}

              {tab === "payment-summary" && (
                <div className="overflow-hidden rounded-md border border-gray-200">
                  <table className="w-full border-collapse text-left">
                    <thead>
                      <tr className="bg-table-head">
                        {["Customer", "Payments", "Total received"].map((col, i) => (
                          <th
                            key={col}
                            className={`px-3 py-2 text-xs font-semibold tracking-wide text-slate-700 uppercase ${i >= 1 ? "text-right" : ""}`}
                          >
                            {col}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {paymentSummaryRows.map((r) => (
                        <tr key={r.contact}>
                          <td className="px-3 py-2 text-sm text-slate-700">{r.contact}</td>
                          <td className="px-3 py-2 text-right text-sm text-slate-700">{r.count}</td>
                          <td className="px-3 py-2 text-right text-sm font-semibold text-emerald-700">
                            {formatMoney(r.totalReceived)}
                          </td>
                        </tr>
                      ))}
                      {paymentSummaryRows.length === 0 && (
                        <tr>
                          <td colSpan={3} className="px-3 py-8 text-center text-sm text-gray-400">
                            No payments match the selected filters.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </ReportCard>
          )}
        </>
    </div>
  );
}
