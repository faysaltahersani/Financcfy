"use client";

import { useState } from "react";
import { Pencil, Play, Plus, Repeat, Trash2, X } from "lucide-react";
import RowActionsMenu from "@/components/ui/RowActionsMenu";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import Toggle from "@/components/ui/Toggle";
import { usePagination } from "@/lib/usePagination";

type Frequency = "Weekly" | "Monthly" | "Yearly";
const FREQUENCIES: Frequency[] = ["Weekly", "Monthly", "Yearly"];

type RecurringRow = {
  id: string;
  name: string;
  customer: string;
  amount: number;
  frequency: Frequency;
  nextDate: string;
  active: boolean;
};

const SEED_RECURRINGS: RecurringRow[] = [
  {
    id: "rec-1",
    name: "Monthly retainer",
    customer: "istiyak hossain",
    amount: 15000,
    frequency: "Monthly",
    nextDate: "01/06/2026",
    active: true,
  },
  {
    id: "rec-2",
    name: "Annual support contract",
    customer: "Tanjid",
    amount: 60000,
    frequency: "Yearly",
    nextDate: "15/01/2027",
    active: false,
  },
];

function money(n: number) {
  return `BDT ${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function RecurringModal({
  customers,
  initial,
  onCancel,
  onSave,
}: {
  customers: string[];
  initial?: RecurringRow;
  onCancel: () => void;
  onSave: (row: RecurringRow) => void;
}) {
  const isEdit = Boolean(initial);
  const [name, setName] = useState(initial?.name ?? "");
  const [customer, setCustomer] = useState(initial?.customer ?? customers[0] ?? "");
  const [amount, setAmount] = useState(initial?.amount != null ? String(initial.amount) : "");
  const [frequency, setFrequency] = useState<Frequency>(initial?.frequency ?? "Monthly");
  const [nextDate, setNextDate] = useState(() => {
    const m = initial?.nextDate?.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
    return m ? `${m[3]}-${m[2]}-${m[1]}` : new Date().toISOString().slice(0, 10);
  });
  const [error, setError] = useState<string | null>(null);

  const handleSave = () => {
    const amountNum = Number(amount);
    if (!name.trim() || !customer.trim()) {
      setError("Template name and customer are required.");
      return;
    }
    if (!amountNum || amountNum <= 0) {
      setError("Enter an amount greater than zero.");
      return;
    }
    const [y, m, d] = nextDate.split("-");
    onSave({
      id: initial?.id ?? `rec-${Date.now()}`,
      name: name.trim(),
      customer,
      amount: amountNum,
      frequency,
      nextDate: y && m && d ? `${d}/${m}/${y}` : initial?.nextDate ?? "",
      active: initial?.active ?? true,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4">
      <div className="w-full max-w-md rounded-lg bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
          <h2 className="text-lg font-bold text-slate-900">{isEdit ? "Edit recurring invoice" : "New recurring invoice"}</h2>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close"
            className="flex h-7 w-7 items-center justify-center rounded-full bg-rose-50 text-rose-500 hover:bg-rose-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="flex flex-col gap-4 px-6 py-5">
          <label className="flex flex-col gap-1.5 text-sm text-slate-700">
            Template name<span className="text-rose-500">*</span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Monthly retainer"
              className="h-10 rounded-md border border-gray-300 bg-white px-3 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
            />
          </label>
          <label className="flex flex-col gap-1.5 text-sm text-slate-700">
            Customer<span className="text-rose-500">*</span>
            {customers.length > 0 ? (
              <select
                value={customer}
                onChange={(e) => setCustomer(e.target.value)}
                className="h-10 rounded-md border border-gray-300 bg-white px-3 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
              >
                {customers.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            ) : (
              <input
                value={customer}
                onChange={(e) => setCustomer(e.target.value)}
                className="h-10 rounded-md border border-gray-300 bg-white px-3 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
              />
            )}
          </label>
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
              Frequency
              <select
                value={frequency}
                onChange={(e) => setFrequency(e.target.value as Frequency)}
                className="h-10 rounded-md border border-gray-300 bg-white px-3 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
              >
                {FREQUENCIES.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <label className="flex flex-col gap-1.5 text-sm text-slate-700">
            Next invoice date
            <input
              type="date"
              value={nextDate}
              onChange={(e) => setNextDate(e.target.value)}
              className="h-10 rounded-md border border-gray-300 bg-white px-3 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
            />
          </label>
        </div>
        {error && <p className="px-6 text-sm text-rose-500">{error}</p>}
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

export default function RecurringsList({ customers }: { customers: string[] }) {
  const [rows, setRows] = useState<RecurringRow[]>(SEED_RECURRINGS);
  const [showAdd, setShowAdd] = useState(false);
  const [editing, setEditing] = useState<RecurringRow | null>(null);
  const [deleting, setDeleting] = useState<RecurringRow | null>(null);
  const [ranNotice, setRanNotice] = useState<string | null>(null);

  const { paged, page, canPrev, canNext, prev, next, rangeLabel } = usePagination(rows, 10);

  const handleSave = (row: RecurringRow) => {
    setRows((prev) => {
      const exists = prev.some((r) => r.id === row.id);
      return exists ? prev.map((r) => (r.id === row.id ? row : r)) : [row, ...prev];
    });
    setShowAdd(false);
    setEditing(null);
  };

  return (
    <div className="flex flex-1 flex-col gap-4 bg-gray-50 px-8 py-6">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500">
          Automatically generate a new invoice for a customer on a recurring schedule.
        </p>
        <button
          type="button"
          onClick={() => setShowAdd(true)}
          className="flex h-10 items-center gap-1.5 rounded-md bg-brand-700 px-4 text-sm font-medium text-white hover:bg-brand-800"
        >
          <Plus className="h-4 w-4" />
          New recurring invoice
        </button>
      </div>

      {ranNotice && (
        <p className="rounded-md bg-emerald-50 px-4 py-2 text-sm text-emerald-700">{ranNotice}</p>
      )}

      <div className="overflow-x-auto overflow-hidden rounded-lg border border-gray-200 bg-white">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="bg-table-head">
              <th className="px-4 py-3 text-xs font-semibold tracking-wide text-slate-700 uppercase">Template</th>
              <th className="px-4 py-3 text-xs font-semibold tracking-wide text-slate-700 uppercase">Customer</th>
              <th className="px-4 py-3 text-right text-xs font-semibold tracking-wide text-slate-700 uppercase">
                Amount
              </th>
              <th className="px-4 py-3 text-xs font-semibold tracking-wide text-slate-700 uppercase">Frequency</th>
              <th className="px-4 py-3 text-xs font-semibold tracking-wide text-slate-700 uppercase">Next invoice</th>
              <th className="px-4 py-3 text-xs font-semibold tracking-wide text-slate-700 uppercase">Active</th>
              <th className="px-4 py-3 text-right text-xs font-semibold tracking-wide text-slate-700 uppercase">
                Action
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {paged.map((row) => (
              <tr key={row.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 text-sm font-medium text-brand-700">
                  <span className="inline-flex items-center gap-1.5">
                    <Repeat className="h-3.5 w-3.5 text-gray-400" />
                    {row.name}
                  </span>
                </td>
                <td className="px-4 py-3 text-sm text-slate-700">{row.customer}</td>
                <td className="px-4 py-3 text-right text-sm text-slate-700">{money(row.amount)}</td>
                <td className="px-4 py-3 text-sm text-slate-700">{row.frequency}</td>
                <td className="px-4 py-3 text-sm text-slate-700">{row.nextDate}</td>
                <td className="px-4 py-3">
                  <Toggle
                    checked={row.active}
                    onChange={() =>
                      setRows((prev) => prev.map((r) => (r.id === row.id ? { ...r, active: !r.active } : r)))
                    }
                    label={`Toggle ${row.name}`}
                  />
                </td>
                <td className="px-4 py-3 text-right">
                  <RowActionsMenu
                    actions={[
                      {
                        label: "Run now",
                        icon: Play,
                        onClick: () =>
                          setRanNotice(`Generated a new invoice for ${row.customer} from "${row.name}".`),
                      },
                      { label: "Edit", icon: Pencil, onClick: () => setEditing(row) },
                      { label: "Delete", icon: Trash2, tone: "danger", onClick: () => setDeleting(row) },
                    ]}
                  />
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-16 text-center text-sm text-gray-400">
                  No recurring invoices yet.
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

      {showAdd && <RecurringModal customers={customers} onCancel={() => setShowAdd(false)} onSave={handleSave} />}
      {editing && (
        <RecurringModal
          customers={customers}
          initial={editing}
          onCancel={() => setEditing(null)}
          onSave={handleSave}
        />
      )}
      {deleting && (
        <ConfirmDialog
          title={`Delete "${deleting.name}"?`}
          message="This will permanently remove this recurring invoice template. This action cannot be undone."
          confirmLabel="Delete"
          onConfirm={() => {
            setRows((prev) => prev.filter((r) => r.id !== deleting.id));
            setDeleting(null);
          }}
          onCancel={() => setDeleting(null)}
        />
      )}
    </div>
  );
}
