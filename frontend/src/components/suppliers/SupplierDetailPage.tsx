"use client";

import { useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  ChevronDown,
  CreditCard,
  FileBarChart,
  Filter as FilterIcon,
  Loader2,
  type LucideIcon,
  Printer,
  RefreshCw,
  ShoppingBag,
} from "lucide-react";
import Pill, { type PillTone } from "@/components/ui/Pill";
import SubTabs from "@/components/ui/SubTabs";
import RowActionsMenu from "@/components/ui/RowActionsMenu";
import CustomizeColumnsPanel, { orderColumnDefs, type ColumnDef } from "@/components/ui/CustomizeColumnsPanel";
import EmptyStateIllustration from "@/components/icons/EmptyStateIllustration";
import { useSupplier, getSupplierTransactions, titleCaseSlug } from "@/components/suppliers/data";
import AddSupplierModal from "@/components/suppliers/AddSupplierModal";

const TYPE_ICON: Record<string, LucideIcon> = {
  "Bill payment": CreditCard,
  Bill: BookOpen,
  "Purchase order": ShoppingBag,
  "Purchase receive": ShoppingBag,
};

const TYPE_TONE: Record<string, PillTone> = {
  "Bill payment": "warning",
  Bill: "neutral",
  "Purchase order": "info",
  "Purchase receive": "info",
};

function InfoRow({ label, value }: { label: string; value?: string }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-xs font-semibold tracking-wide text-gray-400 uppercase">{label}</span>
      <span className="text-sm text-slate-700">{value?.trim() ? value : "—"}</span>
    </div>
  );
}

function TypeBadge({ type }: { type: string }) {
  const Icon = TYPE_ICON[type];
  return (
    <Pill tone={TYPE_TONE[type] ?? "neutral"}>
      {Icon && <Icon className="mr-1 h-3.5 w-3.5" />}
      {type}
    </Pill>
  );
}

const TABS = [
  { key: "transactions", label: "Transactions" },
  { key: "info", label: "Supplier info" },
] as const;

type TabKey = (typeof TABS)[number]["key"];

type ColumnKey = "type" | "no" | "dueDate" | "status" | "createdBy" | "balance";

const CUSTOMIZABLE_COLUMNS: ColumnDef<ColumnKey>[] = [
  { key: "type", label: "Type" },
  { key: "no", label: "No." },
  { key: "dueDate", label: "Due date" },
  { key: "status", label: "Status" },
  { key: "createdBy", label: "Created by" },
  { key: "balance", label: "Balance" },
];

const DEFAULT_VISIBILITY: Record<ColumnKey, boolean> = {
  type: true,
  no: true,
  dueDate: true,
  status: true,
  createdBy: true,
  balance: true,
};

/** Renders the `<td>` for one customizable column, keyed so it can be mapped
 * in whatever order the column-customize panel currently holds. */
function renderSupplierCell(row: ReturnType<typeof getSupplierTransactions>[number], key: ColumnKey) {
  switch (key) {
    case "type":
      return (
        <td key={key} className="px-4 py-3 text-sm text-slate-700">
          <TypeBadge type={row.type} />
        </td>
      );
    case "no":
      return (
        <td key={key} className="px-4 py-3 text-sm text-slate-700">
          {row.no}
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
        <td key={key} className="px-4 py-3">
          <span className="inline-flex items-center gap-1.5">
            <Pill tone={row.statusTone}>{row.status}</Pill>
            {row.statusExtra && (
              <span className="inline-flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-slate-200 px-1 text-[10px] font-semibold text-slate-600">
                {row.statusExtra}
              </span>
            )}
          </span>
        </td>
      );
    case "createdBy":
      return (
        <td key={key} className="px-4 py-3 text-sm text-slate-700">
          Md Tanzil Ul Raheem
        </td>
      );
    case "balance":
      return (
        <td key={key} className="px-4 py-3 text-sm text-slate-700">
          {row.balance}
        </td>
      );
    default:
      return null;
  }
}

export default function SupplierDetailPage({ supplierSlug }: { supplierSlug: string }) {
  const [tab, setTab] = useState<TabKey>("transactions");
  const [showCustomize, setShowCustomize] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [visibility, setVisibility] = useState<Record<ColumnKey, boolean>>(DEFAULT_VISIBILITY);
  const [columnOrder, setColumnOrder] = useState<ColumnKey[]>(CUSTOMIZABLE_COLUMNS.map((c) => c.key));
  const [noFilter, setNoFilter] = useState("");

  const { supplier, loading, error, refresh } = useSupplier(supplierSlug);
  const name = supplier?.fullName ?? supplier?.displayName ?? titleCaseSlug(supplierSlug);
  const rows = getSupplierTransactions(supplierSlug).filter((row) => row.no.toLowerCase().includes(noFilter.toLowerCase()));

  const toggleColumn = (key: ColumnKey) => setVisibility((prev) => ({ ...prev, [key]: !prev[key] }));
  const orderedCustomizableColumns = orderColumnDefs(CUSTOMIZABLE_COLUMNS, columnOrder);
  const visibleCustomizableColumns = orderedCustomizableColumns.filter((c) => visibility[c.key]);

  if (loading) {
    return (
      <div className="flex flex-1 items-center justify-center bg-gray-50 py-24">
        <Loader2 className="h-6 w-6 animate-spin text-brand-700" />
      </div>
    );
  }

  if (error || !supplier) {
    return (
      <div className="flex-1 bg-gray-50 px-8 py-6">
        <p className="text-sm text-slate-400">
          <Link href="/suppliers" className="hover:text-brand-700">
            Suppliers
          </Link>{" "}
          / <span className="text-brand-700">Details</span>
        </p>
        <div className="mt-4 rounded-lg bg-white px-6 py-16 text-center text-sm text-rose-500">
          {error ?? "Supplier not found."}
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 bg-gray-50 px-8 py-6">
      <p className="text-sm text-slate-400">
        <Link href="/suppliers" className="hover:text-brand-700">
          Suppliers
        </Link>{" "}
        / <span className="text-brand-700">Details</span>
      </p>

      <div className="mt-3 rounded-lg bg-white p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <h1 className="text-2xl font-bold text-brand-700">{name}</h1>
          <div className="flex gap-3">
            <Link
              href="/reports/supplier"
              className="rounded-md bg-amber-400 px-4 py-2 text-sm font-medium text-slate-900 hover:bg-amber-300"
            >
              Supplier expense report
            </Link>
            <button
              type="button"
              onClick={() => setShowCustomize(true)}
              className="flex items-center gap-1.5 rounded-md border border-gray-300 bg-slate-50 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-gray-100"
            >
              <FileBarChart className="h-4 w-4" />
              Customization
            </button>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-3">
          <button
            type="button"
            disabled={!supplier}
            onClick={() => setShowEdit(true)}
            className="rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Edit
          </button>
          <button
            type="button"
            className="flex items-center gap-1.5 rounded-md bg-brand-700 px-4 py-2 text-sm font-medium text-white hover:bg-brand-800"
          >
            New transaction
            <ChevronDown className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5">
          <SubTabs tabs={TABS} active={tab} onChange={(key) => setTab(key as TabKey)} />
        </div>
      </div>

      {tab === "info" ? (
        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className="rounded-lg border border-gray-200 bg-white p-6">
            <h3 className="text-sm font-bold text-slate-900">Contact details</h3>
            <div className="mt-4 grid grid-cols-2 gap-4">
              <InfoRow label="Display name" value={name} />
              <InfoRow label="Name" value={supplier?.name} />
              <InfoRow label="Mobile" value={supplier?.mobile} />
              <InfoRow label="Email" value={supplier?.email} />
              <InfoRow label="Currency" value={supplier?.currency} />
              <InfoRow label="Language" value={supplier?.language} />
              <InfoRow label="Status" value={supplier ? (supplier.active ? "Active" : "Inactive") : undefined} />
            </div>
          </div>
          <div className="rounded-lg border border-gray-200 bg-white p-6">
            <h3 className="text-sm font-bold text-slate-900">Business info</h3>
            <div className="mt-4 grid grid-cols-2 gap-4">
              <InfoRow label="Company" value={supplier?.company} />
              <InfoRow label="Phone" value={supplier?.phone} />
              <InfoRow label="Business id" value={supplier?.businessId} />
              <InfoRow label="Website" value={supplier?.website} />
              <InfoRow label="Other" value={supplier?.other} />
            </div>
          </div>
          <div className="rounded-lg border border-gray-200 bg-white p-6">
            <h3 className="text-sm font-bold text-slate-900">Supplier address</h3>
            <div className="mt-4 grid grid-cols-2 gap-4">
              <InfoRow label="Country/Region" value={supplier?.country} />
              <InfoRow label="Address line 1" value={supplier?.addressLine1} />
              <InfoRow label="Address line 2" value={supplier?.addressLine2} />
              <InfoRow label="City" value={supplier?.city} />
              <InfoRow label="State" value={supplier?.state} />
              <InfoRow label="Postcode" value={supplier?.postcode} />
            </div>
          </div>
          <div className="rounded-lg border border-gray-200 bg-white p-6">
            <h3 className="text-sm font-bold text-slate-900">Tax info</h3>
            <div className="mt-4 grid grid-cols-2 gap-4">
              <InfoRow label="Tax treatment" value={supplier?.taxTreatment ?? "Taxable"} />
              <InfoRow label="Default tax rate" value={supplier?.taxRate} />
              <InfoRow label="Tax registration no." value={supplier?.taxRegistrationNo} />
            </div>
          </div>
          <div className="rounded-lg border border-gray-200 bg-white p-6">
            <h3 className="text-sm font-bold text-slate-900">Notes</h3>
            <p className="mt-4 text-sm whitespace-pre-wrap text-slate-700">
              {supplier?.notes?.trim() ? supplier.notes : "—"}
            </p>
          </div>
          <div className="rounded-lg border border-gray-200 bg-white p-6 lg:col-span-3">
            <h3 className="text-sm font-bold text-slate-900">Attachments</h3>
            {supplier?.attachments?.length ? (
              <ul className="mt-4 flex flex-col gap-2">
                {supplier.attachments.map((a) => (
                  <li key={a.id} className="flex items-center justify-between rounded-md border border-gray-200 px-3 py-2 text-sm">
                    <span className="truncate text-slate-700">{a.name}</span>
                    <span className="shrink-0 text-xs text-gray-400">
                      {a.size < 1024 ? `${a.size} B` : a.size < 1024 * 1024 ? `${(a.size / 1024).toFixed(1)} KB` : `${(a.size / (1024 * 1024)).toFixed(1)} MB`}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 text-sm text-gray-400">No files attached.</p>
            )}
          </div>
        </div>
      ) : (
        <>
          <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
            <div className="flex flex-wrap items-end gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="text-sm text-slate-700">Type</span>
                <select
                  defaultValue="all"
                  className="h-10 w-40 appearance-none rounded-md border border-gray-300 bg-white px-3 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
                >
                  <option value="all">All transaction</option>
                </select>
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
                <span className="text-sm text-slate-700">Projects</span>
                <select
                  disabled
                  defaultValue=""
                  className="h-10 w-36 cursor-not-allowed rounded-md border border-gray-200 bg-gray-100 px-3 text-sm text-gray-400"
                >
                  <option value="" hidden>
                    Projects
                  </option>
                </select>
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-sm text-slate-700">No.</span>
                <input
                  value={noFilter}
                  onChange={(e) => setNoFilter(e.target.value)}
                  className="h-10 w-28 rounded-md border border-gray-300 bg-white px-3 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
                />
              </label>
              <button
                type="button"
                onClick={() => setNoFilter("")}
                className="flex h-10 items-center gap-2 rounded-full border border-gray-300 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-gray-50"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Reset
              </button>
              <button
                type="button"
                className="flex h-10 items-center gap-2 rounded-full bg-brand-50 px-4 text-sm font-medium text-brand-700 hover:bg-brand-100"
              >
                <FilterIcon className="h-3.5 w-3.5" />
                Filter
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShowCustomize(true)}
              className="flex h-10 items-center gap-1.5 rounded-md bg-brand-700 px-4 text-sm font-medium text-white hover:bg-brand-800"
            >
              Settings
            </button>
          </div>

          <div className="mt-4 overflow-x-auto overflow-hidden rounded-lg border border-gray-200 bg-white">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="bg-table-head">
                  <th className="px-4 py-3 text-xs font-semibold tracking-wide text-slate-700 uppercase">Date</th>
                  {visibleCustomizableColumns.map((c) => (
                    <th key={c.key} className="px-4 py-3 text-xs font-semibold tracking-wide text-slate-700 uppercase">
                      {c.label}
                    </th>
                  ))}
                  <th className="px-4 py-3 text-right text-xs font-semibold tracking-wide text-slate-700 uppercase">
                    Amount
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-semibold tracking-wide text-slate-700 uppercase">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {rows.map((row, index) => (
                  <tr key={index} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm font-medium text-brand-700">{row.date}</td>
                    {visibleCustomizableColumns.map((c) => renderSupplierCell(row, c.key))}
                    <td className="px-4 py-3 text-right text-sm text-slate-700">{row.amount}</td>
                    <td className="px-4 py-3 text-right">
                      <RowActionsMenu actions={[{ label: "Print", icon: Printer, onClick: () => window.print() }]} />
                    </td>
                  </tr>
                ))}
                {rows.length === 0 && (
                  <tr>
                    <td colSpan={9}>
                      <div className="flex flex-col items-center justify-center gap-3 py-16">
                        <EmptyStateIllustration className="h-28 w-32" />
                        <p className="text-sm text-gray-400">No data</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {rows.length > 0 && (
            <div className="mt-3 flex items-center justify-between text-sm text-slate-600">
              <span>
                1-{rows.length} ( Total: {rows.length} )
              </span>
              <div className="flex items-center gap-1">
                <button type="button" disabled className="rounded-md px-3 py-1.5 text-gray-300">
                  Prev
                </button>
                <span className="rounded-md bg-brand-100 px-3 py-1.5 font-semibold text-brand-800">1</span>
                <button type="button" disabled className="rounded-md px-3 py-1.5 text-gray-300">
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {showCustomize && (
        <CustomizeColumnsPanel
          title="Customize"
          columns={CUSTOMIZABLE_COLUMNS}
          visibility={visibility}
          order={columnOrder}
          onToggle={toggleColumn}
          onReorder={setColumnOrder}
          onReset={() => {
            setVisibility(DEFAULT_VISIBILITY);
            setColumnOrder(CUSTOMIZABLE_COLUMNS.map((c) => c.key));
          }}
          onClose={() => setShowCustomize(false)}
          onSave={() => setShowCustomize(false)}
        />
      )}

      {showEdit && supplier && (
        <AddSupplierModal
          initial={supplier}
          onCancel={() => setShowEdit(false)}
          onSaved={() => {
            setShowEdit(false);
            refresh();
          }}
        />
      )}
    </div>
  );
}
