"use client";

import { Fragment, useMemo, useState } from "react";
import { AlertCircle, Eye, RefreshCw } from "lucide-react";
import SubTabs from "@/components/ui/SubTabs";
import ReportCard from "@/components/reports/ReportCard";
import GeneratePdfMenu from "@/components/reports/GeneratePdfMenu";
import DateRangeFilterButton from "@/components/ui/DateRangeFilterButton";
import { withinDateRange, type DateRange } from "@/lib/dateRange";
import { parseMoney, formatMoney } from "@/lib/money";
import { useSuppliersStore, getSupplierTransactions, type Supplier } from "@/components/suppliers/data";
import { useProjectsStore } from "@/components/projects/data";

const REPORT_TABS = [
  { key: "balance", label: "Balance detail" },
  { key: "ageing", label: "Ageing summary" },
  { key: "unpaid", label: "Unpaid bills" },
  { key: "bill-payment", label: "Bill payment list" },
] as const;

type TabKey = (typeof REPORT_TABS)[number]["key"];

// Every tab is built from the suppliers already in the shared Suppliers store,
// joined with their real per-supplier transaction history -- not a second,
// disconnected copy of the same data.
type LedgerRow = {
  supplier: string;
  date: string;
  type: string;
  no: string;
  dueDate: string;
  status: string;
  balance: string;
  amount: string;
};

function buildLedgerRows(suppliers: Supplier[]): LedgerRow[] {
  const rows: LedgerRow[] = [];
  for (const s of suppliers) {
    for (const txn of getSupplierTransactions(s.slug)) {
      rows.push({
        supplier: s.fullName ?? s.displayName,
        date: txn.date,
        type: txn.type,
        no: txn.no,
        dueDate: txn.dueDate,
        status: txn.status,
        balance: txn.balance,
        amount: txn.amount,
      });
    }
  }
  return rows;
}

function groupBySupplier(rows: LedgerRow[]) {
  const map = new Map<string, LedgerRow[]>();
  for (const row of rows) {
    const list = map.get(row.supplier) ?? [];
    list.push(row);
    map.set(row.supplier, list);
  }
  return Array.from(map.entries()).map(([supplier, supplierRows]) => ({ supplier, rows: supplierRows }));
}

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

type Filters = { branch: string; supplier: string; project: string };
const DEFAULT_FILTERS: Filters = { branch: "", supplier: "", project: "" };

// Ageing is a snapshot of current balances, not a transaction list, so a
// transaction date range has nothing to filter there.
const DATE_APPLICABLE: Record<TabKey, boolean> = {
  balance: true,
  ageing: false,
  unpaid: true,
  "bill-payment": true,
};

export default function SupplierReportsPage() {
  const [tab, setTab] = useState<TabKey>("balance");
  const [showPreview, setShowPreview] = useState(false);
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);
  const [dateLabel, setDateLabel] = useState("All time");
  const [dateRange, setDateRange] = useState<DateRange>({ from: null, to: null });

  const { items: allSuppliers } = useSuppliersStore();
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

  const supplierOptions = useMemo(
    () => allSuppliers.map((s) => s.fullName ?? s.displayName).sort((a, b) => a.localeCompare(b)),
    [allSuppliers],
  );

  // Supplier + Project scoping applies everywhere; date range only where it's meaningful.
  const scopedSuppliers = allSuppliers
    .filter((s) => !filters.supplier || (s.fullName ?? s.displayName) === filters.supplier)
    .filter((s) => !filters.project || s.projects.toLowerCase() === filters.project.toLowerCase());

  const allLedgerRows = useMemo(() => buildLedgerRows(scopedSuppliers), [scopedSuppliers]);
  const dateFilteredLedgerRows = DATE_APPLICABLE[tab]
    ? allLedgerRows.filter((r) => withinDateRange(r.date, dateRange))
    : allLedgerRows;

  // --- Tab 1: Balance detail -- grouped ledger with subtotals ---
  const balanceGroups = groupBySupplier(dateFilteredLedgerRows);
  const balanceTotalAmount = dateFilteredLedgerRows.reduce((sum, r) => sum + parseMoney(r.amount), 0);
  const balanceTotalBalance = dateFilteredLedgerRows.reduce((sum, r) => sum + parseMoney(r.balance), 0);

  // --- Tab 2: Ageing summary -- outstanding balance per supplier, bucketed by status ---
  const ageingRows = scopedSuppliers.map((s) => {
    const rows = getSupplierTransactions(s.slug);
    let open = 0;
    let overdue = 0;
    for (const r of rows) {
      const bal = parseMoney(r.balance);
      if (bal <= 0) continue;
      if (r.status.toLowerCase().includes("overdue")) overdue += bal;
      else open += bal;
    }
    return { supplier: s.fullName ?? s.displayName, open, overdue };
  });

  // --- Tab 3: Unpaid bills -- Bill-type rows still carrying a balance ---
  const unpaidRows = dateFilteredLedgerRows.filter((r) => r.type === "Bill" && parseMoney(r.balance) > 0);

  // --- Tab 4: Bill payment list -- the actual payments made ---
  const billPaymentRows = dateFilteredLedgerRows.filter((r) => r.type === "Bill payment");

  const activeTabLabel = REPORT_TABS.find((t) => t.key === tab)?.label ?? "";
  const reportTitle = `Supplier: ${activeTabLabel}`;
  const reportDateRange = DATE_APPLICABLE[tab] ? dateLabel : "Current snapshot";

  const csvColumns: { key: string; label: string }[] =
    tab === "balance"
      ? [
          { key: "supplier", label: "Supplier" },
          { key: "date", label: "Date" },
          { key: "type", label: "Transaction type" },
          { key: "no", label: "No." },
          { key: "dueDate", label: "Due date" },
          { key: "amount", label: "Amount" },
          { key: "balance", label: "Balance" },
        ]
      : tab === "ageing"
        ? [
            { key: "supplier", label: "Supplier" },
            { key: "open", label: "Open" },
            { key: "overdue", label: "Overdue" },
          ]
        : tab === "unpaid"
          ? [
              { key: "date", label: "Date" },
              { key: "no", label: "Bill no." },
              { key: "supplier", label: "Supplier" },
              { key: "dueDate", label: "Due date" },
              { key: "balance", label: "Balance" },
            ]
          : [
              { key: "date", label: "Date" },
              { key: "no", label: "Payment no." },
              { key: "supplier", label: "Supplier" },
              { key: "amount", label: "Amount" },
            ];

  const csvRows: Record<string, string | number>[] =
    tab === "balance"
      ? dateFilteredLedgerRows.map((r) => ({ ...r }))
      : tab === "ageing"
        ? ageingRows.map((r) => ({ supplier: r.supplier, open: formatMoney(r.open), overdue: formatMoney(r.overdue) }))
        : tab === "unpaid"
          ? unpaidRows.map((r) => ({ date: r.date, no: r.no, supplier: r.supplier, dueDate: r.dueDate, balance: r.balance }))
          : billPaymentRows.map((r) => ({
              date: r.date,
              no: r.no,
              supplier: r.supplier,
              amount: formatMoney(Math.abs(parseMoney(r.amount))),
            }));

  return (
    <div className="flex-1 px-8 py-6">
      <h1 className="text-2xl font-bold text-brand-700">Supplier reports</h1>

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
          Supplier
          <SelectField
            placeholder="Supplier"
            value={filters.supplier}
            onChange={(v) => updateFilter("supplier", v)}
            options={supplierOptions}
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
          <GeneratePdfMenu columns={csvColumns} rows={csvRows} fileName={`supplier-${tab}-report`} />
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
          {tab === "balance" && (
            <div className="overflow-hidden rounded-md border border-gray-200">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="bg-table-head">
                    {["Date", "Transaction type", "No.", "Due date", "Amount", "Balance"].map((col, i) => (
                      <th
                        key={col}
                        className={`px-3 py-2 text-xs font-semibold tracking-wide text-slate-700 uppercase ${i >= 4 ? "text-right" : ""}`}
                      >
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {balanceGroups.map((group) => {
                    const subtotalAmount = group.rows.reduce((sum, r) => sum + parseMoney(r.amount), 0);
                    const subtotalBalance = group.rows.reduce((sum, r) => sum + parseMoney(r.balance), 0);
                    return (
                      <Fragment key={group.supplier}>
                        <tr>
                          <td colSpan={6} className="px-3 py-2 text-sm font-medium text-slate-700">
                            {group.supplier}
                          </td>
                        </tr>
                        {group.rows.map((row, index) => (
                          <tr key={index}>
                            <td className="px-3 py-2 text-sm text-slate-700">{row.date}</td>
                            <td className="px-3 py-2 text-sm text-slate-700">{row.type}</td>
                            <td className="px-3 py-2 text-sm text-slate-700">{row.no}</td>
                            <td className="px-3 py-2 text-sm text-slate-700">{row.dueDate}</td>
                            <td className="px-3 py-2 text-right text-sm text-slate-700">{row.amount || "-"}</td>
                            <td className="px-3 py-2 text-right text-sm text-slate-700">{row.balance || "-"}</td>
                          </tr>
                        ))}
                        <tr className="bg-gray-50 font-semibold text-slate-900">
                          <td colSpan={4} className="px-3 py-2 text-sm">
                            Subtotal for {group.supplier}
                          </td>
                          <td className="px-3 py-2 text-right text-sm">{formatMoney(subtotalAmount)}</td>
                          <td className="px-3 py-2 text-right text-sm">{formatMoney(subtotalBalance)}</td>
                        </tr>
                      </Fragment>
                    );
                  })}
                  {balanceGroups.length > 0 && (
                    <tr className="border-t-2 border-slate-300 font-bold text-slate-900">
                      <td colSpan={4} className="px-3 py-2 text-sm">
                        Total
                      </td>
                      <td className="px-3 py-2 text-right text-sm">{formatMoney(balanceTotalAmount)}</td>
                      <td className="px-3 py-2 text-right text-sm">{formatMoney(balanceTotalBalance)}</td>
                    </tr>
                  )}
                  {balanceGroups.length === 0 && (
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
                    {["Supplier", "Open", "Overdue"].map((col, i) => (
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
                    <tr key={row.supplier}>
                      <td className="px-3 py-2 text-sm text-slate-700">{row.supplier}</td>
                      <td className="px-3 py-2 text-right text-sm text-slate-700">{formatMoney(row.open)}</td>
                      <td className="px-3 py-2 text-right text-sm text-rose-600">{formatMoney(row.overdue)}</td>
                    </tr>
                  ))}
                  {ageingRows.length === 0 && (
                    <tr>
                      <td colSpan={3} className="px-3 py-8 text-center text-sm text-gray-400">
                        No suppliers match the selected filters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {tab === "unpaid" && (
            <div className="overflow-hidden rounded-md border border-gray-200">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="bg-table-head">
                    {["Date", "Bill no.", "Supplier", "Due date", "Balance"].map((col, i) => (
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
                  {unpaidRows.map((row, index) => (
                    <tr key={index}>
                      <td className="px-3 py-2 text-sm text-slate-700">{row.date}</td>
                      <td className="px-3 py-2 text-sm text-brand-700">{row.no}</td>
                      <td className="px-3 py-2 text-sm text-slate-700">{row.supplier}</td>
                      <td className="px-3 py-2 text-sm text-slate-700">{row.dueDate}</td>
                      <td className="px-3 py-2 text-right text-sm font-semibold text-rose-600">{row.balance}</td>
                    </tr>
                  ))}
                  {unpaidRows.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-3 py-8 text-center text-sm text-gray-400">
                        No unpaid bills match the selected filters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {tab === "bill-payment" && (
            <div className="overflow-hidden rounded-md border border-gray-200">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="bg-table-head">
                    {["Date", "Payment no.", "Supplier", "Amount"].map((col, i) => (
                      <th
                        key={col}
                        className={`px-3 py-2 text-xs font-semibold tracking-wide text-slate-700 uppercase ${i === 3 ? "text-right" : ""}`}
                      >
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {billPaymentRows.map((row, index) => (
                    <tr key={index}>
                      <td className="px-3 py-2 text-sm text-slate-700">{row.date}</td>
                      <td className="px-3 py-2 text-sm text-brand-700">{row.no}</td>
                      <td className="px-3 py-2 text-sm text-slate-700">{row.supplier}</td>
                      <td className="px-3 py-2 text-right text-sm font-semibold text-slate-900">
                        {formatMoney(Math.abs(parseMoney(row.amount)))}
                      </td>
                    </tr>
                  ))}
                  {billPaymentRows.length === 0 && (
                    <tr>
                      <td colSpan={4} className="px-3 py-8 text-center text-sm text-gray-400">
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
    </div>
  );
}
