"use client";

import { ChevronDown, ChevronUp, X } from "lucide-react";

export type ColumnDef<K extends string> = { key: K; label: string };

/** Arranges `columns` per `order` (a list of keys). Falls back to `columns`'
 * declared order when `order` is omitted, and appends any column missing
 * from `order` (e.g. one added after `order` was captured) at the end so it
 * is never silently dropped. */
export function orderColumnDefs<K extends string>(columns: ColumnDef<K>[], order?: K[]): ColumnDef<K>[] {
  if (!order) return columns;
  const byKey = new Map(columns.map((c) => [c.key, c] as const));
  const ordered = order.map((key) => byKey.get(key)).filter((c): c is ColumnDef<K> => Boolean(c));
  const missing = columns.filter((c) => !order.includes(c.key));
  return [...ordered, ...missing];
}

export default function CustomizeColumnsPanel<K extends string>({
  title,
  columns,
  visibility,
  order,
  onToggle,
  onReorder,
  onReset,
  onClose,
  onSave,
}: {
  title: string;
  columns: ColumnDef<K>[];
  visibility: Record<K, boolean>;
  /** Current column order (keys). Defaults to `columns`' declared order. */
  order?: K[];
  onToggle: (key: K) => void;
  /** Called with the full reordered key list when a row's up/down arrow is used. */
  onReorder?: (order: K[]) => void;
  onReset: () => void;
  onClose: () => void;
  onSave: () => void;
}) {
  const orderedColumns = orderColumnDefs(columns, order);
  const keyOrder = orderedColumns.map((c) => c.key);

  const move = (index: number, direction: -1 | 1) => {
    if (!onReorder) return;
    const target = index + direction;
    if (target < 0 || target >= keyOrder.length) return;
    const next = [...keyOrder];
    [next[index], next[target]] = [next[target], next[index]];
    onReorder(next);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40">
      <div className="flex h-full w-full max-w-md flex-col bg-white shadow-xl">
        <div className="flex items-center justify-between bg-brand-700 px-6 py-4">
          <h2 className="text-lg font-bold text-white">{title}</h2>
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
          <p className="text-sm font-semibold text-slate-900">Column list</p>
          <p className="mt-0.5 text-sm text-slate-500">
            Use the arrows to reorder columns, and the checkboxes to show or hide them.
          </p>

          <div className="mt-4 flex flex-col gap-3">
            {orderedColumns.map(({ key, label }, index) => (
              <div
                key={key}
                className="flex items-center gap-3 rounded-md border border-gray-200 bg-white px-4 py-3 shadow-sm"
              >
                <div className="flex shrink-0 flex-col">
                  <button
                    type="button"
                    onClick={() => move(index, -1)}
                    disabled={!onReorder || index === 0}
                    aria-label={`Move ${label} up`}
                    className="flex h-3.5 w-4 items-center justify-center text-gray-400 hover:text-brand-700 disabled:cursor-not-allowed disabled:text-gray-200"
                  >
                    <ChevronUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => move(index, 1)}
                    disabled={!onReorder || index === orderedColumns.length - 1}
                    aria-label={`Move ${label} down`}
                    className="flex h-3.5 w-4 items-center justify-center text-gray-400 hover:text-brand-700 disabled:cursor-not-allowed disabled:text-gray-200"
                  >
                    <ChevronDown className="h-3.5 w-3.5" />
                  </button>
                </div>
                <input
                  type="checkbox"
                  checked={visibility[key]}
                  onChange={() => onToggle(key)}
                  className="h-4 w-4 rounded border-gray-300 text-brand-700 focus:ring-brand-600"
                />
                <span className="text-sm text-slate-800">{label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-gray-200 px-6 py-4">
          <button
            type="button"
            onClick={onReset}
            className="rounded-md border border-rose-300 bg-white px-5 py-2 text-sm font-medium text-rose-600 hover:bg-rose-50"
          >
            Reset
          </button>
          <button
            type="button"
            onClick={onSave}
            className="rounded-md bg-brand-700 px-5 py-2 text-sm font-medium text-white hover:bg-brand-800"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}
