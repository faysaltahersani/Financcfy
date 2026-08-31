"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState, type DragEvent } from "react";
import { FileText, UploadCloud } from "lucide-react";
import ImportEmptyIllustration from "@/components/icons/ImportEmptyIllustration";
import { useBankTransactionsStore, todayDDMMYYYY, type BankTransaction } from "@/components/banking/bankTransactions";

const STEPS = [
  { id: 1, title: "Upload file", description: "Choose a CSV file." },
  { id: 2, title: "Match heading", description: "Match headings from your csv file." },
  { id: 3, title: "Preview entries", description: "Preview and edit your data." },
] as const;

const NEXT_LABEL: Record<number, string> = {
  1: "Header matching",
  2: "Preview entries",
  3: "Import",
};

const TARGET_FIELDS = ["Date", "Description", "Contact", "Category", "Spent", "Received"] as const;
type TargetField = (typeof TARGET_FIELDS)[number];
type Mapping = Record<TargetField, string>;

type ParsedCsv = { headers: string[]; rows: string[][] };

function Stepper({ current }: { current: number }) {
  return (
    <ol className="relative mt-8 flex items-start justify-between">
      <div className="pointer-events-none absolute left-0 right-0 top-4 h-px bg-brand-600/30" aria-hidden="true" />
      {STEPS.map((step) => {
        const isFilled = step.id <= current;
        return (
          <li key={step.id} className="relative flex flex-col items-center text-center">
            <span
              className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold ${
                isFilled ? "bg-brand-900 text-white" : "border-2 border-brand-600 bg-white text-brand-700"
              }`}
            >
              {step.id}
            </span>
            <span className="mt-2 w-40 text-sm font-semibold text-slate-900">{step.title}</span>
            <span className="w-40 text-xs text-slate-500">{step.description}</span>
          </li>
        );
      })}
    </ol>
  );
}

function downloadSampleCsv() {
  const rows = [
    ["Date", "Description", "Contact", "Category", "Spent", "Received"],
    ["01/05/2026", "Office rent", "Landlord Co.", "Rent", "25000", ""],
    ["03/05/2026", "Client payment", "Acme Ltd.", "Sales", "", "40000"],
  ];
  const csv = rows.map((row) => row.join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "sample-bank-transactions.csv";
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

/** Minimal CSV parser: splits on newlines then commas. No quoted-field support, by design. */
function parseCsv(text: string): ParsedCsv {
  const lines = text.split(/\r\n|\r|\n/).filter((line) => line.trim().length > 0);
  if (lines.length === 0) return { headers: [], rows: [] };
  const [headerLine, ...rowLines] = lines;
  const headers = headerLine.split(",").map((h) => h.trim());
  const rows = rowLines.map((line) => line.split(",").map((cell) => cell.trim()));
  return { headers, rows };
}

/** Best-effort auto-match: pick the CSV header whose name matches a target field, case-insensitively. */
function autoMatch(headers: string[]): Mapping {
  const find = (target: string) => headers.find((h) => h.toLowerCase() === target.toLowerCase()) ?? "";
  return {
    Date: find("Date"),
    Description: find("Description"),
    Contact: find("Contact"),
    Category: find("Category"),
    Spent: find("Spent"),
    Received: find("Received"),
  };
}

function UploadStep({
  fileName,
  onFileSelected,
}: {
  fileName: string | null;
  onFileSelected: (file: File) => void;
}) {
  const handleDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    const file = event.dataTransfer.files?.[0];
    if (file) onFileSelected(file);
  };

  return (
    <div className="mt-8">
      <h2 className="text-lg font-bold text-slate-900">Upload file</h2>
      <label
        onDragOver={(event) => event.preventDefault()}
        onDrop={handleDrop}
        className="mt-3 flex h-28 max-w-2xl cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-gray-300 bg-white text-center transition-colors hover:border-brand-500 hover:bg-brand-100/30"
      >
        <input
          type="file"
          accept=".csv"
          className="sr-only"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) onFileSelected(file);
          }}
        />
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-100 text-brand-700">
          <UploadCloud className="h-4 w-4" />
        </span>
        <span className="text-sm text-slate-500">Click or drag/drop to upload</span>
      </label>

      <h2 className="mt-8 text-lg font-bold text-slate-900">Recent imported files</h2>
      <div className="mt-4">
        {fileName ? (
          <div className="flex max-w-2xl items-center gap-3 rounded-lg border border-gray-200 bg-white px-4 py-3">
            <FileText className="h-5 w-5 shrink-0 text-brand-700" />
            <span className="truncate text-sm font-medium text-slate-700">{fileName}</span>
          </div>
        ) : (
          <div className="flex flex-col items-start gap-2">
            <ImportEmptyIllustration className="h-28 w-32" />
            <p className="max-w-md text-sm text-slate-500">
              There&apos;s no imported data. Please upload a CSV file, or you can{" "}
              <button
                type="button"
                onClick={downloadSampleCsv}
                className="text-brand-700 underline underline-offset-2 hover:text-brand-800"
              >
                download a sample to upload
              </button>
              .
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function MatchHeadingStep({
  headers,
  mapping,
  onChange,
}: {
  headers: string[];
  mapping: Mapping;
  onChange: (field: TargetField, header: string) => void;
}) {
  return (
    <div className="mt-8 max-w-2xl">
      <h2 className="text-lg font-bold text-slate-900">Match heading</h2>
      <p className="mt-1 text-sm text-slate-500">
        Tell us which column in your file corresponds to each field. We&apos;ve guessed based on matching names.
      </p>
      <div className="mt-4 overflow-hidden rounded-lg border border-gray-200 bg-white">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="bg-table-head">
              <th className="px-4 py-3 text-xs font-semibold tracking-wide text-slate-700 uppercase">Financcfy field</th>
              <th className="px-4 py-3 text-xs font-semibold tracking-wide text-slate-700 uppercase">Your column</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {TARGET_FIELDS.map((field) => (
              <tr key={field}>
                <td className="px-4 py-3 text-sm font-medium text-slate-900">{field}</td>
                <td className="px-4 py-3">
                  <select
                    value={mapping[field]}
                    onChange={(e) => onChange(field, e.target.value)}
                    className="h-9 w-56 rounded-md border border-gray-300 bg-white px-3 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
                  >
                    <option value="">Don&apos;t import</option>
                    {headers.map((h) => (
                      <option key={h} value={h}>
                        {h}
                      </option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function PreviewStep({ rows }: { rows: BankTransaction[] }) {
  if (rows.length === 0) {
    return (
      <div className="mt-8 rounded-lg border border-dashed border-gray-300 bg-white py-16 text-center text-sm text-gray-400">
        Nothing to preview -- map at least a Date and a Description or amount column in the previous step.
      </div>
    );
  }
  return (
    <div className="mt-8">
      <h2 className="text-lg font-bold text-slate-900">Preview entries</h2>
      <p className="mt-1 text-sm text-slate-500">
        {rows.length} transaction{rows.length === 1 ? "" : "s"} will be imported into &ldquo;For review&rdquo;.
      </p>
      <div className="mt-4 overflow-x-auto rounded-lg border border-gray-200 bg-white">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="bg-table-head">
              {["Date", "Description", "Contact", "Category", "Spent", "Received"].map((c) => (
                <th key={c} className="px-4 py-3 text-xs font-semibold tracking-wide text-slate-700 uppercase">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {rows.map((r) => (
              <tr key={r.id}>
                <td className="px-4 py-3 text-sm text-slate-700">{r.date}</td>
                <td className="px-4 py-3 text-sm text-slate-700">{r.description}</td>
                <td className="px-4 py-3 text-sm text-slate-700">{r.contact ?? ""}</td>
                <td className="px-4 py-3 text-sm text-slate-700">{r.category ?? ""}</td>
                <td className="px-4 py-3 text-sm text-slate-700">
                  {r.type !== "money-in" ? r.amount.toFixed(2) : ""}
                </td>
                <td className="px-4 py-3 text-sm text-slate-700">{r.type === "money-in" ? r.amount.toFixed(2) : ""}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/** "DD/MM/YYYY" or "YYYY-MM-DD" in, "DD/MM/YYYY" out -- best effort, falls back to today. */
function normalizeDate(raw: string): string {
  const iso = raw.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (iso) return `${iso[3]}/${iso[2]}/${iso[1]}`;
  const slash = raw.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (slash) return `${slash[1].padStart(2, "0")}/${slash[2].padStart(2, "0")}/${slash[3]}`;
  return todayDDMMYYYY();
}

export default function ImportBankDataPage() {
  const router = useRouter();
  const { setItems: setBankTransactions } = useBankTransactionsStore();
  const [step, setStep] = useState(1);
  const [fileName, setFileName] = useState<string | null>(null);
  const [parsed, setParsed] = useState<ParsedCsv | null>(null);
  const [mapping, setMapping] = useState<Mapping>(autoMatch([]));
  const [parseError, setParseError] = useState<string | null>(null);

  const handleFileSelected = (file: File) => {
    setParseError(null);
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      const result = parseCsv(String(reader.result ?? ""));
      if (result.rows.length === 0) {
        setParseError("No data rows found in this file.");
      }
      setParsed(result);
      setMapping(autoMatch(result.headers));
    };
    reader.onerror = () => setParseError("Could not read this file.");
    reader.readAsText(file);
  };

  const previewRows: BankTransaction[] = useMemo(() => {
    if (!parsed) return [];
    return parsed.rows
      .map((row, index): BankTransaction | null => {
        const cell = (field: TargetField) => {
          const header = mapping[field];
          if (!header) return "";
          const col = parsed.headers.indexOf(header);
          return col >= 0 ? (row[col] ?? "") : "";
        };
        const description = cell("Description");
        const spent = Number(cell("Spent")) || 0;
        const received = Number(cell("Received")) || 0;
        if (!description && spent <= 0 && received <= 0) return null;
        return {
          // Deterministic and preview-only -- re-stamped with a real unique id
          // at commit time in handleNext (an event handler, not render, so
          // Date.now() there is fine; here during render it isn't).
          id: `preview-${index}`,
          date: cell("Date") ? normalizeDate(cell("Date")) : todayDDMMYYYY(),
          description: description || "Imported transaction",
          contact: cell("Contact") || undefined,
          category: cell("Category") || undefined,
          type: received > 0 ? "money-in" : "money-out",
          amount: received > 0 ? received : spent,
          status: "review",
        };
      })
      .filter((r): r is BankTransaction => r !== null);
  }, [parsed, mapping]);

  const handleBack = () => {
    if (step > 1) {
      setStep((s) => s - 1);
    } else {
      router.push("/banking");
    }
  };

  const handleReset = () => {
    setStep(1);
    setFileName(null);
    setParsed(null);
    setMapping(autoMatch([]));
    setParseError(null);
  };

  // A file must actually be selected (and parsed with at least one row) before
  // advancing past step 1 -- otherwise Upload -> ... -> Import was clickable
  // start to finish with nothing ever uploaded.
  const blockedByMissingFile = step === 1 && (!fileName || !parsed || parsed.rows.length === 0);

  const handleNext = () => {
    if (blockedByMissingFile) return;
    if (step < 3) {
      setStep((s) => s + 1);
    } else {
      // Final step: genuinely append the mapped rows to the shared bank-
      // transactions store, so they show up on /banking under "For review".
      // Re-stamp real unique ids here (an event handler, not render).
      if (previewRows.length > 0) {
        const imported = previewRows.map((r, i) => ({ ...r, id: `bt-import-${Date.now()}-${i}` }));
        setBankTransactions((prev) => [...imported, ...prev]);
      }
      router.push("/banking");
    }
  };

  return (
    <div className="flex flex-1 flex-col">
      <div className="flex-1 px-8 py-6">
        <h1 className="text-2xl font-bold text-slate-900">Import bank data</h1>
        <Stepper current={step} />

        {step === 1 && <UploadStep fileName={fileName} onFileSelected={handleFileSelected} />}
        {parseError && <p className="mt-3 text-sm text-rose-500">{parseError}</p>}
        {step === 2 && (
          <MatchHeadingStep
            headers={parsed?.headers ?? []}
            mapping={mapping}
            onChange={(field, header) => setMapping((prev) => ({ ...prev, [field]: header }))}
          />
        )}
        {step === 3 && <PreviewStep rows={previewRows} />}
      </div>

      <div className="flex shrink-0 items-center justify-between border-t border-gray-200 bg-[#e7edf0] px-8 py-4">
        <button
          type="button"
          onClick={handleBack}
          className="rounded-md border border-gray-300 bg-white px-5 py-2 text-sm font-medium text-brand-700 transition-colors hover:bg-gray-50"
        >
          Back
        </button>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleReset}
            className="rounded-md bg-gray-100 px-5 py-2 text-sm font-medium text-gray-400 transition-colors hover:bg-gray-200 hover:text-gray-500"
          >
            Reset
          </button>
          <button
            type="button"
            onClick={handleNext}
            disabled={blockedByMissingFile}
            title={blockedByMissingFile ? "Choose a CSV file to continue" : undefined}
            className="rounded-md bg-brand-700 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-brand-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {NEXT_LABEL[step]}
          </button>
        </div>
      </div>
    </div>
  );
}
