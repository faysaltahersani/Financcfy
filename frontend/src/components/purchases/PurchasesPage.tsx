"use client";

import { useMemo, useState } from "react";
import {
  BookOpen,
  ChevronDown,
  CreditCard,
  Eye,
  FileMinus,
  Pencil,
  RefreshCw,
  Send,
  Settings,
  ShoppingBag,
  Trash2,
  X,
  type LucideIcon,
} from "lucide-react";
import { StatBlock } from "@/components/ui/StatCard";
import Pill, { type PillTone } from "@/components/ui/Pill";
import SubTabs from "@/components/ui/SubTabs";
import CustomizeColumnsPanel, { orderColumnDefs, type ColumnDef } from "@/components/ui/CustomizeColumnsPanel";
import ActionDropdownButton from "@/components/ui/ActionDropdownButton";
import RowActionsMenu from "@/components/ui/RowActionsMenu";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { usePagination } from "@/lib/usePagination";
import { toInputDate, fromInputDate, type DateRange } from "@/lib/dateRange";
import DateRangeFilterButton from "@/components/ui/DateRangeFilterButton";
import { useProjectsStore } from "@/components/projects/data";

const NEW_TRANSACTION_OPTIONS = [
  "Purchase order",
  "Create bill",
  "Bill payment",
  "Purchase receive",
  "Supplier credit",
  "Bill request",
] as const;

type NewPurchaseOption = (typeof NEW_TRANSACTION_OPTIONS)[number];

type ColumnKey = "type" | "no" | "supplier" | "project" | "dueDate" | "status" | "createdBy" | "balance";

const CUSTOMIZABLE_COLUMNS: ColumnDef<ColumnKey>[] = [
  { key: "type", label: "Type" },
  { key: "no", label: "No." },
  { key: "supplier", label: "Supplier" },
  { key: "project", label: "Project" },
  { key: "dueDate", label: "Due date" },
  { key: "status", label: "Status" },
  { key: "createdBy", label: "Created by" },
  { key: "balance", label: "Balance" },
];

const DEFAULT_COLUMN_VISIBILITY: Record<ColumnKey, boolean> = {
  type: true,
  no: true,
  supplier: true,
  project: true,
  dueDate: true,
  status: true,
  createdBy: true,
  balance: true,
};

const TABS = [
  { key: "all", label: "All purchases" },
  { key: "purchase-order", label: "Purchase order" },
  { key: "purchase-receive", label: "Purchase receive" },
  { key: "bill", label: "Bill" },
  { key: "bill-payment", label: "Bill payment" },
  { key: "bill-request", label: "Bill request" },
] as const;

type TabKey = (typeof TABS)[number]["key"];

const TAB_TO_TYPE: Partial<Record<TabKey, PurchaseType>> = {
  "purchase-order": "Purchase order",
  "purchase-receive": "Purchase receive",
  bill: "Bill",
  "bill-payment": "Bill payment",
  "bill-request": "Bill request",
};

type PurchaseType = "Bill payment" | "Bill" | "Purchase order" | "Purchase receive" | "Supplier credit" | "Bill request";

const OPTION_TO_TYPE: Record<NewPurchaseOption, PurchaseType> = {
  "Purchase order": "Purchase order",
  "Create bill": "Bill",
  "Bill payment": "Bill payment",
  "Purchase receive": "Purchase receive",
  "Supplier credit": "Supplier credit",
  "Bill request": "Bill request",
};

const PURCHASE_TYPE_OPTIONS: PurchaseType[] = [
  "Purchase order",
  "Bill",
  "Bill payment",
  "Purchase receive",
  "Supplier credit",
  "Bill request",
];

const PURCHASE_STATUS_OPTIONS = ["Open", "Closed", "Paid", "Received", "Pending", "Approved"];

type PurchaseRow = {
  id: string;
  date: string;
  type: PurchaseType;
  no: string;
  supplier: string;
  project?: string;
  dueDate: string;
  status: string;
  statusExtra?: string;
  balance: string;
  amount: string;
};

const SUPPLIER_NAME = "BD Gym Supplement House";
const CREATED_BY = "Md Tanzil Ul Raheem";

const INITIAL_ROWS: PurchaseRow[] = [
  {
    id: "1",
    date: "24/02/2026",
    type: "Bill payment",
    no: "3",
    supplier: SUPPLIER_NAME,
    dueDate: "24/02/2026",
    status: "Closed",
    balance: "BDT 0.00",
    amount: "-BDT 600.00",
  },
  {
    id: "2",
    date: "24/02/2026",
    type: "Bill",
    no: "3",
    supplier: SUPPLIER_NAME,
    dueDate: "14/03/2026",
    status: "Paid",
    balance: "BDT 0.00",
    amount: "BDT 600.00",
  },
  {
    id: "3",
    date: "24/02/2026",
    type: "Purchase order",
    no: "3",
    supplier: SUPPLIER_NAME,
    project: "dhaka",
    dueDate: "-",
    status: "Closed",
    statusExtra: "+2",
    balance: "BDT 0.00",
    amount: "BDT 600.00",
  },
  {
    id: "4",
    date: "24/02/2026",
    type: "Purchase receive",
    no: "3",
    supplier: SUPPLIER_NAME,
    project: "dhaka",
    dueDate: "-",
    status: "Received",
    balance: "",
    amount: "",
  },
  {
    id: "5",
    date: "20/01/2026",
    type: "Purchase order",
    no: "2",
    supplier: "SPORTS HEAD",
    dueDate: "-",
    status: "Closed",
    statusExtra: "+2",
    balance: "BDT 0.00",
    amount: "BDT 1,800.00",
  },
  {
    id: "6",
    date: "20/01/2026",
    type: "Bill payment",
    no: "2",
    supplier: "SPORTS HEAD",
    dueDate: "20/01/2026",
    status: "Closed",
    balance: "BDT 0.00",
    amount: "-BDT 1,800.00",
  },
  {
    id: "7",
    date: "20/01/2026",
    type: "Bill",
    no: "2",
    supplier: "SPORTS HEAD",
    dueDate: "21/01/2026",
    status: "Paid",
    balance: "BDT 0.00",
    amount: "BDT 1,800.00",
  },
  {
    id: "8",
    date: "02/05/2026",
    type: "Bill request",
    no: "1",
    supplier: "BENJAMIN",
    dueDate: "-",
    status: "Pending",
    balance: "",
    amount: "BDT 950.00",
  },
  {
    id: "9",
    date: "18/03/2026",
    type: "Bill request",
    no: "2",
    supplier: SUPPLIER_NAME,
    project: "QURBANI",
    dueDate: "-",
    status: "Approved",
    balance: "",
    amount: "BDT 3,200.00",
  },
];

const TYPE_ICON: Record<PurchaseType, LucideIcon> = {
  "Bill payment": CreditCard,
  Bill: BookOpen,
  "Purchase order": ShoppingBag,
  "Purchase receive": ShoppingBag,
  "Supplier credit": FileMinus,
  "Bill request": Send,
};

const TYPE_TONE: Record<PurchaseType, PillTone> = {
  "Bill payment": "warning",
  Bill: "neutral",
  "Purchase order": "info",
  "Purchase receive": "info",
  "Supplier credit": "warning",
  "Bill request": "info",
};

const STATUS_TONE: Record<string, PillTone> = {
  Closed: "neutral",
  Paid: "success",
  Received: "success",
  Open: "warning",
  Pending: "warning",
  Approved: "success",
};

function TypeBadge({ type }: { type: PurchaseType }) {
  const Icon = TYPE_ICON[type];
  return (
    <Pill tone={TYPE_TONE[type]}>
      <Icon className="mr-1 h-3.5 w-3.5" />
      {type}
    </Pill>
  );
}

function StatusCell({ status, extra }: { status: string; extra?: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <Pill tone={STATUS_TONE[status] ?? "neutral"}>{status}</Pill>
      {extra && (
        <span className="inline-flex items-center justify-center rounded-full bg-slate-500 px-1.5 py-0.5 text-[10px] font-semibold text-white">
          {extra}
        </span>
      )}
    </span>
  );
}

/** Renders the `<td>` for one customizable column, keyed so it can be mapped
 * in whatever order the column-customize panel currently holds. */
function renderPurchaseCell(row: PurchaseRow, key: ColumnKey) {
  switch (key) {
    case "type":
      return (
        <td key={key} className="px-4 py-3 text-sm">
          <TypeBadge type={row.type} />
        </td>
      );
    case "no":
      return (
        <td key={key} className="px-4 py-3 text-sm text-slate-700">
          {row.no}
        </td>
      );
    case "supplier":
      return (
        <td key={key} className="px-4 py-3 text-sm text-slate-700">
          {row.supplier}
        </td>
      );
    case "project":
      return (
        <td key={key} className="px-4 py-3 text-sm text-slate-700">
          {row.project ?? "—"}
        </td>
      );
    case "dueDate":
      return (
        <td key={key} className="px-4 py-3 text-sm text-slate-700">
          {row.dueDate}
        </td>
      );
    case "status":
      return (
        <td key={key} className="px-4 py-3 text-sm">
          <StatusCell status={row.status} extra={row.statusExtra} />
        </td>
      );
    case "createdBy":
      return (
        <td key={key} className="px-4 py-3 text-sm text-slate-700">
          {CREATED_BY}
        </td>
      );
    case "balance":
      return (
        <td key={key} className="px-4 py-3 text-sm font-medium whitespace-nowrap text-slate-800">
          {row.balance}
        </td>
      );
    default:
      return null;
  }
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

let purchaseRowCounter = 0;
function generateRowId(): string {
  purchaseRowCounter += 1;
  return `pr-${Date.now()}-${purchaseRowCounter}`;
}

function NewPurchaseTransactionModal({
  type,
  title,
  initial,
  onCancel,
  onSave,
}: {
  type: PurchaseType;
  title: string;
  initial?: PurchaseRow;
  onCancel: () => void;
  onSave: (row: PurchaseRow) => void;
}) {
  const { items: projects } = useProjectsStore();
  const activeProjectNames = projects.filter((p) => p.active).map((p) => p.name);

  const [supplier, setSupplier] = useState(initial?.supplier ?? SUPPLIER_NAME);
  const [date, setDate] = useState(() => toInputDate(initial?.date) || new Date().toISOString().slice(0, 10));
  const [no, setNo] = useState(initial?.no ?? "");
  const [amount, setAmount] = useState(() => parseMoneyInput(initial?.amount));
  const [status, setStatus] = useState(initial?.status ?? "Open");
  const [project, setProject] = useState(initial?.project ?? "");
  const [error, setError] = useState<string | null>(null);

  const handleSave = () => {
    if (!supplier.trim()) {
      setError("Supplier is required.");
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
      supplier: supplier.trim(),
      project: project || undefined,
      dueDate: type === "Purchase order" || type === "Purchase receive" ? "-" : formattedDate,
      status,
      statusExtra: initial?.statusExtra,
      balance: isSettled ? formatMoney("0") : formattedAmount,
      amount: formattedAmount,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40">
      <div className="flex h-full w-full max-w-md flex-col bg-white shadow-xl">
        <div className="flex items-center justify-between bg-brand-700 px-6 py-4">
          <h2 className="text-lg font-bold text-white">{title}</h2>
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
              Supplier<span className="text-rose-500">*</span>
              <input
                value={supplier}
                onChange={(e) => setSupplier(e.target.value)}
                placeholder="Supplier name"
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
                  placeholder="e.g. 4"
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
                  onChange={(e) => setStatus(e.target.value)}
                  className="h-10 rounded-md border border-gray-300 bg-white px-3 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
                >
                  {PURCHASE_STATUS_OPTIONS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <label className="flex flex-col gap-1.5 text-sm text-slate-700">
              Project
              <select
                value={project}
                onChange={(e) => setProject(e.target.value)}
                className="h-10 rounded-md border border-gray-300 bg-white px-3 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
              >
                <option value="">No project</option>
                {activeProjectNames.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </label>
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

function PurchaseDetailPanel({
  row,
  onClose,
  onEdit,
}: {
  row: PurchaseRow;
  onClose: () => void;
  onEdit: () => void;
}) {
  const Icon = TYPE_ICON[row.type];
  const fields: [string, string][] = [
    ["Type", row.type],
    ["Reference no.", `#${row.no}`],
    ["Date", row.date],
    ["Due date", row.dueDate],
    ["Supplier", row.supplier],
    ["Project", row.project ?? "-"],
    ["Status", row.status],
    ["Balance", row.balance || "-"],
    ["Amount", row.amount || "-"],
  ];

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40">
      <div className="flex h-full w-full max-w-md flex-col bg-white shadow-xl">
        <div className="flex items-center justify-between bg-brand-700 px-6 py-4">
          <h2 className="text-lg font-bold text-white">{row.type}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-rose-500 hover:bg-rose-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          <div className="flex items-center gap-2">
            <Icon className="h-4 w-4 text-slate-500" />
            <span className="text-2xl font-bold text-slate-900">{row.amount || "-"}</span>
          </div>

          <div className="mt-5 flex flex-col divide-y divide-gray-100 rounded-md border border-gray-100">
            {fields.map(([label, value]) => (
              <div key={label} className="flex items-center justify-between px-4 py-2.5 text-sm">
                <span className="text-slate-500">{label}</span>
                <span className="font-medium text-slate-800">{value}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="border-t border-gray-200 px-6 py-4">
          <button
            type="button"
            onClick={onEdit}
            className="rounded-md bg-brand-700 px-5 py-2 text-sm font-medium text-white hover:bg-brand-800"
          >
            Edit
          </button>
        </div>
      </div>
    </div>
  );
}

function PurchasesContent({
  rows,
  setRows,
  lockedType,
}: {
  rows: PurchaseRow[];
  setRows: React.Dispatch<React.SetStateAction<PurchaseRow[]>>;
  lockedType?: PurchaseType;
}) {
  const { items: projects } = useProjectsStore();
  const activeProjectNames = projects.filter((p) => p.active).map((p) => p.name);

  const [showSettingsPanel, setShowSettingsPanel] = useState(false);
  const [columnVisibility, setColumnVisibility] = useState<Record<ColumnKey, boolean>>(DEFAULT_COLUMN_VISIBILITY);
  const [columnOrder, setColumnOrder] = useState<ColumnKey[]>(CUSTOMIZABLE_COLUMNS.map((c) => c.key));
  const [typeFilter, setTypeFilter] = useState<"all" | PurchaseType>("all");
  const [supplierFilter, setSupplierFilter] = useState("all");
  const [projectFilter, setProjectFilter] = useState("all");
  const [noFilter, setNoFilter] = useState("");
  const [dateLabel, setDateLabel] = useState("All time");
  const [dateRange, setDateRange] = useState<DateRange>({ from: null, to: null });
  const [selectedRow, setSelectedRow] = useState<PurchaseRow | null>(null);
  const [transactionModal, setTransactionModal] = useState<{ type: PurchaseType; title: string; initial?: PurchaseRow } | null>(
    null,
  );
  const [deletingRow, setDeletingRow] = useState<PurchaseRow | null>(null);

  const toggleColumn = (key: ColumnKey) =>
    setColumnVisibility((prev) => ({ ...prev, [key]: !prev[key] }));

  const orderedCustomizableColumns = orderColumnDefs(CUSTOMIZABLE_COLUMNS, columnOrder);
  const visibleCustomizableColumns = orderedCustomizableColumns.filter((c) => columnVisibility[c.key]);
  const visibleColumns = ["Date" as const, ...visibleCustomizableColumns.map((c) => c.label), "Amount", "Action"];

  const scopedRows = useMemo(
    () => (lockedType ? rows.filter((r) => r.type === lockedType) : rows),
    [rows, lockedType],
  );

  const supplierOptions = useMemo(
    () => Array.from(new Set(scopedRows.map((r) => r.supplier))).sort((a, b) => a.localeCompare(b)),
    [scopedRows],
  );

  const effectiveTypeFilter = lockedType ?? typeFilter;

  const filteredRows = scopedRows.filter((row) => {
    if (effectiveTypeFilter !== "all" && row.type !== effectiveTypeFilter) return false;
    if (supplierFilter !== "all" && row.supplier !== supplierFilter) return false;
    if (projectFilter !== "all" && row.project !== projectFilter) return false;
    if (noFilter.trim() && !row.no.toLowerCase().includes(noFilter.trim().toLowerCase())) return false;
    if (dateRange.from || dateRange.to) {
      const rowISO = toInputDate(row.date);
      if (dateRange.from && (!rowISO || rowISO < dateRange.from)) return false;
      if (dateRange.to && (!rowISO || rowISO > dateRange.to)) return false;
    }
    return true;
  });

  const { paged, page, canPrev, canNext, prev, next, rangeLabel } = usePagination(filteredRows, 5);

  const resetFilters = () => {
    setTypeFilter("all");
    setSupplierFilter("all");
    setProjectFilter("all");
    setNoFilter("");
    setDateLabel("All time");
    setDateRange({ from: null, to: null });
  };

  const handleSaveTransaction = (row: PurchaseRow) => {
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
    <>
      {/* stat blocks */}
      {!lockedType && (
        <div className="mt-4 grid grid-cols-3 gap-4">
          <StatBlock tone="gray" amount="BDT 0.00" label="0 Open bill" />
          <StatBlock tone="green" amount="BDT 2,400.00" label="2 Payment" />
          <StatBlock tone="red" amount="BDT 0.00" label="0 Overdue" />
        </div>
      )}

      {/* filter row */}
      <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-wrap items-end gap-3">
          {!lockedType && (
            <label className="flex flex-col gap-1.5">
              <span className="text-sm text-slate-700">Type</span>
              <div className="relative">
                <select
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value as "all" | PurchaseType)}
                  className="h-10 w-40 appearance-none rounded-md border border-gray-300 bg-white pl-3 pr-9 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
                >
                  <option value="all">All transaction</option>
                  {PURCHASE_TYPE_OPTIONS.map((t) => (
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
            <span className="text-sm text-slate-700">Supplier</span>
            <div className="relative">
              <select
                value={supplierFilter}
                onChange={(e) => setSupplierFilter(e.target.value)}
                className="h-10 w-52 appearance-none rounded-md border border-gray-300 bg-white pl-3 pr-9 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
              >
                <option value="all">All</option>
                {supplierOptions.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            </div>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-sm text-slate-700">Date</span>
            <DateRangeFilterButton
              label={dateLabel}
              range={dateRange}
              onChange={(label, range) => {
                setDateLabel(label);
                setDateRange(range);
              }}
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-sm text-slate-700">Projects</span>
            <div className="relative">
              <select
                value={projectFilter}
                onChange={(e) => setProjectFilter(e.target.value)}
                className="h-10 w-36 appearance-none rounded-md border border-gray-300 bg-white pl-3 pr-9 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
              >
                <option value="all">Projects</option>
                {activeProjectNames.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            </div>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-sm text-slate-700">No.</span>
            <input
              type="text"
              value={noFilter}
              onChange={(e) => setNoFilter(e.target.value)}
              className="h-10 w-28 rounded-md border border-gray-300 bg-white px-3 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
            />
          </label>

          <button
            type="button"
            onClick={resetFilters}
            className="flex h-10 items-center gap-2 rounded-md border border-brand-600 bg-white px-4 text-sm font-medium text-brand-700 hover:bg-brand-100/50"
          >
            <RefreshCw className="h-4 w-4" />
            Reset
          </button>
        </div>

        <div className="flex flex-wrap items-end gap-3">
          <ActionDropdownButton
            label="New transaction"
            options={[...NEW_TRANSACTION_OPTIONS]}
            onSelect={(option) =>
              setTransactionModal({
                type: OPTION_TO_TYPE[option as NewPurchaseOption],
                title: option,
              })
            }
          />

          <button
            type="button"
            onClick={() => setShowSettingsPanel(true)}
            className="flex h-10 items-center gap-1.5 rounded-md border border-gray-300 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-gray-50"
          >
            <Settings className="h-4 w-4" />
            Settings
          </button>
        </div>
      </div>

      {/* table */}
      <div className="mt-4 overflow-x-auto rounded-lg border border-gray-200 bg-white">
        <table className="w-full min-w-[1180px] border-collapse text-left">
          <thead>
            <tr className="bg-table-head">
              {visibleColumns.map((column) => (
                <th key={column} className="px-4 py-3 text-xs font-semibold tracking-wide text-slate-700 uppercase">
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {paged.map((row) => (
              <tr key={row.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 text-sm">
                  <button
                    type="button"
                    onClick={() => setSelectedRow(row)}
                    className="font-medium text-brand-700 hover:underline"
                  >
                    {row.date}
                  </button>
                </td>
                {visibleCustomizableColumns.map((c) => renderPurchaseCell(row, c.key))}
                <td className="px-4 py-3 text-sm font-semibold whitespace-nowrap text-slate-900">{row.amount}</td>
                <td className="px-4 py-3">
                  <RowActionsMenu
                    actions={[
                      { label: "View", icon: Eye, onClick: () => setSelectedRow(row) },
                      {
                        label: "Edit",
                        icon: Pencil,
                        onClick: () =>
                          setTransactionModal({ type: row.type, title: `Edit ${row.type}`, initial: row }),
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

      {showSettingsPanel && (
        <CustomizeColumnsPanel
          title="Customize purchase list"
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

      {/* pagination */}
      <div className="mt-3 flex items-center justify-between text-sm text-slate-600">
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

      {selectedRow && (
        <PurchaseDetailPanel
          row={selectedRow}
          onClose={() => setSelectedRow(null)}
          onEdit={() => {
            setTransactionModal({ type: selectedRow.type, title: `Edit ${selectedRow.type}`, initial: selectedRow });
            setSelectedRow(null);
          }}
        />
      )}

      {transactionModal && (
        <NewPurchaseTransactionModal
          type={transactionModal.type}
          title={transactionModal.title}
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
    </>
  );
}

export default function PurchasesPage() {
  const [tab, setTab] = useState<TabKey>("all");
  const [rows, setRows] = useState<PurchaseRow[]>(INITIAL_ROWS);

  return (
    <div className="flex-1 bg-gray-50 px-8 py-6">
      <h1 className="text-2xl font-bold text-brand-700">Purchases</h1>

      <div className="mt-4">
        <SubTabs tabs={TABS} active={tab} onChange={(key) => setTab(key as TabKey)} />
      </div>

      {/* Keyed by tab so each sub-tab starts with its own fresh filters/pagination
          instead of carrying over the previous tab's open modal or page number. */}
      <PurchasesContent key={tab} rows={rows} setRows={setRows} lockedType={TAB_TO_TYPE[tab]} />
    </div>
  );
}
