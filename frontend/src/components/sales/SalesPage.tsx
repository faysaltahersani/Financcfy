"use client";

import { useMemo, useState } from "react";
import type { LucideIcon } from "lucide-react";
import {
  ChevronDown,
  ClipboardList,
  Eye,
  FileClock,
  FileMinus,
  FileText,
  Pencil,
  Receipt,
  RefreshCw,
  Settings as SettingsIcon,
  Trash2,
  Undo2,
  Wallet,
  X,
} from "lucide-react";
import { StatBlock } from "@/components/ui/StatCard";
import Pill, { type PillTone } from "@/components/ui/Pill";
import SubTabs, { type SubTab } from "@/components/ui/SubTabs";
import ActionDropdownButton from "@/components/ui/ActionDropdownButton";
import CustomizeColumnsPanel, { orderColumnDefs, type ColumnDef } from "@/components/ui/CustomizeColumnsPanel";
import RowActionsMenu from "@/components/ui/RowActionsMenu";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { usePagination } from "@/lib/usePagination";
import SalesDetailPanel from "@/components/sales/SalesDetailPanel";
import PackageList from "@/components/sales/PackageList";
import ShipmentList from "@/components/sales/ShipmentList";
import RecurringsList from "@/components/sales/RecurringsList";

const NEW_TRANSACTION_OPTIONS = [
  "Estimate",
  "Sales order",
  "Invoice",
  "Payment",
  "Sales receipt",
  "Credit note",
  "Sales return",
] as const;

/** Maps a sub-tab key to the transaction type it's a filtered view of. Tabs
 * not listed here (package/shipment/recurrings) aren't transaction-type
 * filters -- they're their own distinct record types entirely. */
const TAB_TO_TYPE: Partial<Record<string, RowType>> = {
  estimate: "Estimate",
  invoice: "Invoice",
  "receive-payment": "Payment",
  "sales-order": "Sales order",
  "sales-return": "Sales return",
};

type SalesColumnKey = "type" | "no" | "customer" | "dueDate" | "status" | "createdBy" | "balance";

const CUSTOMIZABLE_COLUMNS: ColumnDef<SalesColumnKey>[] = [
  { key: "type", label: "Type" },
  { key: "no", label: "No." },
  { key: "customer", label: "Customer" },
  { key: "dueDate", label: "Due date" },
  { key: "status", label: "Status" },
  { key: "createdBy", label: "Created by" },
  { key: "balance", label: "Balance" },
];

const DEFAULT_COLUMN_VISIBILITY: Record<SalesColumnKey, boolean> = {
  type: true,
  no: true,
  customer: true,
  dueDate: true,
  status: true,
  createdBy: true,
  balance: true,
};

const SALES_TABS: SubTab[] = [
  { key: "all", label: "All sales" },
  { key: "estimate", label: "Estimate" },
  { key: "invoice", label: "Invoice" },
  { key: "receive-payment", label: "Receive payment" },
  { key: "sales-order", label: "Sales order" },
  { key: "package", label: "Package" },
  { key: "shipment", label: "Shipment" },
  { key: "sales-return", label: "Sales return" },
  { key: "recurrings", label: "Recurrings" },
];

type RowType = (typeof NEW_TRANSACTION_OPTIONS)[number];

type SalesStatus = "Partial paid" | "Closed" | "Paid" | "Overdue partial" | "Overdue" | "Confirmed";

const SALES_STATUS_OPTIONS: SalesStatus[] = ["Partial paid", "Closed", "Paid", "Overdue partial", "Overdue", "Confirmed"];

export type SalesRow = {
  id: string;
  date: string;
  type: RowType;
  no: string;
  customer: string;
  dueDate: string;
  status: SalesStatus;
  extraCount?: number;
  balance: string;
  amount: string;
  /** Invoice rows only: payments already applied to this invoice. */
  paymentsApplied?: { date: string; paid: string }[];
  /** Payment rows only: which invoice this payment was applied to. */
  appliedToInvoice?: { no: string; date: string; originalAmount: string };
};

const INITIAL_ROWS: SalesRow[] = [
  {
    id: "1",
    date: "25/04/2026",
    type: "Invoice",
    no: "9",
    customer: "istiyak hossain",
    dueDate: "09/05/2026",
    status: "Partial paid",
    balance: "BDT 20,000.00",
    amount: "BDT 47,500.00",
    paymentsApplied: [
      { date: "04/05/2026", paid: "BDT 7,500.00" },
      { date: "25/04/2026", paid: "BDT 20,000.00" },
    ],
  },
  {
    id: "2",
    date: "04/05/2026",
    type: "Payment",
    no: "10",
    customer: "istiyak hossain",
    dueDate: "04/05/2026",
    status: "Closed",
    balance: "BDT 0.00",
    amount: "BDT 7,500.00",
    appliedToInvoice: { no: "9", date: "25/04/2026", originalAmount: "BDT 47,500.00" },
  },
  {
    id: "3",
    date: "28/04/2026",
    type: "Invoice",
    no: "10",
    customer: "JAHIRUL ISLAM",
    dueDate: "02/05/2026",
    status: "Paid",
    balance: "BDT 0.00",
    amount: "BDT 0.00",
  },
  {
    id: "4",
    date: "25/04/2026",
    type: "Payment",
    no: "9",
    customer: "istiyak hossain",
    dueDate: "25/04/2026",
    status: "Closed",
    balance: "BDT 0.00",
    amount: "BDT 20,000.00",
    appliedToInvoice: { no: "9", date: "25/04/2026", originalAmount: "BDT 47,500.00" },
  },
  {
    id: "5",
    date: "20/04/2026",
    type: "Invoice",
    no: "8",
    customer: "rakib",
    dueDate: "21/04/2026",
    status: "Overdue partial",
    balance: "BDT 1,350.00",
    amount: "BDT 1,500.00",
  },
  {
    id: "6",
    date: "20/04/2026",
    type: "Payment",
    no: "8",
    customer: "rakib",
    dueDate: "20/04/2026",
    status: "Closed",
    balance: "BDT 0.00",
    amount: "BDT 150.00",
  },
  {
    id: "7",
    date: "23/02/2026",
    type: "Invoice",
    no: "7",
    customer: "Tanjid",
    dueDate: "11/04/2026",
    status: "Overdue",
    balance: "BDT 900.00",
    amount: "BDT 900.00",
  },
  {
    id: "8",
    date: "05/04/2026",
    type: "Sales order",
    no: "4",
    customer: "Tanjid",
    dueDate: "-",
    status: "Confirmed",
    extraCount: 2,
    balance: "BDT 4,445.00",
    amount: "BDT 4,445.00",
  },
  {
    id: "9",
    date: "08/02/2026",
    type: "Invoice",
    no: "6",
    customer: "Tanjid",
    dueDate: "14/03/2026",
    status: "Overdue partial",
    balance: "BDT 5,400.00",
    amount: "BDT 10,000.00",
  },
  {
    id: "10",
    date: "24/02/2026",
    type: "Sales order",
    no: "3",
    customer: "Tanjid",
    dueDate: "-",
    status: "Confirmed",
    extraCount: 2,
    balance: "BDT 800.00",
    amount: "BDT 800.00",
  },
];

const TYPE_ICON: Record<RowType, LucideIcon> = {
  Invoice: FileText,
  Payment: Wallet,
  "Sales order": ClipboardList,
  Estimate: FileClock,
  "Sales receipt": Receipt,
  "Credit note": FileMinus,
  "Sales return": Undo2,
};

const TYPE_TONE: Record<RowType, PillTone> = {
  Invoice: "info",
  Payment: "neutral",
  "Sales order": "info",
  Estimate: "neutral",
  "Sales receipt": "success",
  "Credit note": "warning",
  "Sales return": "warning",
};

const STATUS_TONE: Record<SalesStatus, PillTone> = {
  "Partial paid": "warning",
  Closed: "neutral",
  Paid: "success",
  "Overdue partial": "danger",
  Overdue: "danger",
  Confirmed: "success",
};

/** Renders the `<td>` for one customizable column, keyed so it can be mapped
 * in whatever order the column-customize panel currently holds. */
function renderSalesCell(row: SalesRow, key: SalesColumnKey) {
  switch (key) {
    case "type": {
      const TypeIcon = TYPE_ICON[row.type];
      return (
        <td key={key} className="whitespace-nowrap px-4 py-3">
          <Pill tone={TYPE_TONE[row.type]}>
            <span className="inline-flex items-center gap-1">
              <TypeIcon className="h-3 w-3" />
              {row.type}
            </span>
          </Pill>
        </td>
      );
    }
    case "no":
      return (
        <td key={key} className="whitespace-nowrap px-4 py-3 text-sm text-slate-700">
          {row.no}
        </td>
      );
    case "customer":
      return (
        <td key={key} className="whitespace-nowrap px-4 py-3 text-sm text-slate-700">
          {row.customer}
        </td>
      );
    case "dueDate":
      return (
        <td key={key} className="whitespace-nowrap px-4 py-3 text-sm text-slate-700">
          {row.dueDate}
        </td>
      );
    case "status":
      return (
        <td key={key} className="whitespace-nowrap px-4 py-3">
          <span className="inline-flex items-center gap-1.5">
            <Pill tone={STATUS_TONE[row.status]}>{row.status}</Pill>
            {row.extraCount ? (
              <span className="inline-flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-slate-200 px-1 text-[10px] font-semibold text-slate-600">
                +{row.extraCount}
              </span>
            ) : null}
          </span>
        </td>
      );
    case "createdBy":
      return (
        <td key={key} className="whitespace-nowrap px-4 py-3 text-sm text-slate-700">
          Md Tanzil Ul Raheem
        </td>
      );
    case "balance":
      return (
        <td key={key} className="whitespace-nowrap px-4 py-3 text-sm text-slate-700">
          {row.balance}
        </td>
      );
    default:
      return null;
  }
}

function toInputDate(value?: string): string {
  const match = value ? /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value) : null;
  if (!match) return "";
  const [, d, m, y] = match;
  return `${y}-${m}-${d}`;
}

function fromInputDate(value: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return "";
  const [, y, m, d] = match;
  return `${d}/${m}/${y}`;
}

function parseMoneyInput(value?: string): string {
  if (!value) return "";
  const n = Number(value.replace(/[^0-9.]/g, ""));
  return Number.isFinite(n) ? String(n) : "";
}

function formatMoney(value: string): string {
  const n = Number(value) || 0;
  return `BDT ${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

let salesRowCounter = 0;
function generateRowId(): string {
  salesRowCounter += 1;
  return `sr-${Date.now()}-${salesRowCounter}`;
}

function NewSalesTransactionModal({
  type,
  initial,
  onCancel,
  onSave,
}: {
  type: RowType;
  initial?: SalesRow;
  onCancel: () => void;
  onSave: (row: SalesRow) => void;
}) {
  const isEdit = Boolean(initial);
  const [customer, setCustomer] = useState(initial?.customer ?? "");
  const [date, setDate] = useState(() => toInputDate(initial?.date) || new Date().toISOString().slice(0, 10));
  const [no, setNo] = useState(initial?.no ?? "");
  const [amount, setAmount] = useState(() => parseMoneyInput(initial?.amount));
  const [status, setStatus] = useState<SalesStatus>(initial?.status ?? "Paid");
  const [error, setError] = useState<string | null>(null);

  const handleSave = () => {
    if (!customer.trim()) {
      setError("Customer is required.");
      return;
    }
    if (!date) {
      setError("Date is required.");
      return;
    }
    if (!no.trim()) {
      setError("Reference no. is required.");
      return;
    }
    if (!amount || Number(amount) <= 0) {
      setError("Amount is required.");
      return;
    }

    const formattedDate = fromInputDate(date);
    const formattedAmount = formatMoney(amount);
    const isSettled = status === "Paid" || status === "Closed";

    onSave({
      id: initial?.id ?? generateRowId(),
      date: formattedDate,
      type,
      no: no.trim(),
      customer: customer.trim(),
      dueDate: type === "Sales order" || type === "Estimate" ? "-" : formattedDate,
      status,
      extraCount: initial?.extraCount,
      balance: isSettled ? formatMoney("0") : formattedAmount,
      amount: formattedAmount,
      paymentsApplied: initial?.paymentsApplied,
      appliedToInvoice: initial?.appliedToInvoice,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40">
      <div className="flex h-full w-full max-w-md flex-col bg-white shadow-xl">
        <div className="flex items-center justify-between bg-brand-700 px-6 py-4">
          <h2 className="text-lg font-bold text-white">{isEdit ? `Edit ${type}` : `New ${type}`}</h2>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close"
            className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-rose-500 hover:bg-rose-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          <div className="flex flex-col gap-4">
            <label className="flex flex-col gap-1.5 text-sm text-slate-700">
              Customer<span className="text-rose-500">*</span>
              <input
                value={customer}
                onChange={(e) => setCustomer(e.target.value)}
                placeholder="Customer name"
                className="h-10 rounded-md border border-gray-300 bg-white px-3 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
              />
            </label>

            <div className="grid grid-cols-2 gap-4">
              <label className="flex flex-col gap-1.5 text-sm text-slate-700">
                Date<span className="text-rose-500">*</span>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="h-10 rounded-md border border-gray-300 bg-white px-3 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
                />
              </label>
              <label className="flex flex-col gap-1.5 text-sm text-slate-700">
                Reference no.<span className="text-rose-500">*</span>
                <input
                  value={no}
                  onChange={(e) => setNo(e.target.value)}
                  placeholder="e.g. 11"
                  className="h-10 rounded-md border border-gray-300 bg-white px-3 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
                />
              </label>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <label className="flex flex-col gap-1.5 text-sm text-slate-700">
                Amount<span className="text-rose-500">*</span>
                <input
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  inputMode="decimal"
                  placeholder="0.00"
                  className="h-10 rounded-md border border-gray-300 bg-white px-3 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
                />
              </label>
              <label className="flex flex-col gap-1.5 text-sm text-slate-700">
                Status
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as SalesStatus)}
                  className="h-10 rounded-md border border-gray-300 bg-white px-3 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
                >
                  {SALES_STATUS_OPTIONS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>

          {error && <p className="mt-3 text-sm text-rose-500">{error}</p>}
        </div>

        <div className="flex justify-end gap-3 border-t border-gray-200 px-6 py-4">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-md border border-gray-300 bg-white px-5 py-2 text-sm font-medium text-slate-700 hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="rounded-md bg-brand-700 px-5 py-2 text-sm font-medium text-white hover:bg-brand-800"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}

export default function SalesPage() {
  const [activeTab, setActiveTab] = useState("all");
  const [rows, setRows] = useState<SalesRow[]>(INITIAL_ROWS);
  const [selectedRow, setSelectedRow] = useState<SalesRow | null>(null);
  const [showSettingsPanel, setShowSettingsPanel] = useState(false);
  const [columnVisibility, setColumnVisibility] = useState<Record<SalesColumnKey, boolean>>(DEFAULT_COLUMN_VISIBILITY);
  const [columnOrder, setColumnOrder] = useState<SalesColumnKey[]>(CUSTOMIZABLE_COLUMNS.map((c) => c.key));
  const [typeFilter, setTypeFilter] = useState<"all" | RowType>("all");
  const [customerFilter, setCustomerFilter] = useState("all");
  const [noFilter, setNoFilter] = useState("");
  const [transactionModal, setTransactionModal] = useState<{ type: RowType; initial?: SalesRow } | null>(null);
  const [deletingRow, setDeletingRow] = useState<SalesRow | null>(null);

  // A sub-tab like "Invoice" is just a filtered view of the same transactions
  // list, locked to that one type -- not a separate table/data model.
  const tabTypeFilter = TAB_TO_TYPE[activeTab];
  const isTransactionsView = activeTab === "all" || Boolean(tabTypeFilter);

  const toggleColumn = (key: SalesColumnKey) => setColumnVisibility((prev) => ({ ...prev, [key]: !prev[key] }));
  const orderedCustomizableColumns = orderColumnDefs(CUSTOMIZABLE_COLUMNS, columnOrder);
  const visibleCustomizableColumns = orderedCustomizableColumns.filter((c) => columnVisibility[c.key]);
  const visibleColumns = [
    "Date" as const,
    ...visibleCustomizableColumns.map((c) => c.label),
    "Amount",
    "Action",
  ];

  const customerOptions = useMemo(
    () => Array.from(new Set(rows.map((r) => r.customer))).sort((a, b) => a.localeCompare(b)),
    [rows],
  );

  const filteredRows = rows.filter((row) => {
    if (tabTypeFilter) {
      if (row.type !== tabTypeFilter) return false;
    } else if (typeFilter !== "all" && row.type !== typeFilter) {
      return false;
    }
    if (customerFilter !== "all" && row.customer !== customerFilter) return false;
    if (noFilter.trim() && !row.no.toLowerCase().includes(noFilter.trim().toLowerCase())) return false;
    return true;
  });

  const { paged, page, canPrev, canNext, prev, next, rangeLabel } = usePagination(filteredRows, 5);

  const resetFilters = () => {
    setTypeFilter("all");
    setCustomerFilter("all");
    setNoFilter("");
  };

  const handleSaveTransaction = (row: SalesRow) => {
    setRows((prev) => {
      const exists = prev.some((r) => r.id === row.id);
      return exists ? prev.map((r) => (r.id === row.id ? row : r)) : [...prev, row];
    });
    setSelectedRow((sel) => (sel && sel.id === row.id ? row : sel));
    setTransactionModal(null);
  };

  const handleDeleteRow = () => {
    if (!deletingRow) return;
    setRows((prev) => prev.filter((r) => r.id !== deletingRow.id));
    if (selectedRow?.id === deletingRow.id) setSelectedRow(null);
    setDeletingRow(null);
  };

  return (
    <div className="flex flex-1 flex-col">
      <div className="flex flex-col gap-4 px-8 pt-6">
        <h1 className="text-2xl font-bold text-brand-700">Sales</h1>
        <SubTabs tabs={SALES_TABS} active={activeTab} onChange={setActiveTab} />
      </div>

      {isTransactionsView ? (
        <div className="flex flex-1 flex-col gap-4 bg-gray-50 px-8 py-6">
          {/* stat blocks: aggregate across all types, so only shown on the
              unfiltered "All sales" view */}
          {activeTab === "all" && (
            <div className="grid grid-cols-4 gap-4">
              <StatBlock tone="gray" amount="BDT 0.00" label="0 Pending estimates" />
              <StatBlock tone="red" amount="BDT 7,650.00" label="3 Overdue invoices" />
              <StatBlock tone="tan" amount="BDT 20,000.00" label="1 Open invoices" />
              <StatBlock tone="green" amount="BDT 27,650.00" label="3 Receive payment" />
            </div>
          )}

          {/* filter row */}
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="flex flex-wrap items-end gap-4">
              {!tabTypeFilter && (
                <label className="flex flex-col gap-1.5">
                  <span className="text-sm text-slate-700">Type</span>
                  <div className="relative">
                    <select
                      value={typeFilter}
                      onChange={(e) => setTypeFilter(e.target.value as "all" | RowType)}
                      className="h-10 w-32 appearance-none rounded-md border border-gray-300 bg-white pl-3 pr-9 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
                    >
                      <option value="all">All</option>
                      {NEW_TRANSACTION_OPTIONS.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                  </div>
                </label>
              )}

              <label className="flex flex-col gap-1.5">
                <span className="text-sm text-slate-700">Customer</span>
                <div className="relative">
                  <select
                    value={customerFilter}
                    onChange={(e) => setCustomerFilter(e.target.value)}
                    className="h-10 w-36 appearance-none rounded-md border border-gray-300 bg-white pl-3 pr-9 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
                  >
                    <option value="all">All</option>
                    {customerOptions.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                </div>
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-sm text-slate-700">Projects</span>
                <div className="relative">
                  <select
                    defaultValue=""
                    className="h-10 w-36 appearance-none rounded-md border border-gray-300 bg-white pl-3 pr-9 text-sm text-gray-400 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
                  >
                    <option value="" hidden>
                      Projects
                    </option>
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                </div>
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-sm text-slate-700">Date</span>
                <button
                  type="button"
                  className="h-10 rounded-md border border-gray-300 bg-white px-3 text-sm text-slate-700 hover:bg-gray-50"
                >
                  All time
                </button>
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-sm text-slate-700">No.</span>
                <input
                  type="text"
                  value={noFilter}
                  onChange={(e) => setNoFilter(e.target.value)}
                  placeholder=""
                  className="h-10 w-28 rounded-md border border-gray-300 bg-white px-3 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
                />
              </label>

              <button
                type="button"
                onClick={resetFilters}
                className="flex h-10 items-center gap-2 rounded-md border border-gray-300 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-gray-50"
              >
                <RefreshCw className="h-4 w-4" />
                Reset
              </button>
            </div>

            <div className="flex flex-wrap items-end gap-3">
              <ActionDropdownButton
                label="New transaction"
                options={[...NEW_TRANSACTION_OPTIONS]}
                onSelect={(option) => setTransactionModal({ type: option as RowType })}
              />

              <button
                type="button"
                onClick={() => setShowSettingsPanel(true)}
                aria-label="Settings"
                className="flex h-10 items-center gap-2 rounded-md border border-gray-300 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-gray-50"
              >
                <SettingsIcon className="h-4 w-4" />
                Settings
              </button>
            </div>
          </div>

          {/* table */}
          <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1100px] border-collapse text-left">
                <thead>
                  <tr className="bg-table-head">
                    {visibleColumns.map((column) => (
                      <th
                        key={column}
                        className={`px-4 py-3 text-xs font-semibold tracking-wide text-slate-700 uppercase ${
                          column === "Action" ? "text-right" : ""
                        }`}
                      >
                        {column}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {paged.map((row) => (
                    <tr key={row.id} className="hover:bg-gray-50">
                      <td className="whitespace-nowrap px-4 py-3 text-sm font-medium">
                        <button
                          type="button"
                          onClick={() => setSelectedRow(row)}
                          className="text-brand-700 hover:underline"
                        >
                          {row.date}
                        </button>
                      </td>
                      {visibleCustomizableColumns.map((c) => renderSalesCell(row, c.key))}
                      <td className="whitespace-nowrap px-4 py-3 text-sm text-slate-700">{row.amount}</td>
                      <td className="px-4 py-3 text-right">
                        <RowActionsMenu
                          actions={[
                            { label: "View", icon: Eye, onClick: () => setSelectedRow(row) },
                            {
                              label: "Edit",
                              icon: Pencil,
                              onClick: () => setTransactionModal({ type: row.type, initial: row }),
                            },
                            {
                              label: "Delete",
                              icon: Trash2,
                              tone: "danger",
                              onClick: () => setDeletingRow(row),
                            },
                          ]}
                        />
                      </td>
                    </tr>
                  ))}
                  {paged.length === 0 && (
                    <tr>
                      <td colSpan={visibleColumns.length} className="px-4 py-10 text-center text-sm text-gray-400">
                        No transactions match the current filters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* pagination */}
          <div className="flex items-center justify-between text-sm text-slate-600">
            <span>{rangeLabel}</span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={!canPrev}
                onClick={prev}
                className={`rounded-md px-3 py-1.5 ${canPrev ? "text-slate-700 hover:bg-gray-100" : "text-gray-300"}`}
              >
                Prev
              </button>
              <span className="rounded-md bg-brand-100 px-3 py-1.5 font-semibold text-brand-800">{page}</span>
              <button
                type="button"
                disabled={!canNext}
                onClick={next}
                className={`rounded-md px-3 py-1.5 ${canNext ? "text-slate-700 hover:bg-gray-100" : "text-gray-300"}`}
              >
                Next
              </button>
            </div>
          </div>
        </div>
      ) : activeTab === "package" ? (
        <PackageList customers={customerOptions} />
      ) : activeTab === "shipment" ? (
        <ShipmentList customers={customerOptions} />
      ) : (
        <RecurringsList customers={customerOptions} />
      )}

      {selectedRow && (
        <SalesDetailPanel
          row={selectedRow}
          onClose={() => setSelectedRow(null)}
          onEdit={() => {
            setTransactionModal({ type: selectedRow.type, initial: selectedRow });
            setSelectedRow(null);
          }}
        />
      )}

      {showSettingsPanel && (
        <CustomizeColumnsPanel
          title="Customize"
          columns={CUSTOMIZABLE_COLUMNS}
          visibility={columnVisibility}
          order={columnOrder}
          onToggle={toggleColumn}
          onReorder={setColumnOrder}
          onReset={() => {
            setColumnVisibility(DEFAULT_COLUMN_VISIBILITY);
            setColumnOrder(CUSTOMIZABLE_COLUMNS.map((c) => c.key));
          }}
          onClose={() => setShowSettingsPanel(false)}
          onSave={() => setShowSettingsPanel(false)}
        />
      )}

      {transactionModal && (
        <NewSalesTransactionModal
          type={transactionModal.type}
          initial={transactionModal.initial}
          onCancel={() => setTransactionModal(null)}
          onSave={handleSaveTransaction}
        />
      )}

      {deletingRow && (
        <ConfirmDialog
          title={`Delete ${deletingRow.type} #${deletingRow.no}?`}
          message="This will permanently remove this transaction. This action cannot be undone."
          confirmLabel="Delete"
          onConfirm={handleDeleteRow}
          onCancel={() => setDeletingRow(null)}
        />
      )}
    </div>
  );
}
