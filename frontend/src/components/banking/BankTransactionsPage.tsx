"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { ChevronDown, Filter, Pencil, Tag, Trash2, X } from "lucide-react";
import EmptyStateIllustration from "@/components/icons/EmptyStateIllustration";
import Pill from "@/components/ui/Pill";
import RowActionsMenu from "@/components/ui/RowActionsMenu";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import RulesPanel, { type Rule } from "@/components/ui/RulesPanel";
import {
  money,
  useBankTransactionsStore,
  type BankTransaction,
  type BankTxnStatus,
  type BankTxnType,
} from "@/components/banking/bankTransactions";

const PAGE_TABS = [
  { key: "transactions", label: "Bank transactions" },
  { key: "rules", label: "Rules" },
] as const;

const REVIEW_TABS = [
  { key: "review", label: "For review" },
  { key: "categorized", label: "Categorized" },
  { key: "excluded", label: "Excluded" },
] as const;

const COLUMNS = ["Date", "Description", "Contact", "Category", "Spent", "Received", "Assigned rule", "Action"];

const SEED_BANK_RULES: Rule[] = [
  {
    id: "brule-1",
    name: "Auto-categorize AWS",
    condition: 'Description contains "AMAZON WEB SERVICES"',
    action: "Set category to Software",
    active: true,
  },
  {
    id: "brule-2",
    name: "Auto-categorize rent",
    condition: 'Description contains "RENT"',
    action: "Set category to Rent, set contact to Landlord Co.",
    active: true,
  },
];

type PageTabKey = (typeof PAGE_TABS)[number]["key"];
type ReviewTabKey = (typeof REVIEW_TABS)[number]["key"];
type TypeFilter = "" | BankTxnType;

function TxnModal({
  mode,
  initial,
  onCancel,
  onSave,
}: {
  mode: "edit" | "categorize";
  initial: BankTransaction;
  onCancel: () => void;
  onSave: (txn: BankTransaction) => void;
}) {
  const dateId = useId();
  const [description, setDescription] = useState(initial.description);
  const [contact, setContact] = useState(initial.contact ?? "");
  const [category, setCategory] = useState(initial.category ?? "");
  const [type, setType] = useState<BankTxnType>(initial.type);
  const [amount, setAmount] = useState(String(initial.amount));
  const [error, setError] = useState<string | null>(null);

  const handleSave = () => {
    const amountNum = Number(amount);
    if (!description.trim()) {
      setError("Description is required.");
      return;
    }
    if (!amountNum || amountNum <= 0) {
      setError("Enter an amount greater than zero.");
      return;
    }
    onSave({
      ...initial,
      description: description.trim(),
      contact: contact.trim() || undefined,
      category: category.trim() || undefined,
      type,
      amount: amountNum,
      status: mode === "categorize" ? "categorized" : initial.status,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4">
      <div className="w-full max-w-lg rounded-lg bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
          <h2 className="text-lg font-bold text-slate-900">
            {mode === "categorize" ? "Categorize transaction" : "Edit transaction"}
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
          <p className="text-xs text-gray-400" id={dateId}>
            {initial.date}
          </p>
          <label className="flex flex-col gap-1.5 text-sm text-slate-700">
            Description<span className="text-rose-500">*</span>
            <input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="h-10 rounded-md border border-gray-300 bg-white px-3 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
            />
          </label>
          <div className="grid grid-cols-2 gap-4">
            <label className="flex flex-col gap-1.5 text-sm text-slate-700">
              Contact
              <input
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                className="h-10 rounded-md border border-gray-300 bg-white px-3 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
              />
            </label>
            <label className="flex flex-col gap-1.5 text-sm text-slate-700">
              Category
              <input
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="e.g. Software"
                className="h-10 rounded-md border border-gray-300 bg-white px-3 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
              />
            </label>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <label className="flex flex-col gap-1.5 text-sm text-slate-700">
              Type
              <select
                value={type}
                onChange={(e) => setType(e.target.value as BankTxnType)}
                className="h-10 rounded-md border border-gray-300 bg-white px-3 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
              >
                <option value="money-in">Money in</option>
                <option value="money-out">Money out</option>
                <option value="transfer">Transfer</option>
              </select>
            </label>
            <label className="flex flex-col gap-1.5 text-sm text-slate-700">
              Amount<span className="text-rose-500">*</span>
              <input
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                inputMode="decimal"
                className="h-10 rounded-md border border-gray-300 bg-white px-3 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
              />
            </label>
          </div>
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
            {mode === "categorize" ? "Categorize" : "Save"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function BankTransactionsPage() {
  const [pageTab, setPageTab] = useState<PageTabKey>("transactions");
  const [reviewTab, setReviewTab] = useState<ReviewTabKey>("review");
  const { items: transactions, setItems: setTransactions } = useBankTransactionsStore();

  const [typeFilter, setTypeFilter] = useState<TypeFilter>("");
  const [dateRange, setDateRange] = useState("All time");
  const [dateMenuOpen, setDateMenuOpen] = useState(false);
  const [appliedDateRange, setAppliedDateRange] = useState("All time");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [editingTxn, setEditingTxn] = useState<{ mode: "edit" | "categorize"; txn: BankTransaction } | null>(null);
  const [deletingTxn, setDeletingTxn] = useState<BankTransaction | null>(null);

  const handleFilter = () => setAppliedDateRange(dateRange);

  const visible = transactions
    .filter((t) => t.status === reviewTab)
    .filter((t) => !typeFilter || t.type === typeFilter);

  const allVisibleSelected = visible.length > 0 && visible.every((t) => selected.has(t.id));

  const toggleSelectAll = () => {
    setSelected((prev) => {
      if (allVisibleSelected) {
        const next = new Set(prev);
        visible.forEach((t) => next.delete(t.id));
        return next;
      }
      const next = new Set(prev);
      visible.forEach((t) => next.add(t.id));
      return next;
    });
  };

  const toggleSelectOne = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const setStatusForSelected = (status: BankTxnStatus) => {
    setTransactions((prev) => prev.map((t) => (selected.has(t.id) ? { ...t, status } : t)));
    setSelected(new Set());
  };

  const setStatus = (id: string, status: BankTxnStatus) =>
    setTransactions((prev) => prev.map((t) => (t.id === id ? { ...t, status } : t)));

  return (
    <div className="flex flex-1 flex-col">
      {/* Bank transactions / Rules */}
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
              {isActive && <span className="absolute inset-x-0 -bottom-px h-0.5 rounded-full bg-brand-700" />}
            </button>
          );
        })}
      </div>

      {pageTab === "rules" ? (
        <RulesPanel
          seed={SEED_BANK_RULES}
          description="Automatically categorize incoming bank transactions by defining a condition and an action."
        />
      ) : (
        <div className="flex flex-1 flex-col gap-4 bg-gray-50 px-8 py-6">
          {/* review segmented control + import button */}
          <div className="flex items-center justify-between">
            <div className="inline-flex overflow-hidden rounded-md border border-brand-700/30">
              {REVIEW_TABS.map(({ key, label }, index) => {
                const isActive = reviewTab === key;
                const count = transactions.filter((t) => t.status === key).length;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setReviewTab(key)}
                    className={`px-4 py-2 text-sm font-medium transition-colors ${
                      index > 0 ? "border-l border-brand-700/30" : ""
                    } ${isActive ? "bg-brand-900 text-white" : "bg-white text-slate-700 hover:bg-gray-50"}`}
                  >
                    {label} ({count})
                  </button>
                );
              })}
            </div>

            <Link
              href="/banking/import"
              className="rounded-md bg-brand-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-brand-800"
            >
              Import bank transations
            </Link>
          </div>

          {/* filters */}
          <div className="flex flex-wrap items-end gap-6">
            <label className="flex flex-col gap-1.5">
              <span className="text-sm text-slate-700">Type</span>
              <div className="relative">
                <select
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value as TypeFilter)}
                  className="h-10 w-56 appearance-none rounded-md border border-gray-300 bg-white pl-3 pr-9 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
                >
                  <option value="">All types</option>
                  <option value="money-in">Money in</option>
                  <option value="money-out">Money out</option>
                  <option value="transfer">Transfer</option>
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              </div>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-sm text-slate-700">Date</span>
              <div className="flex items-center gap-2">
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setDateMenuOpen((v) => !v)}
                    className="h-10 rounded-md border border-gray-300 bg-white px-3 text-sm text-slate-700 hover:bg-gray-50"
                  >
                    {dateRange}
                  </button>
                  {dateMenuOpen && (
                    <>
                      <button
                        type="button"
                        aria-label="Close menu"
                        onClick={() => setDateMenuOpen(false)}
                        className="fixed inset-0 z-10 cursor-default"
                      />
                      <div className="absolute left-0 z-20 mt-1 w-40 overflow-hidden rounded-md border border-gray-200 bg-white py-1 shadow-lg">
                        <button
                          type="button"
                          onClick={() => {
                            setDateRange("All time");
                            setDateMenuOpen(false);
                          }}
                          className="block w-full px-3 py-2 text-left text-sm font-semibold text-brand-700 hover:bg-gray-50"
                        >
                          All time
                        </button>
                      </div>
                    </>
                  )}
                </div>
                <button
                  type="button"
                  onClick={handleFilter}
                  className="flex h-10 items-center gap-2 rounded-md border border-brand-600/30 bg-brand-100 px-3 text-sm font-medium text-brand-700 hover:bg-brand-100/70"
                >
                  <Filter className="h-4 w-4" />
                  Filter
                </button>
              </div>
            </label>

            {selected.size > 0 && (
              <div className="ml-auto flex items-center gap-2 rounded-md bg-brand-50 px-3 py-2">
                <span className="text-sm font-medium text-brand-700">{selected.size} selected</span>
                {reviewTab !== "categorized" && (
                  <button
                    type="button"
                    onClick={() => setStatusForSelected("categorized")}
                    className="rounded-md bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-gray-50"
                  >
                    Move to categorized
                  </button>
                )}
                {reviewTab !== "excluded" && (
                  <button
                    type="button"
                    onClick={() => setStatusForSelected("excluded")}
                    className="rounded-md bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-gray-50"
                  >
                    Exclude
                  </button>
                )}
                {reviewTab !== "review" && (
                  <button
                    type="button"
                    onClick={() => setStatusForSelected("review")}
                    className="rounded-md bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-gray-50"
                  >
                    Move to review
                  </button>
                )}
              </div>
            )}
          </div>

          {/* table */}
          <div
            className="flex flex-1 flex-col overflow-hidden rounded-lg border border-gray-200 bg-white"
            aria-label={`Bank transactions, ${appliedDateRange}`}
          >
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="bg-table-head">
                  <th className="w-12 px-4 py-3">
                    <input
                      type="checkbox"
                      aria-label="Select all transactions"
                      checked={allVisibleSelected}
                      onChange={toggleSelectAll}
                      className="h-4 w-4 rounded border-gray-300 text-brand-700 focus:ring-brand-600"
                    />
                  </th>
                  {COLUMNS.map((column) => (
                    <th key={column} className="px-4 py-3 text-xs font-semibold tracking-wide text-slate-700 uppercase">
                      {column}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {visible.map((t) => (
                  <tr key={t.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <input
                        type="checkbox"
                        aria-label={`Select ${t.description}`}
                        checked={selected.has(t.id)}
                        onChange={() => toggleSelectOne(t.id)}
                        className="h-4 w-4 rounded border-gray-300 text-brand-700 focus:ring-brand-600"
                      />
                    </td>
                    <td className="px-4 py-3 text-sm font-medium text-brand-700">{t.date}</td>
                    <td className="px-4 py-3 text-sm text-slate-700">{t.description}</td>
                    <td className="px-4 py-3 text-sm text-slate-700">{t.contact ?? "-"}</td>
                    <td className="px-4 py-3 text-sm text-slate-700">
                      {t.category ? <Pill tone="info">{t.category}</Pill> : "-"}
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-700">
                      {t.type !== "money-in" ? money(t.amount) : "-"}
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-700">{t.type === "money-in" ? money(t.amount) : "-"}</td>
                    <td className="px-4 py-3 text-sm text-slate-700">
                      {t.assignedRule ?? <span className="text-gray-300">-</span>}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <RowActionsMenu
                        actions={[
                          ...(t.status !== "categorized"
                            ? [
                                {
                                  label: "Categorize",
                                  icon: Tag,
                                  onClick: () => setEditingTxn({ mode: "categorize", txn: t }),
                                },
                              ]
                            : []),
                          { label: "Edit", icon: Pencil, onClick: () => setEditingTxn({ mode: "edit", txn: t }) },
                          ...(t.status !== "excluded"
                            ? [{ label: "Exclude", icon: Filter, onClick: () => setStatus(t.id, "excluded") }]
                            : []),
                          ...(t.status !== "review"
                            ? [{ label: "Move to review", icon: ChevronDown, onClick: () => setStatus(t.id, "review") }]
                            : []),
                          {
                            label: "Delete",
                            icon: Trash2,
                            tone: "danger" as const,
                            onClick: () => setDeletingTxn(t),
                          },
                        ]}
                      />
                    </td>
                  </tr>
                ))}
                {visible.length === 0 && (
                  <tr>
                    <td colSpan={COLUMNS.length + 1}>
                      <div className="flex flex-col items-center justify-center gap-3 py-16">
                        <EmptyStateIllustration className="h-28 w-32" />
                        <p className="text-sm text-gray-400">
                          {transactions.length === 0
                            ? "No data"
                            : `No transactions ${
                                REVIEW_TABS.find((r) => r.key === reviewTab)?.label.toLowerCase()
                              }${typeFilter ? " of this type" : ""}.`}
                        </p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {editingTxn && (
        <TxnModal
          mode={editingTxn.mode}
          initial={editingTxn.txn}
          onCancel={() => setEditingTxn(null)}
          onSave={(updated) => {
            setTransactions((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
            setEditingTxn(null);
          }}
        />
      )}

      {deletingTxn && (
        <ConfirmDialog
          title="Delete this transaction?"
          message={`This will permanently remove "${deletingTxn.description}". This action cannot be undone.`}
          confirmLabel="Delete"
          onConfirm={() => {
            setTransactions((prev) => prev.filter((t) => t.id !== deletingTxn.id));
            setSelected((prev) => {
              const next = new Set(prev);
              next.delete(deletingTxn.id);
              return next;
            });
            setDeletingTxn(null);
          }}
          onCancel={() => setDeletingTxn(null)}
        />
      )}
    </div>
  );
}
