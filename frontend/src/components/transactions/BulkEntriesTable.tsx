"use client";

import { useState } from "react";
import Link from "next/link";
import { Search, Trash2, UploadCloud } from "lucide-react";
import Pill from "@/components/ui/Pill";
import RowActionsMenu from "@/components/ui/RowActionsMenu";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { usePagination } from "@/lib/usePagination";
import { useBulkEntriesStore, type BulkEntryLogItem } from "@/components/transactions/bulkEntriesLog";

export default function BulkEntriesTable() {
  const { items, setItems } = useBulkEntriesStore();
  const [search, setSearch] = useState("");
  const [deleting, setDeleting] = useState<BulkEntryLogItem | null>(null);

  const rows = items.filter(
    (i) => i.type.toLowerCase().includes(search.toLowerCase()) || i.fileName.toLowerCase().includes(search.toLowerCase())
  );
  const { paged, page, canPrev, canNext, prev, next, rangeLabel } = usePagination(rows, 10);

  return (
    <div className="flex flex-1 flex-col gap-4 bg-gray-50 px-8 py-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by type or file name"
            className="h-10 w-64 rounded-md border border-gray-300 bg-white pl-9 pr-3 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
          />
        </div>
        <Link
          href="/add-bulk-entry"
          className="flex h-10 items-center gap-1.5 rounded-md bg-brand-700 px-4 text-sm font-medium text-white hover:bg-brand-800"
        >
          <UploadCloud className="h-4 w-4" />
          New import
        </Link>
      </div>

      <div className="overflow-x-auto overflow-hidden rounded-lg border border-gray-200 bg-white">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="bg-table-head">
              <th className="px-4 py-3 text-xs font-semibold tracking-wide text-slate-700 uppercase">Date</th>
              <th className="px-4 py-3 text-xs font-semibold tracking-wide text-slate-700 uppercase">Type</th>
              <th className="px-4 py-3 text-xs font-semibold tracking-wide text-slate-700 uppercase">File</th>
              <th className="px-4 py-3 text-right text-xs font-semibold tracking-wide text-slate-700 uppercase">
                Rows
              </th>
              <th className="px-4 py-3 text-xs font-semibold tracking-wide text-slate-700 uppercase">Status</th>
              <th className="px-4 py-3 text-right text-xs font-semibold tracking-wide text-slate-700 uppercase">
                Action
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {paged.map((entry) => (
              <tr key={entry.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 text-sm font-medium text-brand-700">{entry.date}</td>
                <td className="px-4 py-3 text-sm text-slate-700">{entry.type}</td>
                <td className="px-4 py-3 text-sm text-slate-700">{entry.fileName}</td>
                <td className="px-4 py-3 text-right text-sm text-slate-700">{entry.rowCount}</td>
                <td className="px-4 py-3">
                  <Pill tone={entry.status === "Imported" ? "success" : "danger"}>{entry.status}</Pill>
                </td>
                <td className="px-4 py-3 text-right">
                  <RowActionsMenu
                    actions={[
                      {
                        label: "Remove from log",
                        icon: Trash2,
                        tone: "danger",
                        onClick: () => setDeleting(entry),
                      },
                    ]}
                  />
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-sm text-gray-400">
                  {items.length === 0 ? "No imports yet." : `No imports match "${search}".`}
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

      {deleting && (
        <ConfirmDialog
          title="Remove this import from the log?"
          message="This only removes the log entry -- it does not undo the import."
          confirmLabel="Remove"
          onConfirm={() => {
            setItems((prev) => prev.filter((x) => x.id !== deleting.id));
            setDeleting(null);
          }}
          onCancel={() => setDeleting(null)}
        />
      )}
    </div>
  );
}
