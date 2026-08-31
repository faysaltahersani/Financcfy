"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowDownAZ, ArrowUpAZ, ChevronDown, ChevronUp, Eye, Pencil, Trash2, X } from "lucide-react";
import Avatar from "@/components/ui/Avatar";
import Pill from "@/components/ui/Pill";
import RowActionsMenu from "@/components/ui/RowActionsMenu";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { useCashBooks, type CashBookRow } from "@/components/dashboard/CashBookContext";
import AddCashBookModal from "@/components/dashboard/AddCashBookModal";

const PROJECTS_OVERVIEW = [
  { name: "QURBANI", opening: "0.00", in: "0.00", out: "0.00", net: "0.00" },
  { name: "dhaka", opening: "0.00", in: "10,000.00", out: "0.00", net: "10,000.00" },
];

/**
 * Dropdown pill with a fixed, single real option. Used for filters (timezone,
 * date window, project metric) that don't have alternate values to switch
 * between yet -- it stays a genuinely working open/close control that shows
 * the current value, rather than an unclickable dead button.
 *
 * `value` may be `null` to represent a cleared/no-selection state: the pill
 * then shows `placeholder` in a muted style instead of a value, and drops
 * the inline "x" clear button since there's nothing to clear. Pass `onClear`
 * to opt a given pill into that clearable behavior at all -- pills that
 * always have a real value (e.g. sort direction) don't need it.
 */
function FilterPill({
  value,
  placeholder,
  options,
  onChange,
  onClear,
}: {
  value: string | null;
  placeholder?: string;
  options: string[];
  onChange: (value: string) => void;
  onClear?: () => void;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={`flex h-9 items-center gap-1.5 rounded-md border px-3 text-sm hover:bg-gray-50 ${
          value ? "border-gray-300 bg-white text-slate-700" : "border-dashed border-gray-300 bg-white text-gray-400"
        }`}
      >
        {value ?? placeholder ?? "Select"}
        {value && onClear && (
          <span
            role="button"
            tabIndex={0}
            aria-label="Clear"
            onClick={(e) => {
              e.stopPropagation();
              onClear();
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.stopPropagation();
                e.preventDefault();
                onClear();
              }
            }}
            className="rounded-full p-0.5 text-gray-400 hover:bg-gray-200 hover:text-gray-600"
          >
            <X className="h-3 w-3" />
          </span>
        )}
        <ChevronDown className="h-3.5 w-3.5 text-gray-400" />
      </button>

      {open && (
        <>
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-30 cursor-default"
          />
          <div className="absolute right-0 z-40 mt-1 w-48 overflow-hidden rounded-md border border-gray-200 bg-white py-1 shadow-lg">
            {options.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => {
                  onChange(option);
                  setOpen(false);
                }}
                className={`block w-full px-3 py-2 text-left text-sm hover:bg-gray-50 ${
                  option === value ? "font-semibold text-brand-700" : "text-slate-700"
                }`}
              >
                {option}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

/** Toggle pill that flips the cash-books table between ascending/descending by name. */
function SortPill({ direction, onToggle }: { direction: "asc" | "desc"; onToggle: () => void }) {
  const Icon = direction === "asc" ? ArrowUpAZ : ArrowDownAZ;
  return (
    <button
      type="button"
      onClick={onToggle}
      className="flex h-9 items-center gap-1.5 rounded-md border border-gray-300 bg-white px-3 text-sm text-slate-700 hover:bg-gray-50"
    >
      <Icon className="h-3.5 w-3.5 text-gray-400" />
      {direction === "asc" ? "Ascending" : "Descending"} by Name
    </button>
  );
}

/**
 * Quick cash-book switcher. Lists every real cash book from CashBookContext
 * and navigates the same way the table row link / row action does.
 */
function CashBookSwitcher() {
  const { cashBooks } = useCashBooks();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-slate-700 hover:bg-gray-50"
      >
        <span className="max-w-[160px] truncate font-medium">Md Tanzil Ul Raheem</span>
        <ChevronDown className="h-4 w-4 text-gray-400" />
      </button>

      {open && (
        <>
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-30 cursor-default"
          />
          <div className="absolute bottom-full left-0 z-40 mb-1 w-56 overflow-hidden rounded-md border border-gray-200 bg-white py-1 shadow-lg">
            {cashBooks.map((book) => (
              <button
                key={book.name}
                type="button"
                onClick={() => {
                  setOpen(false);
                  router.push(book.slug ? `/transactions/${book.slug}` : "/transactions");
                }}
                className="block w-full truncate px-3 py-2 text-left text-sm text-slate-700 hover:bg-gray-50"
              >
                {book.name}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

/** Lists only the indented sub-books nested under a parent cash book. */
function BranchBooksList() {
  const { cashBooks } = useCashBooks();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const branchBooks = cashBooks.filter((book) => book.indent);

  if (branchBooks.length === 0) {
    return (
      <button
        type="button"
        disabled
        className="flex items-center gap-2 rounded-md border border-gray-200 bg-white px-3 py-2 text-sm text-gray-400"
      >
        Branch books list
        <ChevronDown className="h-4 w-4 text-gray-300" />
      </button>
    );
  }

  return (
    <div className="relative" data-tour="branch-books">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-slate-700 hover:bg-gray-50"
      >
        Branch books list
        <ChevronDown className="h-4 w-4 text-gray-400" />
      </button>

      {open && (
        <>
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-30 cursor-default"
          />
          <div className="absolute bottom-full left-0 z-40 mb-1 w-56 overflow-hidden rounded-md border border-gray-200 bg-white py-1 shadow-lg">
            {branchBooks.map((book) => (
              <button
                key={book.name}
                type="button"
                onClick={() => {
                  setOpen(false);
                  router.push(book.slug ? `/transactions/${book.slug}` : "/transactions");
                }}
                className="block w-full truncate px-3 py-2 text-left text-sm text-slate-700 hover:bg-gray-50"
              >
                {book.name}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default function DashboardPage() {
  const { cashBooks, isModalOpen, editingCashBook, openEditModal, deleteCashBook } = useCashBooks();
  const router = useRouter();

  const [deletingCashBook, setDeletingCashBook] = useState<CashBookRow | null>(null);
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const [timezone, setTimezone] = useState("Asia/Dhaka");
  const [dateRange, setDateRange] = useState("Last two months");
  const [projectMetric, setProjectMetric] = useState<string | null>(null);
  const [projectRange, setProjectRange] = useState<string | null>(null);

  const sortedCashBooks = useMemo(
    () => [...cashBooks].sort((a, b) => (sortDir === "asc" ? 1 : -1) * a.name.localeCompare(b.name)),
    [cashBooks, sortDir]
  );

  return (
    <div className="flex-1 px-8 py-6">
      {/* Cash books overview */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Cash books overview</h1>
          <p className="text-sm text-slate-500">Lets see an overview of your cash books</p>
        </div>
        <div className="flex gap-2">
          <FilterPill value={timezone} options={["Asia/Dhaka"]} onChange={setTimezone} />
          <SortPill direction={sortDir} onToggle={() => setSortDir((d) => (d === "asc" ? "desc" : "asc"))} />
          <FilterPill value={dateRange} options={["Last two months"]} onChange={setDateRange} />
        </div>
      </div>

      <div data-tour="cash-books-table" className="mt-4 overflow-hidden rounded-lg border border-gray-200">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="bg-table-head">
              <th className="px-4 py-3 text-xs font-semibold tracking-wide text-slate-700 uppercase">Cash book</th>
              <th className="px-4 py-3 text-right text-xs font-semibold tracking-wide text-slate-700 uppercase">
                Opening balance
              </th>
              <th className="px-4 py-3 text-right text-xs font-semibold tracking-wide text-slate-700 uppercase">
                Total in
              </th>
              <th className="px-4 py-3 text-right text-xs font-semibold tracking-wide text-slate-700 uppercase">
                Total out
              </th>
              <th className="px-4 py-3 text-right text-xs font-semibold tracking-wide text-slate-700 uppercase">
                Net balance
              </th>
              <th className="px-4 py-3 text-right text-xs font-semibold tracking-wide text-slate-700 uppercase">
                Action
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {sortedCashBooks.map((book) => (
              <tr key={book.name} className="hover:bg-gray-50">
                <td className="px-4 py-3">
                  <div className={`flex items-center gap-2 ${book.indent ? "pl-6" : ""}`}>
                    {book.expand === "up" && <ChevronUp className="h-4 w-4 shrink-0 text-brand-600" />}
                    {book.expand === "down" && <ChevronDown className="h-4 w-4 shrink-0 text-brand-600" />}
                    <Avatar initials={book.initials} className={book.avatarClass} />
                    <Link
                      href={book.slug ? `/transactions/${book.slug}` : "/transactions"}
                      className="truncate text-sm font-medium text-slate-800 hover:text-brand-700 hover:underline"
                    >
                      {book.name}
                    </Link>
                    <Pill tone="info">Admin</Pill>
                  </div>
                </td>
                <td className="px-4 py-3 text-right text-sm text-slate-700">BDT {book.opening}</td>
                <td className="px-4 py-3 text-right text-sm text-slate-700">BDT {book.in}</td>
                <td className="px-4 py-3 text-right text-sm text-slate-700">BDT {book.out}</td>
                <td className="px-4 py-3 text-right text-sm font-semibold text-slate-900">BDT {book.net}</td>
                <td className="px-4 py-3 text-right">
                  <RowActionsMenu
                    actions={[
                      {
                        label: "View",
                        icon: Eye,
                        onClick: () => router.push(book.slug ? `/transactions/${book.slug}` : "/transactions"),
                      },
                      { label: "Edit", icon: Pencil, onClick: () => openEditModal(book) },
                      // The main book (slug: null) is the account's root book, not a
                      // removable branch book -- Delete is only offered for the rest.
                      ...(book.slug
                        ? [
                            {
                              label: "Delete",
                              icon: Trash2,
                              tone: "danger" as const,
                              onClick: () => setDeletingCashBook(book),
                            },
                          ]
                        : []),
                    ]}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Projects overview */}
      <div className="mt-8 flex items-start justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Projects overview</h2>
          <p className="text-sm text-slate-500">Lets see an overview of your projects</p>
        </div>
        <div className="flex gap-2">
          <FilterPill
            value={projectMetric}
            placeholder="Metric"
            options={["Cash flow"]}
            onChange={setProjectMetric}
            onClear={() => setProjectMetric(null)}
          />
          <FilterPill
            value={projectRange}
            placeholder="Date range"
            options={["All time"]}
            onChange={setProjectRange}
            onClear={() => setProjectRange(null)}
          />
        </div>
      </div>

      <div className="mt-4 overflow-hidden rounded-lg border border-gray-200">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="bg-table-head">
              <th className="px-4 py-3 text-xs font-semibold tracking-wide text-slate-700 uppercase">Project</th>
              <th className="px-4 py-3 text-xs font-semibold tracking-wide text-slate-700 uppercase">Status</th>
              <th className="px-4 py-3 text-right text-xs font-semibold tracking-wide text-slate-700 uppercase">
                Opening balance
              </th>
              <th className="px-4 py-3 text-right text-xs font-semibold tracking-wide text-slate-700 uppercase">
                Total in
              </th>
              <th className="px-4 py-3 text-right text-xs font-semibold tracking-wide text-slate-700 uppercase">
                Total out
              </th>
              <th className="px-4 py-3 text-right text-xs font-semibold tracking-wide text-slate-700 uppercase">
                Net balance
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {PROJECTS_OVERVIEW.map((project) => (
              <tr key={project.name} className="hover:bg-gray-50">
                <td className="px-4 py-3 text-sm font-medium text-brand-700">{project.name}</td>
                <td className="px-4 py-3">
                  <Pill tone="success">Active</Pill>
                </td>
                <td className="px-4 py-3 text-right text-sm text-slate-700">BDT {project.opening}</td>
                <td className="px-4 py-3 text-right text-sm text-slate-700">BDT {project.in}</td>
                <td className="px-4 py-3 text-right text-sm text-slate-700">BDT {project.out}</td>
                <td className="px-4 py-3 text-right text-sm font-semibold text-slate-900">BDT {project.net}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* quick cash-book switcher, mirrors the org switcher styling */}
      <div className="mt-8 -mx-8 -mb-6 flex items-center gap-3 border-t border-gray-200 bg-[#e7edf0] px-8 py-3">
        <CashBookSwitcher />
        <span className="rounded-md bg-brand-900 px-3 py-1.5 text-xs font-semibold text-white">Admin</span>
        <BranchBooksList />
      </div>

      {isModalOpen && <AddCashBookModal />}
      {editingCashBook && <AddCashBookModal initial={editingCashBook} />}

      {deletingCashBook && (
        <ConfirmDialog
          title={`Delete ${deletingCashBook.name}?`}
          message="This will permanently remove this cash book. This action cannot be undone."
          confirmLabel="Delete"
          onConfirm={() => {
            deleteCashBook(deletingCashBook.slug!);
            setDeletingCashBook(null);
          }}
          onCancel={() => setDeletingCashBook(null)}
        />
      )}
    </div>
  );
}
