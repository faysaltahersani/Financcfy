"use client";

import { useState, type DragEvent } from "react";
import { FileText, UploadCloud, X } from "lucide-react";
import { todayDDMMYYYY, useBulkEntriesStore } from "@/components/transactions/bulkEntriesLog";

function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function downloadSampleCsv(headers: string[], row: string[], filename: string) {
  const csv = [headers, row].map((r) => r.join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

/** Minimal CSV parser: splits on newlines then commas. No quoted-field support, by design. */
function parseCsv(text: string): { headers: string[]; rows: string[][] } {
  const lines = text.split(/\r\n|\r|\n/).filter((line) => line.trim().length > 0);
  if (lines.length === 0) return { headers: [], rows: [] };
  const [headerLine, ...rowLines] = lines;
  const headers = headerLine.split(",").map((h) => h.trim());
  const rows = rowLines.map((line) => line.split(",").map((cell) => cell.trim()));
  return { headers, rows };
}

/**
 * Shared bulk-import modal reused across every "Add bulk entry" option. Lets the
 * user drop or pick a CSV, parses it client-side, and shows a real preview of what
 * was parsed. There's no backend to persist rows into, so "Import" honestly reports
 * the parsed row count rather than pretending the data was written anywhere.
 */
export default function BulkImportModal({
  title,
  sampleHeaders,
  sampleRow,
  onClose,
}: {
  title: string;
  sampleHeaders: string[];
  sampleRow: string[];
  onClose: () => void;
}) {
  const { setItems: setBulkEntries } = useBulkEntriesStore();
  const [fileName, setFileName] = useState<string | null>(null);
  const [parsed, setParsed] = useState<{ headers: string[]; rows: string[][] } | null>(null);
  const [imported, setImported] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFile = (file: File) => {
    setError(null);
    setImported(null);
    setFileName(file.name);
    setParsed(null);

    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result ?? "");
      const result = parseCsv(text);
      if (result.rows.length === 0) {
        setError("No data rows found in this file.");
      }
      setParsed(result);
    };
    reader.onerror = () => setError("Could not read this file.");
    reader.readAsText(file);
  };

  const handleDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    const file = event.dataTransfer.files?.[0];
    if (file) handleFile(file);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4 py-8">
      <div className="flex max-h-full w-full max-w-2xl flex-col overflow-hidden rounded-lg bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
          <h2 className="text-lg font-bold text-slate-900">Import {title.toLowerCase()}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-7 w-7 items-center justify-center rounded-full bg-rose-50 text-rose-500 hover:bg-rose-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          <label
            onDragOver={(event) => event.preventDefault()}
            onDrop={handleDrop}
            className="flex h-28 w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-gray-300 bg-white text-center transition-colors hover:border-brand-500 hover:bg-brand-100/30"
          >
            <input
              type="file"
              accept=".csv"
              className="sr-only"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) handleFile(file);
              }}
            />
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-100 text-brand-700">
              <UploadCloud className="h-4 w-4" />
            </span>
            <span className="text-sm text-slate-500">Click or drag/drop a CSV file to upload</span>
          </label>

          <p className="mt-3 text-sm text-slate-500">
            Need a starting point?{" "}
            <button
              type="button"
              onClick={() => downloadSampleCsv(sampleHeaders, sampleRow, `sample-${slugify(title)}.csv`)}
              className="text-brand-700 underline underline-offset-2 hover:text-brand-800"
            >
              Download a sample CSV
            </button>
            .
          </p>

          {fileName && (
            <div className="mt-4 flex items-center gap-3 rounded-lg border border-gray-200 bg-white px-4 py-3">
              <FileText className="h-5 w-5 shrink-0 text-brand-700" />
              <span className="truncate text-sm font-medium text-slate-700">{fileName}</span>
            </div>
          )}

          {error && <p className="mt-3 text-sm text-rose-500">{error}</p>}

          {parsed && parsed.rows.length > 0 && (
            <div className="mt-4">
              <p className="text-sm font-semibold text-slate-700">
                Preview ({parsed.rows.length} row{parsed.rows.length === 1 ? "" : "s"})
              </p>
              <div className="mt-2 overflow-x-auto rounded-md border border-gray-200">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="bg-table-head">
                      {parsed.headers.map((header, index) => (
                        <th
                          key={`${header}-${index}`}
                          className="whitespace-nowrap px-3 py-2 text-xs font-semibold text-slate-700 uppercase"
                        >
                          {header}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {parsed.rows.slice(0, 10).map((row, rowIndex) => (
                      <tr key={rowIndex}>
                        {parsed.headers.map((_, cellIndex) => (
                          <td key={cellIndex} className="whitespace-nowrap px-3 py-2 text-slate-600">
                            {row[cellIndex] ?? ""}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {parsed.rows.length > 10 && (
                <p className="mt-1 text-xs text-gray-400">Showing the first 10 of {parsed.rows.length} rows.</p>
              )}
            </div>
          )}

          {imported != null && (
            <p className="mt-4 rounded-md bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
              Imported {imported} row{imported === 1 ? "" : "s"} from {fileName}.
            </p>
          )}
        </div>

        <div className="flex justify-end gap-3 border-t border-gray-200 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-gray-300 bg-white px-5 py-2 text-sm font-medium text-slate-700 hover:bg-gray-50"
          >
            {imported != null ? "Close" : "Cancel"}
          </button>
          <button
            type="button"
            disabled={!parsed || parsed.rows.length === 0 || imported != null}
            onClick={() => {
              const rowCount = parsed?.rows.length ?? 0;
              setImported(rowCount);
              setBulkEntries((prev) => [
                {
                  id: `bulk-${Date.now()}-${Math.round(Math.random() * 1000)}`,
                  date: todayDDMMYYYY(),
                  type: title,
                  fileName: fileName ?? "unknown.csv",
                  rowCount,
                  status: "Imported",
                },
                ...prev,
              ]);
            }}
            className="rounded-md bg-brand-700 px-5 py-2 text-sm font-medium text-white hover:bg-brand-800 disabled:cursor-not-allowed disabled:bg-gray-300"
          >
            Import
          </button>
        </div>
      </div>
    </div>
  );
}
