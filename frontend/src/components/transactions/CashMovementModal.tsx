"use client";

import { useId, useState } from "react";
import { X } from "lucide-react";
import type { CashBookRow } from "@/components/dashboard/CashBookContext";
import {
  MAIN_CASH_BOOK_SLUG,
  MOVEMENT_LABELS,
  NEEDS_APPROVAL,
  type CashMovement,
  type MovementKind,
} from "@/components/transactions/movements";

function todayDDMMYYYY() {
  const d = new Date();
  return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`;
}

export default function CashMovementModal({
  kind,
  cashBookSlug,
  cashBooks,
  initial,
  onCancel,
  onSave,
}: {
  kind: MovementKind;
  /** The book currently being viewed -- used as the default cash book. */
  cashBookSlug: string;
  cashBooks: CashBookRow[];
  initial?: CashMovement;
  onCancel: () => void;
  onSave: (movement: CashMovement) => void;
}) {
  const isEdit = Boolean(initial);
  const isTransfer = kind === "cash-transfer";
  const isMovement = kind === "cash-in" || kind === "cash-out";
  const dateId = useId();
  const amountId = useId();

  const [date, setDate] = useState(initial?.date ?? todayDDMMYYYY());
  const [fromBook, setFromBook] = useState(initial?.cashBookSlug ?? cashBookSlug);
  const [toBook, setToBook] = useState(initial?.toCashBookSlug ?? "");
  const [amount, setAmount] = useState(initial?.amount != null ? String(initial.amount) : "");
  const [category, setCategory] = useState(initial?.category ?? "");
  const [requestedBy, setRequestedBy] = useState(initial?.requestedBy ?? "Md Tanzil Ul Raheem");
  const [reason, setReason] = useState(initial?.reason ?? "");
  const [note, setNote] = useState(initial?.note ?? "");
  const [error, setError] = useState<string | null>(null);

  const handleSave = () => {
    const amountNum = Number(amount);
    if (!amountNum || amountNum <= 0) {
      setError("Enter an amount greater than zero.");
      return;
    }
    if (isTransfer && (!toBook || toBook === fromBook)) {
      setError("Choose a destination cash book different from the source.");
      return;
    }
    onSave({
      id: initial?.id ?? `m-${Date.now()}-${Math.round(Math.random() * 1000)}`,
      kind,
      date,
      cashBookSlug: fromBook,
      toCashBookSlug: isTransfer ? toBook : undefined,
      amount: amountNum,
      category: isMovement ? category.trim() || undefined : undefined,
      requestedBy: !isTransfer && !isMovement ? requestedBy.trim() || undefined : undefined,
      reason: !isTransfer && !isMovement ? reason.trim() || undefined : undefined,
      note: note.trim() || undefined,
      status: initial?.status ?? (NEEDS_APPROVAL[kind] ? "Pending" : "Completed"),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4">
      <div className="w-full max-w-lg rounded-lg bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
          <h2 className="text-lg font-bold text-slate-900">
            {isEdit ? "Edit" : "New"} {MOVEMENT_LABELS[kind].toLowerCase()}
          </h2>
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
          <div className="grid grid-cols-2 gap-4">
            <label htmlFor={dateId} className="flex flex-col gap-1.5 text-sm text-slate-700">
              Date
              <input
                id={dateId}
                type="date"
                value={date.split("/").reverse().join("-")}
                onChange={(e) => {
                  const [y, m, d] = e.target.value.split("-");
                  if (y && m && d) setDate(`${d}/${m}/${y}`);
                }}
                className="h-10 rounded-md border border-gray-300 bg-white px-3 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
              />
            </label>
            <label htmlFor={amountId} className="flex flex-col gap-1.5 text-sm text-slate-700">
              Amount<span className="text-rose-500">*</span>
              <input
                id={amountId}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                inputMode="decimal"
                className="h-10 rounded-md border border-gray-300 bg-white px-3 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
              />
            </label>
          </div>

          <label className="flex flex-col gap-1.5 text-sm text-slate-700">
            {isTransfer ? "From cash book" : "Cash book"}
            <select
              value={fromBook}
              onChange={(e) => setFromBook(e.target.value)}
              className="h-10 rounded-md border border-gray-300 bg-white px-3 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
            >
              {cashBooks.map((b) => (
                <option key={b.slug ?? "main"} value={b.slug ?? MAIN_CASH_BOOK_SLUG}>
                  {b.name}
                </option>
              ))}
            </select>
          </label>

          {isTransfer && (
            <label className="flex flex-col gap-1.5 text-sm text-slate-700">
              To cash book<span className="text-rose-500">*</span>
              <select
                value={toBook}
                onChange={(e) => setToBook(e.target.value)}
                className="h-10 rounded-md border border-gray-300 bg-white px-3 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
              >
                <option value="" disabled>
                  Select...
                </option>
                {cashBooks
                  .filter((b) => (b.slug ?? MAIN_CASH_BOOK_SLUG) !== fromBook)
                  .map((b) => (
                    <option key={b.slug ?? "main"} value={b.slug ?? MAIN_CASH_BOOK_SLUG}>
                      {b.name}
                    </option>
                  ))}
              </select>
            </label>
          )}

          {isMovement && (
            <label className="flex flex-col gap-1.5 text-sm text-slate-700">
              Category
              <input
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder={kind === "cash-in" ? "e.g. Miscellaneous income" : "e.g. Office supplies"}
                className="h-10 rounded-md border border-gray-300 bg-white px-3 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
              />
            </label>
          )}

          {!isTransfer && !isMovement && (
            <>
              <label className="flex flex-col gap-1.5 text-sm text-slate-700">
                Requested by
                <input
                  value={requestedBy}
                  onChange={(e) => setRequestedBy(e.target.value)}
                  className="h-10 rounded-md border border-gray-300 bg-white px-3 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
                />
              </label>
              <label className="flex flex-col gap-1.5 text-sm text-slate-700">
                Reason
                <input
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="What is this for?"
                  className="h-10 rounded-md border border-gray-300 bg-white px-3 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
                />
              </label>
            </>
          )}

          <label className="flex flex-col gap-1.5 text-sm text-slate-700">
            Note
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={2}
              className="resize-none rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
            />
          </label>

          {NEEDS_APPROVAL[kind] && !isEdit && (
            <p className="rounded-md bg-amber-50 px-3 py-2 text-xs text-amber-700">
              This will be created as <b>Pending</b> until it&apos;s approved or rejected.
            </p>
          )}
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
