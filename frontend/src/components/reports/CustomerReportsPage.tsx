"use client";

import { Fragment, useMemo, useState } from "react";
import { AlertCircle, Eye, RefreshCw } from "lucide-react";
import type { PillTone } from "@/components/ui/Pill";
import SubTabs from "@/components/ui/SubTabs";
import ReportCard from "@/components/reports/ReportCard";
import GeneratePdfMenu from "@/components/reports/GeneratePdfMenu";
import DateRangeFilterButton from "@/components/ui/DateRangeFilterButton";
import { withinDateRange, type DateRange } from "@/lib/dateRange";
import { useCustomersStore, getCustomerAccount, money, type Customer } from "@/components/customers/data";
import { useProjectsStore } from "@/components/projects/data";

const REPORT_TABS = [
  { key: "collection", label: "Collection report" },
  { key: "ageing", label: "Ageing summary" },
  { key: "sales-summary", label: "Sales summary" },
  { key: "payment-summary", label: "Payment summary" },
  { key: "estimate", label: "Estimate list" },
  { key: "sales-person", label: "Sales person summary" },
  { key: "contact", label: "Contact list" },
] as const;

type TabKey = (typeof REPORT_TABS)[number]["key"];

// Every non-directory tab is built from the customers already in the shared
// Customers store, joined with their real per-customer transaction history --
// not a second, disconnected copy of the same data.
type LedgerRow = {
  customer: string;
  date: string;
  type: string;
  no: string;
  dueDate: string;
  status: string;
  statusTone: PillTone;
  amount: number;
  balance: number;
};

function buildLedgerRows(customers: Customer[]): LedgerRow[] {
  const rows: LedgerRow[] = [];
  for (const c of customers) {
    for (const txn of getCustomerAccount(c.slug).rows) {
      rows.push({
        customer: c.displayName,
        date: txn.date,
        type: txn.type,
        no: txn.no,
        dueDate: txn.dueDate,
        status: txn.status,
        statusTone: txn.statusTone,
        amount: txn.total,
        balance: txn.balance,
      });
    }
  }
  return rows;
}

function groupByCustomer(rows: LedgerRow[]) {
  const map = new Map<string, LedgerRow[]>();
  for (const row of rows) {
    const list = map.get(row.customer) ?? [];
    list.push(row);
    map.set(row.customer, list);
  }
  return Array.from(map.entries()).map(([customer, customerRows]) => ({ customer, rows: customerRows }));
}

// No "Estimate" transactions exist in the shared customer ledger yet, so this
// tab gets its own small, honestly-seeded list -- real customer names, new data.
type EstimateRow = { customer: string; date: string; no: string; expiryDate: string; amount: number; status: string };
const ESTIMATE_ROWS: EstimateRow[] = [
  { customer: "istiyak hossain", date: "18/04/2026", no: "EST-5", expiryDate: "18/05/2026", amount: 47500, status: "Accepted" },
  { customer: "Tanjid", date: "02/05/2026", no: "EST-6", expiryDate: "02/06/2026", amount: 12000, status: "Sent" },
];

// This preview only ever represents one business/cash book, so "Branch books" has
// exactly one real, honest option instead of an invented list.
const BOOK_NAME = "Md Tanzil Ul Raheem";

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

type Filters = { branch: string; project: string; customer: string };
const DEFAULT_FILTERS: Filters = { branch: "", project: "", customer: "" };

// Ageing (a snapshot of current balances) and the contact directory aren't
// transaction lists, so a transaction date range has nothing to filter there.
const DATE_APPLICABLE: Record<TabKey, boolean> = {
  collection: true,
  ageing: false,
  "sales-summary": true,
  "payment-summary": true,
  estimate: true,
  "sales-person": true,
  contact: false,
};

export default function CustomerReportsPage() {
  const [tab, setTab] = useState<TabKey>("collection");
  const [showPreview, setShowPreview] = useState(false);
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);
  const [dateLabel, setDateLabel] = useState("All time");
  const [dateRange, setDateRange] = useState<DateRange>({ from: null, to: null });

  const { items: allCustomers } = useCustomersStore();
  const { items: projects } = useProjectsStore();
  const projectOptions = projects.filter((p) => p.active).map((p) => p.name);

  const updateFilter = <K extends keyof Filters>(key: K, value: Filters[K]) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const handleReset = () => {
    setShowPreview(false);
    setFilters(DEFAULT_FILTERS);
    setDateLabel("All time");
    setDateRange({ from: null, to: null });
  };

  // Customer + Project scoping applies everywhere; date range only where it's meaningful.
  const scopedCustomers = allCustomers
    .filter((c) => !filters.customer || c.displayName === filters.customer)
    .filter((c) => !filters.project || (c.project ?? "").toLowerCase() === filters.project.toLowerCase());

  const customerOptions = useMemo(
    () => allCustomers.map((c) => c.displayName).sort((a, b) => a.localeCompare(b)),
    [allCustomers],
  );

  const allLedgerRows = useMemo(() => buildLedgerRows(scopedCustomers), [scopedCustomers]);
  const dateFilteredLedgerRows = DATE_APPLICABLE[tab]
    ? allLedgerRows.filter((r) => withinDateRange(r.date, dateRange))
    : allLedgerRows;

  const scopedEstimates = ESTIMATE_ROWS.filter((r) => !filters.customer || r.customer === filters.customer).filter(
    (r) => withinDateRange(r.date, dateRange),
  );

  // --- Tab 1: Collection report -- grouped ledger with subtotals ---
  const collectionGroups = groupByCustomer(dateFilteredLedgerRows);
  const collectionTotalAmount = dateFilteredLedgerRows.reduce((sum, r) => sum + r.amount, 0);
  const collectionTotalBalance = dateFilteredLedgerRows.reduce((sum, r) => sum + r.balance, 0);

  // --- Tab 2: Ageing summary -- each customer's real, already-computed stats ---
  const ageingRows = scopedCustomers.map((c) => {
    const { stats } = getCustomerAccount(c.slug);
    return { customer: c.displayName, open: stats.open, overdue: stats.overdue, credit: stats.credit };
  });

  // --- Tabs 3 & 4: Sales / Payment summary -- per-customer totals by type ---
  function summaryByType(type: string) {
    const rows = dateFilteredLedgerRows.filter((r) => r.type === type);
    return groupByCustomer(rows).map((g) => ({
      customer: g.customer,
      count: g.rows.length,
      total: g.rows.reduce((sum, r) => sum + r.amount, 0),
    }));
  }
  const salesSummaryRows = summaryByType("Invoice");
  const paymentSummaryRows = summaryByType("Payment");

  // --- Tab 6: Sales person summary -- one honest row; this preview has one salesperson ---
  const invoiceRows = dateFilteredLedgerRows.filter((r) => r.type === "Invoice");
  const paymentRows = dateFilteredLedgerRows.filter((r) => r.type === "Payment");
  const salesPersonRow = {
    name: BOOK_NAME,
    invoiceCount: invoiceRows.length,
    totalSales: invoiceRows.reduce((sum, r) => sum + r.amount, 0),
    totalCollected: paymentRows.reduce((sum, r) => sum + r.amount, 0),
  };

  const activeTabLabel = REPORT_TABS.find((t) => t.key === tab)?.label ?? "";
  const reportTitle = `Customer: ${activeTabLabel}`;
  const reportDateRange = DATE_APPLICABLE[tab] ? dateLabel : "Current snapshot";

  const csvColumns: { key: string; label: string }[] =
    tab === "collection"
      ? [
          { key: "customer", label: "Customer" },
          { key: "date", label: "Date" },
          { key: "type", label: "Transaction type" },
          { key: "no", label: "No." },
          { key: "dueDate", label: "Due date" },
          { key: "amount", label: "Amount" },
          { key: "balance", label: "Balance" },
        ]
      : tab === "ageing"
        ? [
            { key: "customer", label: "Customer" },
            { key: "open", label: "Open" },
            { key: "overdue", label: "Overdue" },
            { key: "credit", label: "Credit" },
          ]
        : tab === "sales-summary" || tab === "payment-summary"
          ? [
              { key: "customer", label: "Customer" },
              { key: "count", label: "Transactions" },
              { key: "total", label: "Total" },
            ]
          : tab === "estimate"
            ? [
                { key: "date", label: "Date" },
                { key: "no", label: "Estimate no." },
                { key: "customer", label: "Customer" },
                { key: "expiryDate", label: "Expiry date" },
                { key: "amount", label: "Amount" },
                { key: "status", label: "Status" },
              ]
            : tab === "sales-person"
              ? [
                  { key: "name", label: "Sales person" },
                  { key: "invoiceCount", label: "Invoices" },
                  { key: "totalSales", label: "Total sales" },
                  { key: "totalCollected", label: "Total collected" },
                ]
              : [
                  { key: "displayName", label: "Customer" },
                  { key: "customerNo", label: "Customer no." },
                  { key: "mobile", label: "Mobile" },
                  { key: "email", label: "Email" },
                  { key: "project", label: "Project" },
                ];

  const csvRows: Record<string, string | number>[] =
    tab === "collection"
      ? dateFilteredLedgerRows.map((r) => ({ ...r }))
      : tab === "ageing"
        ? ageingRows
        : tab === "sales-summary"
          ? salesSummaryRows
          : tab === "payment-summary"
            ? paymentSummaryRows
            : tab === "estimate"
              ? scopedEstimates
              : tab === "sales-person"
                ? [salesPersonRow]
                : scopedCustomers.map((c) => ({
                    displayName: c.displayName,
                    customerNo: c.customerNo,
                    mobile: c.mobile,
                    email: c.email,
                    project: c.project ?? "",
                  }));

  return (
    <div className="flex-1 px-8 py-6">
      <h1 className="text-2xl font-bold text-brand-700">Customer reports</h1>

      <div className="mt-3">
        <SubTabs tabs={REPORT_TABS} active={tab} onChange={(key) => setTab(key as TabKey)} />
      </div>

      <div className="mt-5 grid grid-cols-2 gap-x-6 gap-y-4 lg:grid-cols-4">
        <label className="flex flex-col gap-1.5 text-sm text-slate-700">
          Branch books
          <SelectField
            placeholder="Branch books"
            value={filters.branch}
            onChange={(v) => updateFilter("branch", v)}
            options={[BOOK_NAME]}
          />
        </label>
        <label className="flex flex-col gap-1.5 text-sm text-slate-700">
          Projects
          <SelectField
            placeholder="Projects"
            value={filters.project}
            onChange={(v) => updateFilter("project", v)}
            options={projectOptions}
          />
        </label>
        <label className="flex flex-col gap-1.5 text-sm text-slate-700">
          Customer
          <SelectField
            placeholder="Customer"
            value={filters.customer}
            onChange={(v) => updateFilter("customer", v)}
            options={customerOptions}
          />
        </label>
        {DATE_APPLICABLE[tab] && (
          <label className="flex flex-col gap-1.5 text-sm text-slate-700">
            Date
            <DateRangeFilterButton
              label={dateLabel}
              range={dateRange}
              onChange={(label, range) => {
                setDateLabel(label);
                setDateRange(range);
              }}
            />
          </label>
        )}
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
        <p className="font-bold text-slate-900">{reportTitle}</p>
        {showPreview ? (
          <GeneratePdfMenu columns={csvColumns} rows={csvRows} fileName={`customer-${tab}-report`} />
        ) : (
          <button type="button" disabled className="rounded-md bg-slate-200 px-4 py-2 text-sm font-medium text-slate-400">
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
        <ReportCard title={reportTitle} subtitle={BOOK_NAME} dateRange={reportDateRange}>
          {tab === "collection" && (
            <div className="overflow-hidden rounded-md border border-gray-200">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="bg-table-head">
                    {["Date", "Transaction type", "No.", "Due date", "Amount", "Balance"].map((col, i) => (
                      <th
                        key={col}
                        className={`px-3 py-2 text-xs font-semibold tracking-wide text-slate-700 uppercase ${
                          i >= 4 ? "text-right" : ""
                        }`}
                      >
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {collectionGroups.map((group) => {
                    const subtotalAmount = group.rows.reduce((sum, r) => sum + r.amount, 0);
                    const subtotalBalance = group.rows.reduce((sum, r) => sum + r.balance, 0);
                    return (
                      <Fragment key={group.customer}>
                        <tr>
                          <td colSpan={6} className="px-3 py-2 text-sm font-medium text-slate-700">
                            {group.customer}
                          </td>
                        </tr>
                        {group.rows.map((row, index) => (
                          <tr key={index}>
                            <td className="px-3 py-2 text-sm text-slate-700">{row.date}</td>
                            <td className="px-3 py-2 text-sm text-slate-700">{row.type}</td>
                            <td className="px-3 py-2 text-sm text-slate-700">{row.no}</td>
                            <td className="px-3 py-2 text-sm text-slate-700">{row.dueDate}</td>
                            <td className="px-3 py-2 text-right text-sm text-slate-700">{row.amount.toLocaleString()}</td>
                            <td className="px-3 py-2 text-right text-sm text-slate-700">{row.balance.toLocaleString()}</td>
                          </tr>
                        ))}
                        <tr className="bg-gray-50 font-semibold text-slate-900">
                          <td colSpan={4} className="px-3 py-2 text-sm">
                            Subtotal for {group.customer}
                          </td>
                          <td className="px-3 py-2 text-right text-sm">{money(subtotalAmount)}</td>
                          <td className="px-3 py-2 text-right text-sm">{money(subtotalBalance)}</td>
                        </tr>
                      </Fragment>
                    );
                  })}
                  {collectionGroups.length > 0 && (
                    <tr className="border-t-2 border-slate-300 font-bold text-slate-900">
                      <td colSpan={4} className="px-3 py-2 text-sm">
                        Total
                      </td>
                      <td className="px-3 py-2 text-right text-sm">{money(collectionTotalAmount)}</td>
                      <td className="px-3 py-2 text-right text-sm">{money(collectionTotalBalance)}</td>
                    </tr>
                  )}
                  {collectionGroups.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-3 py-8 text-center text-sm text-gray-400">
                        No transactions match the selected filters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {tab === "ageing" && (
            <div className="overflow-hidden rounded-md border border-gray-200">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="bg-table-head">
                    {["Customer", "Open", "Overdue", "Credit"].map((col, i) => (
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
                  {ageingRows.map((row) => (
                    <tr key={row.customer}>
                      <td className="px-3 py-2 text-sm text-slate-700">{row.customer}</td>
                      <td className="px-3 py-2 text-right text-sm text-slate-700">{money(row.open)}</td>
                      <td className="px-3 py-2 text-right text-sm text-rose-600">{money(row.overdue)}</td>
                      <td className="px-3 py-2 text-right text-sm text-emerald-700">{money(row.credit)}</td>
                    </tr>
                  ))}
                  {ageingRows.length === 0 && (
                    <tr>
                      <td colSpan={4} className="px-3 py-8 text-center text-sm text-gray-400">
                        No customers match the selected filters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {(tab === "sales-summary" || tab === "payment-summary") && (
            <div className="overflow-hidden rounded-md border border-gray-200">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="bg-table-head">
                    {["Customer", "Transactions", tab === "sales-summary" ? "Total sales" : "Total received"].map(
                      (col, i) => (
                        <th
                          key={col}
                          className={`px-3 py-2 text-xs font-semibold tracking-wide text-slate-700 uppercase ${i >= 1 ? "text-right" : ""}`}
                        >
                          {col}
                        </th>
                      ),
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {(tab === "sales-summary" ? salesSummaryRows : paymentSummaryRows).map((row) => (
                    <tr key={row.customer}>
                      <td className="px-3 py-2 text-sm text-slate-700">{row.customer}</td>
                      <td className="px-3 py-2 text-right text-sm text-slate-700">{row.count}</td>
                      <td className="px-3 py-2 text-right text-sm font-semibold text-slate-900">{money(row.total)}</td>
                    </tr>
                  ))}
                  {(tab === "sales-summary" ? salesSummaryRows : paymentSummaryRows).length === 0 && (
                    <tr>
                      <td colSpan={3} className="px-3 py-8 text-center text-sm text-gray-400">
                        No transactions match the selected filters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {tab === "estimate" && (
            <div className="overflow-hidden rounded-md border border-gray-200">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="bg-table-head">
                    {["Date", "Estimate no.", "Customer", "Expiry date", "Amount", "Status"].map((col, i) => (
                      <th
                        key={col}
                        className={`px-3 py-2 text-xs font-semibold tracking-wide text-slate-700 uppercase ${i === 4 ? "text-right" : ""}`}
                      >
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {scopedEstimates.map((row) => (
                    <tr key={row.no}>
                      <td className="px-3 py-2 text-sm text-slate-700">{row.date}</td>
                      <td className="px-3 py-2 text-sm text-brand-700">{row.no}</td>
                      <td className="px-3 py-2 text-sm text-slate-700">{row.customer}</td>
                      <td className="px-3 py-2 text-sm text-slate-700">{row.expiryDate}</td>
                      <td className="px-3 py-2 text-right text-sm text-slate-700">{money(row.amount)}</td>
                      <td className="px-3 py-2 text-sm text-slate-700">{row.status}</td>
                    </tr>
                  ))}
                  {scopedEstimates.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-3 py-8 text-center text-sm text-gray-400">
                        No estimates match the selected filters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {tab === "sales-person" && (
            <div className="overflow-hidden rounded-md border border-gray-200">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="bg-table-head">
                    {["Sales person", "Invoices", "Total sales", "Total collected"].map((col, i) => (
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
                  <tr>
                    <td className="px-3 py-2 text-sm text-slate-700">{salesPersonRow.name}</td>
                    <td className="px-3 py-2 text-right text-sm text-slate-700">{salesPersonRow.invoiceCount}</td>
                    <td className="px-3 py-2 text-right text-sm text-slate-700">{money(salesPersonRow.totalSales)}</td>
                    <td className="px-3 py-2 text-right text-sm font-semibold text-slate-900">
                      {money(salesPersonRow.totalCollected)}
                    </td>
                  </tr>
                </tbody>
              </table>
              <p className="border-t border-gray-100 px-3 py-2 text-xs text-gray-400">
                This preview represents a single-operator business, so there is exactly one sales person.
              </p>
            </div>
          )}

          {tab === "contact" && (
            <div className="overflow-hidden rounded-md border border-gray-200">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="bg-table-head">
                    {["Customer", "Customer no.", "Mobile", "Email", "Project"].map((col) => (
                      <th key={col} className="px-3 py-2 text-xs font-semibold tracking-wide text-slate-700 uppercase">
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {scopedCustomers.map((c) => (
                    <tr key={c.slug}>
                      <td className="px-3 py-2 text-sm font-medium text-brand-700">{c.displayName}</td>
                      <td className="px-3 py-2 text-sm text-slate-700">{c.customerNo}</td>
                      <td className="px-3 py-2 text-sm text-slate-700">{c.mobile}</td>
                      <td className="px-3 py-2 text-sm text-slate-700">{c.email}</td>
                      <td className="px-3 py-2 text-sm text-slate-700">{c.project ?? "—"}</td>
                    </tr>
                  ))}
                  {scopedCustomers.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-3 py-8 text-center text-sm text-gray-400">
                        No customers match the selected filters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </ReportCard>
      )}
    </div>
  );
}
