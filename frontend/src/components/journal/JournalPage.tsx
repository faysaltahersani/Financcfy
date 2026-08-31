"use client";

import { useState } from "react";
import { ChevronDown, Plus, Printer, RotateCcw, Trash2, X } from "lucide-react";
import JournalReportModal from "@/components/journal/JournalReportModal";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import HelpPopover from "@/components/ui/HelpPopover";
import RulesPanel, { type Rule } from "@/components/ui/RulesPanel";
import { useJournalStore, type JournalEntry } from "@/components/journal/data";

const PAGE_TABS = [
  { key: "journal", label: "Journal list" },
  { key: "rules", label: "Rules" },
] as const;

type PageTabKey = (typeof PAGE_TABS)[number]["key"];

const SEED_JOURNAL_RULES: Rule[] = [
  {
    id: "rule-1",
    name: "Auto-categorize supplier bills",
    condition: 'Contact contains "BD Gym"',
    action: "Set account to Accounts Payable",
    active: true,
  },
  {
    id: "rule-2",
    name: "Flag large payments",
    condition: "Amount is greater than 10,000",
    action: 'Add description "Needs review"',
    active: false,
  },
];

const DEFAULT_FROM_DATE = "2026-04-01";
const DEFAULT_TO_DATE = "2026-05-06";
const MONTH_LABELS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function formatCurrency(n: number) {
  return `BDT ${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

/** Parses "04 May 2026" style entry dates into a comparable timestamp. */
function parseEntryDate(text: string): number | null {
  const m = text.trim().match(/^(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})$/);
  if (!m) return null;
  const day = Number(m[1]);
  const monthIndex = MONTH_LABELS.findIndex((label) => label.toLowerCase() === m[2].slice(0, 3).toLowerCase());
  const year = Number(m[3]);
  if (monthIndex < 0) return null;
  return new Date(year, monthIndex, day).getTime();
}

function NewJournalEntryModal({
  nextNo,
  onCancel,
  onSave,
}: {
  nextNo: string;
  onCancel: () => void;
  onSave: (entry: JournalEntry) => void;
}) {
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [account, setAccount] = useState("");
  const [contact, setContact] = useState("");
  const [description, setDescription] = useState("");
  const [debit, setDebit] = useState("");
  const [credit, setCredit] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleSave = () => {
    if (!account.trim()) {
      setError("Account is required.");
      return;
    }
    if (!contact.trim()) {
      setError("Contact is required.");
      return;
    }
    const debitNum = Number(debit) || 0;
    const creditNum = Number(credit) || 0;
    if (debitNum <= 0 && creditNum <= 0) {
      setError("Enter a debit or credit amount.");
      return;
    }

    const [year, month, day] = date.split("-").map(Number);
    const formattedDate =
      year && month && day ? `${String(day).padStart(2, "0")} ${MONTH_LABELS[month - 1]} ${year}` : date;

    onSave({
      id: `je-${Date.now()}`,
      date: formattedDate,
      type: "Journal entry",
      no: nextNo,
      contact: contact.trim(),
      rows: [
        {
          account: account.trim(),
          description: description.trim() || undefined,
          debit: formatCurrency(debitNum),
          credit: formatCurrency(creditNum),
        },
      ],
      total: { debit: formatCurrency(debitNum), credit: formatCurrency(creditNum) },
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4">
      <div className="w-full max-w-lg rounded-lg bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
          <h2 className="text-lg font-bold text-slate-900">New journal entry</h2>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close"
            className="flex h-7 w-7 items-center justify-center rounded-full bg-rose-50 text-rose-500 hover:bg-rose-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-x-4 gap-y-4 px-6 py-5">
          <label className="col-span-2 flex flex-col gap-1.5 text-sm text-slate-700">
            Date<span className="text-rose-500">*</span>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="h-10 rounded-md border border-gray-300 bg-white px-3 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
            />
          </label>

          <label className="col-span-2 flex flex-col gap-1.5 text-sm text-slate-700">
            Account<span className="text-rose-500">*</span>
            <input
              value={account}
              onChange={(e) => setAccount(e.target.value)}
              placeholder="e.g. Cash and cash equivalents"
              className="h-10 rounded-md border border-gray-300 bg-white px-3 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
            />
          </label>

          <label className="col-span-2 flex flex-col gap-1.5 text-sm text-slate-700">
            Contact<span className="text-rose-500">*</span>
            <input
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              placeholder="Contact name"
              className="h-10 rounded-md border border-gray-300 bg-white px-3 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
            />
          </label>

          <label className="col-span-2 flex flex-col gap-1.5 text-sm text-slate-700">
            Description
            <input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Description"
              className="h-10 rounded-md border border-gray-300 bg-white px-3 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
            />
          </label>

          <label className="flex flex-col gap-1.5 text-sm text-slate-700">
            Debit
            <input
              value={debit}
              onChange={(e) => setDebit(e.target.value)}
              placeholder="0.00"
              inputMode="decimal"
              className="h-10 rounded-md border border-gray-300 bg-white px-3 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
            />
          </label>

          <label className="flex flex-col gap-1.5 text-sm text-slate-700">
            Credit
            <input
              value={credit}
              onChange={(e) => setCredit(e.target.value)}
              placeholder="0.00"
              inputMode="decimal"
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

export default function JournalPage() {
  const [pageTab, setPageTab] = useState<PageTabKey>("journal");
  const { items: entries, setItems: setEntries } = useJournalStore();
  const [showNewEntryModal, setShowNewEntryModal] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportEntry, setReportEntry] = useState<JournalEntry | undefined>(undefined);
  const [deletingEntry, setDeletingEntry] = useState<JournalEntry | null>(null);

  const [fromDate, setFromDate] = useState(DEFAULT_FROM_DATE);
  const [toDate, setToDate] = useState(DEFAULT_TO_DATE);
  const [transactionType, setTransactionType] = useState("all");
  const [projectFilter, setProjectFilter] = useState("");

  const nextEntryNo = String(entries.reduce((max, e) => Math.max(max, Number(e.no) || 0), 0) + 1);

  const handleResetFilters = () => {
    setFromDate(DEFAULT_FROM_DATE);
    setToDate(DEFAULT_TO_DATE);
    setTransactionType("all");
    setProjectFilter("");
  };

  const openGenericReport = () => {
    setReportEntry(undefined);
    setShowReportModal(true);
  };

  const openEntryReport = (entry: JournalEntry) => {
    setReportEntry(entry);
    setShowReportModal(true);
  };

  // fromDate/toDate are native <input type="date"> values (YYYY-MM-DD), so
  // Date() parses them directly -- no custom range-string parsing needed.
  const rangeStart = fromDate ? new Date(fromDate).getTime() : null;
  const rangeEnd = toDate ? new Date(toDate).getTime() + (24 * 60 * 60 * 1000 - 1) : null;
  const filteredEntries = entries.filter((entry) => {
    if (rangeStart != null || rangeEnd != null) {
      const ts = parseEntryDate(entry.date);
      if (ts != null) {
        if (rangeStart != null && ts < rangeStart) return false;
        if (rangeEnd != null && ts > rangeEnd) return false;
      }
    }
    if (transactionType !== "all" && entry.type.toLowerCase() !== transactionType) return false;
    if (projectFilter && (entry.project ?? "").toLowerCase() !== projectFilter) return false;
    return true;
  });

  return (
    <div className="flex flex-1 flex-col">
      {/* Journal list / Rules */}
      <div className="flex h-11 shrink-0 items-stretch gap-8 border-b border-gray-200 px-8">
        {PAGE_TABS.map(({ key, label }) => {
          const isActive = pageTab === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setPageTab(key)}
              className={`relative text-sm font-medium transition-colors ${
                isActive ? "text-brand-700" : "text-slate-500 hover:text-slate-700"
              }`}
            >
              {label}
              {isActive && (
                <span className="absolute inset-x-0 -bottom-px h-0.5 rounded-full bg-brand-700" />
              )}
            </button>
          );
        })}
      </div>

      {pageTab === "rules" ? (
        <RulesPanel
          seed={SEED_JOURNAL_RULES}
          description="Automatically categorize journal entries as they come in by defining a condition and an action."
        />
      ) : (
        <div className="flex flex-1 flex-col gap-4 bg-gray-50 px-8 py-6">
          {/* action buttons */}
          <div className="flex items-center justify-end gap-3">
            <HelpPopover title="About the journal">
              Every transaction you record shows up here as a double-entry journal entry, debits and credits
              matched account by account. Use Print to export a single entry, or the filters below to narrow the
              list by date, type, or project.
            </HelpPopover>
            <button
              type="button"
              onClick={openGenericReport}
              className="flex items-center gap-1.5 rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-gray-50"
            >
              <Printer className="h-4 w-4" />
              Print
            </button>
            <div className="flex items-stretch overflow-hidden rounded-md bg-brand-700 text-white">
              <button
                type="button"
                onClick={() => setShowNewEntryModal(true)}
                className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium hover:bg-brand-800"
              >
                <Plus className="h-4 w-4" />
                Journal entry
              </button>
              <button
                type="button"
                aria-label="More journal entry options"
                onClick={() => setShowNewEntryModal(true)}
                className="flex items-center border-l border-white/20 px-2 hover:bg-brand-800"
              >
                <ChevronDown className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* filters */}
          <div className="flex flex-wrap items-end gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="text-sm text-slate-700">From</span>
              <input
                type="date"
                value={fromDate}
                max={toDate || undefined}
                onChange={(e) => setFromDate(e.target.value)}
                className="h-10 w-40 rounded-md border border-gray-300 bg-white px-3 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-sm text-slate-700">To</span>
              <input
                type="date"
                value={toDate}
                min={fromDate || undefined}
                onChange={(e) => setToDate(e.target.value)}
                className="h-10 w-40 rounded-md border border-gray-300 bg-white px-3 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-sm text-slate-700">Transaction type</span>
              <div className="relative">
                <select
                  value={transactionType}
                  onChange={(e) => setTransactionType(e.target.value)}
                  className="h-10 w-40 appearance-none rounded-md border border-gray-300 bg-white pl-3 pr-9 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
                >
                  <option value="all">All</option>
                  <option value="payment">Payment</option>
                  <option value="invoice">Invoice</option>
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              </div>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-sm text-slate-700">Projects</span>
              <div className="relative">
                <select
                  value={projectFilter}
                  onChange={(e) => setProjectFilter(e.target.value)}
                  className={`h-10 w-40 appearance-none rounded-md border border-gray-300 bg-white pl-3 pr-9 text-sm focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600 ${
                    projectFilter ? "text-slate-700" : "text-slate-400"
                  }`}
                >
                  <option value="">Projects</option>
                  <option value="dhaka">dhaka</option>
                  <option value="qurbani">QURBANI</option>
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              </div>
            </label>

            <button
              type="button"
              onClick={handleResetFilters}
              className="flex h-10 items-center gap-2 rounded-md border border-gray-300 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-gray-50"
            >
              <RotateCcw className="h-4 w-4" />
              Reset
            </button>
          </div>

          {/* journal entries */}
          <div className="flex flex-col gap-4">
            {filteredEntries.map((entry) => (
              <div key={entry.id} className="overflow-hidden rounded-lg border border-gray-200 bg-white">
                <div className="flex items-center justify-between bg-table-head px-4 py-3">
                  <div className="flex items-center gap-12">
                    <div>
                      <p className="text-xs text-slate-500">Date</p>
                      <p className="text-sm font-bold text-slate-900">{entry.date}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Transaction type/No</p>
                      <p className="text-sm font-bold text-slate-900">
                        {entry.type}{" "}
                        <span className="font-normal text-slate-500">({entry.no})</span>
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Contact</p>
                      <p className="text-sm font-bold text-slate-900">{entry.contact}</p>
                    </div>
                    {entry.project && (
                      <div>
                        <p className="text-xs text-slate-500">Project</p>
                        <p className="text-sm font-bold text-slate-900">{entry.project}</p>
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEntryReport(entry)}
                      aria-label="Print entry"
                      className="flex h-8 w-8 items-center justify-center rounded-md text-slate-600 hover:bg-white/60"
                    >
                      <Printer className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletingEntry(entry)}
                      aria-label="Delete entry"
                      className="flex h-8 w-8 items-center justify-center rounded-md text-rose-500 hover:bg-white/60"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <table className="w-full border-collapse text-left">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase">
                        Account
                      </th>
                      <th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase">
                        Contact
                      </th>
                      <th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase">
                        Description
                      </th>
                      <th className="px-4 py-3 text-right text-xs font-semibold text-slate-500 uppercase">
                        Debits
                      </th>
                      <th className="px-4 py-3 text-right text-xs font-semibold text-slate-500 uppercase">
                        Credits
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {entry.rows.map((row, rowIndex) => (
                      <tr key={`${row.account}-${rowIndex}`}>
                        <td className="px-4 py-3 text-sm text-slate-700">{row.account}</td>
                        <td className="px-4 py-3 text-sm text-slate-700" />
                        <td className="px-4 py-3 text-sm text-slate-700">{row.description ?? ""}</td>
                        <td className="px-4 py-3 text-right text-sm text-slate-700">{row.debit}</td>
                        <td className="px-4 py-3 text-right text-sm text-slate-700">{row.credit}</td>
                      </tr>
                    ))}
                    {entry.total && (
                      <tr className="bg-gray-50">
                        <td className="px-4 py-3 text-sm font-bold text-slate-900">Total</td>
                        <td className="px-4 py-3" />
                        <td className="px-4 py-3" />
                        <td className="px-4 py-3 text-right text-sm font-bold text-slate-900">
                          {entry.total.debit}
                        </td>
                        <td className="px-4 py-3 text-right text-sm font-bold text-slate-900">
                          {entry.total.credit}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            ))}

            {filteredEntries.length === 0 && (
              <div className="rounded-lg border border-dashed border-gray-300 bg-white py-12 text-center text-sm text-gray-400">
                No journal entries match your filters.
              </div>
            )}
          </div>
        </div>
      )}

      {showNewEntryModal && (
        <NewJournalEntryModal
          nextNo={nextEntryNo}
          onCancel={() => setShowNewEntryModal(false)}
          onSave={(entry) => {
            setEntries((prev) => [entry, ...prev]);
            setShowNewEntryModal(false);
          }}
        />
      )}

      {showReportModal && (
        <JournalReportModal
          entry={reportEntry}
          onClose={() => {
            setShowReportModal(false);
            setReportEntry(undefined);
          }}
        />
      )}

      {deletingEntry && (
        <ConfirmDialog
          title="Delete journal entry?"
          message={`This will permanently remove the ${deletingEntry.type} (${deletingEntry.no}) entry for ${deletingEntry.contact}. This action cannot be undone.`}
          onConfirm={() => {
            setEntries((prev) => prev.filter((e) => e.id !== deletingEntry.id));
            setDeletingEntry(null);
          }}
          onCancel={() => setDeletingEntry(null)}
        />
      )}
    </div>
  );
}
