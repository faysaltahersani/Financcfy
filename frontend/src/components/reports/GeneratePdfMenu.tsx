"use client";

import { useState } from "react";
import { ChevronDown, LayoutGrid } from "lucide-react";
import CustomizeColumnsPanel, { type ColumnDef } from "@/components/ui/CustomizeColumnsPanel";

export type ReportRow = Record<string, string | number>;

/**
 * Shared "Generate PDF" dropdown + "Customize" button for every report page.
 * `columns`/`rows` describe whatever is currently displayed in that page's preview
 * table (post-filtering), so Download CSV and the Customize column toggles always
 * reflect the real, on-screen report rather than the full unfiltered dataset.
 */
export default function GeneratePdfMenu({
  columns,
  rows,
  fileName = "report",
}: {
  columns: ColumnDef<string>[];
  rows: ReportRow[];
  fileName?: string;
}) {
  const [open, setOpen] = useState(false);
  const [showCustomize, setShowCustomize] = useState(false);
  const [visibility, setVisibility] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(columns.map((c) => [c.key, true]))
  );

  const handleGeneratePdf = () => {
    setOpen(false);
    window.print();
  };

  const handleDownloadCsv = () => {
    setOpen(false);
    const activeColumns = columns.filter((c) => visibility[c.key] ?? true);
    const exportColumns = activeColumns.length > 0 ? activeColumns : columns;

    const escapeCell = (value: string | number) => `"${String(value).replace(/"/g, '""')}"`;
    const header = exportColumns.map((c) => escapeCell(c.label)).join(",");
    const body = rows.map((row) => exportColumns.map((c) => escapeCell(row[c.key] ?? "")).join(","));
    const csv = [header, ...body].join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${fileName}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex items-center gap-3">
      <div className="relative">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="flex h-10 items-center gap-1.5 rounded-md bg-brand-700 pl-4 pr-3 text-sm font-medium text-white hover:bg-brand-800"
        >
          Generate PDF
          <ChevronDown className="h-4 w-4" />
        </button>

        {open && (
          <>
            <button
              type="button"
              aria-label="Close menu"
              onClick={() => setOpen(false)}
              className="fixed inset-0 z-10 cursor-default"
            />
            <div className="absolute right-0 z-20 mt-1 w-44 overflow-hidden rounded-md border border-gray-200 bg-white py-1 shadow-lg">
              <button
                type="button"
                onClick={handleGeneratePdf}
                className="block w-full px-4 py-2 text-left text-sm text-slate-700 hover:bg-gray-50"
              >
                Generate PDF
              </button>
              <button
                type="button"
                onClick={handleDownloadCsv}
                className="block w-full px-4 py-2 text-left text-sm text-slate-700 hover:bg-gray-50"
              >
                Download CSV
              </button>
            </div>
          </>
        )}
      </div>

      <button
        type="button"
        onClick={() => setShowCustomize(true)}
        className="flex h-10 items-center gap-1.5 rounded-md bg-brand-700 px-4 text-sm font-medium text-white hover:bg-brand-800"
      >
        <LayoutGrid className="h-4 w-4" />
        Customize
      </button>

      {showCustomize && (
        <CustomizeColumnsPanel
          title="Customize export columns"
          columns={columns}
          visibility={visibility}
          onToggle={(key) => setVisibility((prev) => ({ ...prev, [key]: !prev[key] }))}
          onReset={() => setVisibility(Object.fromEntries(columns.map((c) => [c.key, true])))}
          onClose={() => setShowCustomize(false)}
          onSave={() => setShowCustomize(false)}
        />
      )}
    </div>
  );
}
