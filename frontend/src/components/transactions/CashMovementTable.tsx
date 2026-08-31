"use client";

import { useState } from "react";
import { Check, Pencil, Plus, RefreshCw, Trash2, X as XIcon } from "lucide-react";
import Pill, { type PillTone } from "@/components/ui/Pill";
import RowActionsMenu from "@/components/ui/RowActionsMenu";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { usePagination } from "@/lib/usePagination";
import type { CashBookRow } from "@/components/dashboard/CashBookContext";
import {
  detailLine,
  MAIN_CASH_BOOK_SLUG,
  money,
  MOVEMENT_LABELS,
  NEEDS_APPROVAL,
  type CashMovement,
  type MovementKind,
  type MovementStatus,
} from "@/components/transactions/movements";
import CashMovementModal from "@/components/transactions/CashMovementModal";

const STATUS_TONE: Record<MovementStatus, PillTone> = {
  Completed: "success",
  Pending: "warning",
  Approved: "success",
  Rejected: "danger",
};

export default function CashMovementTable({
  kind,
  cashBookSlug,
  cashBooks,
  movements,
  onChange,
}: {
  kind: MovementKind;
  cashBookSlug: string;
  cashBooks: CashBookRow[];
  movements: CashMovement[];
  onChange: (next: CashMovement[]) => void;
}) {
  const [statusFilter, setStatusFilter] = useState<"all" | MovementStatus>("all");
  const [showAdd, setShowAdd] = useState(false);
  const [editing, setEditing] = useState<CashMovement | null>(null);
  const [deleting, setDeleting] = useState<CashMovement | null>(null);

  const nameOf = (slug: string) =>
    cashBooks.find((b) => (b.slug ?? MAIN_CASH_BOOK_SLUG) === slug)?.name ?? slug;

  const rows = movements
    .filter((m) => m.kind === kind)
    .filter((m) => statusFilter === "all" || m.status === statusFilter)
    .sort((a, b) => b.date.split("/").reverse().join("").localeCompare(a.date.split("/").reverse().join("")));

  const { paged, page, canPrev, canNext, prev, next, rangeLabel } = usePagination(rows, 10);

  const statusOptions: MovementStatus[] = NEEDS_APPROVAL[kind] ? ["Pending", "Approved", "Rejected"] : ["Completed"];

  const setStatus = (m: CashMovement, status: MovementStatus) =>
    onChange(movements.map((x) => (x.id === m.id ? { ...x, status } : x)));

  const handleSave = (m: CashMovement) => {
    const exists = movements.some((x) => x.id === m.id);
    onChange(exists ? movements.map((x) => (x.id === m.id ? m : x)) : [m, ...movements]);
    setShowAdd(false);
    setEditing(null);
  };

  return (
    <div className="flex flex-1 flex-col gap-4 bg-gray-50 px-8 py-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-wrap items-end gap-3">
          <label className="flex flex-col gap-1.5">
            <span className="text-sm text-slate-700">Status</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as "all" | MovementStatus)}
              className="h-10 w-40 appearance-none rounded-md border border-gray-300 bg-white px-3 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
            >
              <option value="all">All statuses</option>
              {statusOptions.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            onClick={() => setStatusFilter("all")}
            className="flex h-10 items-center gap-2 rounded-full border border-gray-300 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-gray-50"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>

        <button
          type="button"
          onClick={() => setShowAdd(true)}
          className="flex h-10 items-center gap-1.5 rounded-md bg-brand-700 px-4 text-sm font-medium text-white hover:bg-brand-800"
        >
          <Plus className="h-4 w-4" />
          New {MOVEMENT_LABELS[kind].toLowerCase()}
        </button>
      </div>

      <div className="overflow-x-auto overflow-hidden rounded-lg border border-gray-200 bg-white">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="bg-table-head">
              <th className="px-4 py-3 text-xs font-semibold tracking-wide text-slate-700 uppercase">Date</th>
              <th className="px-4 py-3 text-xs font-semibold tracking-wide text-slate-700 uppercase">Cash book</th>
              <th className="px-4 py-3 text-xs font-semibold tracking-wide text-slate-700 uppercase">Details</th>
              <th className="px-4 py-3 text-right text-xs font-semibold tracking-wide text-slate-700 uppercase">
                Amount
              </th>
              <th className="px-4 py-3 text-xs font-semibold tracking-wide text-slate-700 uppercase">Status</th>
              <th className="px-4 py-3 text-right text-xs font-semibold tracking-wide text-slate-700 uppercase">
                Action
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {paged.map((m) => (
              <tr key={m.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 text-sm font-medium text-brand-700">{m.date}</td>
                <td className="px-4 py-3 text-sm text-slate-700">{nameOf(m.cashBookSlug)}</td>
                <td className="px-4 py-3 text-sm text-slate-700">{detailLine(m, nameOf)}</td>
                <td className="px-4 py-3 text-right text-sm text-slate-700">{money(m.amount)}</td>
                <td className="px-4 py-3">
                  <Pill tone={STATUS_TONE[m.status]}>{m.status}</Pill>
                </td>
                <td className="px-4 py-3 text-right">
                  <RowActionsMenu
                    actions={[
                      ...(m.status === "Pending"
                        ? [
                            { label: "Approve", icon: Check, onClick: () => setStatus(m, "Approved") },
                            {
                              label: "Reject",
                              icon: XIcon,
                              tone: "danger" as const,
                              onClick: () => setStatus(m, "Rejected"),
                            },
                          ]
                        : []),
                      { label: "Edit", icon: Pencil, onClick: () => setEditing(m) },
                      { label: "Delete", icon: Trash2, tone: "danger" as const, onClick: () => setDeleting(m) },
                    ]}
                  />
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-sm text-gray-400">
                  No {MOVEMENT_LABELS[kind].toLowerCase()} records
                  {statusFilter !== "all" ? ` with status “${statusFilter}”` : ""}.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {rows.length > 0 && (
        <div className="flex items-center justify-between text-sm text-slate-600">
          <span>{rangeLabel}</span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={!canPrev}
              onClick={prev}
              className="rounded-md px-3 py-1.5 disabled:text-gray-300 enabled:text-slate-700 enabled:hover:bg-gray-100"
            >
              Prev
            </button>
            <span className="rounded-md bg-brand-100 px-3 py-1.5 font-semibold text-brand-800">{page}</span>
            <button
              type="button"
              disabled={!canNext}
              onClick={next}
              className="rounded-md px-3 py-1.5 disabled:text-gray-300 enabled:text-slate-700 enabled:hover:bg-gray-100"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {showAdd && (
        <CashMovementModal
          kind={kind}
          cashBookSlug={cashBookSlug}
          cashBooks={cashBooks}
          onCancel={() => setShowAdd(false)}
          onSave={handleSave}
        />
      )}
      {editing && (
        <CashMovementModal
          kind={kind}
          cashBookSlug={cashBookSlug}
          cashBooks={cashBooks}
          initial={editing}
          onCancel={() => setEditing(null)}
          onSave={handleSave}
        />
      )}
      {deleting && (
        <ConfirmDialog
          title={`Delete this ${MOVEMENT_LABELS[kind].toLowerCase()}?`}
          message="This will permanently remove this record. This action cannot be undone."
          confirmLabel="Delete"
          onConfirm={() => {
            onChange(movements.filter((x) => x.id !== deleting.id));
            setDeleting(null);
          }}
          onCancel={() => setDeleting(null)}
        />
      )}
    </div>
  );
}
