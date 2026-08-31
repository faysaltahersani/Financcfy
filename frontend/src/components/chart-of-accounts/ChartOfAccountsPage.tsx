"use client";

import { Fragment, useId, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ChevronDown,
  ChevronRight,
  ChevronUp,
  ChevronsUpDown,
  Eye,
  Pencil,
  RefreshCw,
  Trash2,
  X,
} from "lucide-react";
import { StatCard } from "@/components/ui/StatCard";
import Toggle from "@/components/ui/Toggle";
import RowActionsMenu from "@/components/ui/RowActionsMenu";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import HelpPopover from "@/components/ui/HelpPopover";
import { useChartOfAccountsStore, type LeafAccount, type Category } from "@/components/chart-of-accounts/data";


type SortColumn = "code" | "balance" | null;
type SortDir = "asc" | "desc";
type StatusFilter = "all" | "active" | "inactive";

function money(n: number) {
  return `BDT ${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function formatToday() {
  const d = new Date();
  return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`;
}

/**
 * Flattens a category's accounts into a display-ready, filtered, sorted row list.
 * Subaccounts (parentId set) render directly under their parent at depth 1; if a
 * subaccount's parent got filtered out, it's promoted to depth 0 so a real match is
 * never silently hidden.
 */
function buildAccountRows(
  accounts: LeafAccount[],
  opts: { nameQuery: string; statusFilter: StatusFilter; sortColumn: SortColumn; sortDir: SortDir },
): (LeafAccount & { depth: 0 | 1 })[] {
  const matches = (a: LeafAccount) => {
    if (opts.statusFilter !== "all" && a.active !== (opts.statusFilter === "active")) return false;
    if (opts.nameQuery && !a.name.toLowerCase().includes(opts.nameQuery)) return false;
    return true;
  };
  const filtered = accounts.filter(matches);
  const filteredIds = new Set(filtered.map((a) => a.id));

  const sortList = (list: LeafAccount[]) => {
    if (!opts.sortColumn) return list;
    const column = opts.sortColumn;
    return [...list].sort((a, b) => {
      const diff = a[column] - b[column];
      return opts.sortDir === "asc" ? diff : -diff;
    });
  };

  const roots = sortList(filtered.filter((a) => !a.parentId || !filteredIds.has(a.parentId)));
  const rows: (LeafAccount & { depth: 0 | 1 })[] = [];
  for (const root of roots) {
    rows.push({ ...root, depth: 0 });
    const children = sortList(filtered.filter((a) => a.parentId === root.id));
    for (const child of children) rows.push({ ...child, depth: 1 });
  }
  return rows;
}

function CreateAccountModal({
  categories,
  initial,
  onCancel,
  onSave,
}: {
  categories: { typeKey: string; typeName: string; category: Category }[];
  initial?: { typeKey: string; categoryName: string; account: LeafAccount };
  onCancel: () => void;
  onSave: (typeKey: string, categoryName: string, account: LeafAccount) => void;
}) {
  const isEdit = Boolean(initial);
  const nameId = useId();
  const balanceId = useId();
  const dateId = useId();
  const codeId = useId();

  const initialIndex = initial
    ? Math.max(
        0,
        categories.findIndex((c) => c.typeKey === initial.typeKey && c.category.name === initial.categoryName),
      )
    : 0;

  const [selection, setSelection] = useState(initialIndex);
  const [name, setName] = useState(initial?.account.name ?? "");
  const [makeSubaccount, setMakeSubaccount] = useState(Boolean(initial?.account.parentId));
  const [parentId, setParentId] = useState(initial?.account.parentId ?? "");
  const [balance, setBalance] = useState(initial ? String(initial.account.balance) : "");
  const [asOfDate, setAsOfDate] = useState(initial?.account.asOfDate ?? formatToday());
  const [code, setCode] = useState(initial ? String(initial.account.code) : "");
  const [error, setError] = useState<string | null>(null);

  const picked = categories[selection];
  const detailType =
    picked.category.name === "Cash and cash equivalents"
      ? "Bank"
      : picked.category.name === "Accounts Receivable (A/R)"
        ? "Accounts receivable (A/R)"
        : picked.category.name;

  const parentOptions = picked.category.accounts.filter((a) => !a.parentId && a.id !== initial?.account.id);

  const handleSave = () => {
    if (!name.trim()) {
      setError("Name is required.");
      return;
    }
    const codeNum = Number(code);
    if (!code || Number.isNaN(codeNum) || codeNum < picked.category.codeMin || codeNum > picked.category.codeMax) {
      setError(`Code must be between ${picked.category.codeMin.toLocaleString()} and ${picked.category.codeMax.toLocaleString()}.`);
      return;
    }
    if (makeSubaccount && parentOptions.length > 0 && !parentId) {
      setError("Select a parent account.");
      return;
    }
    onSave(picked.typeKey, picked.category.name, {
      id: initial?.account.id ?? `${slugify(name)}-${codeNum}`,
      name: name.trim(),
      code: codeNum,
      detailType,
      asOfDate,
      balance: Number(balance) || 0,
      active: initial?.account.active ?? true,
      parentId: makeSubaccount && parentId ? parentId : undefined,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4">
      <div className="w-full max-w-2xl rounded-lg bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
          <h2 className="text-lg font-bold text-slate-900">{isEdit ? "Edit account" : "Create account"}</h2>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close"
            className="flex h-7 w-7 items-center justify-center rounded-full bg-rose-50 text-rose-500 hover:bg-rose-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-x-6 gap-y-4 px-6 py-5">
          <label className="flex flex-col gap-1.5 text-sm text-slate-700">
            Account Type<span className="text-rose-500">*</span>
            <select
              value={selection}
              onChange={(e) => {
                setSelection(Number(e.target.value));
                setParentId("");
              }}
              className="h-10 rounded-md border border-brand-600 bg-white px-3 text-sm text-slate-700 focus:outline-none focus:ring-1 focus:ring-brand-600"
            >
              {categories.map((c, index) => (
                <option key={`${c.typeKey}-${c.category.name}`} value={index}>
                  {c.category.name}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1.5 text-sm text-slate-700">
            Name<span className="text-rose-500">*</span>
            <input
              id={nameId}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Name"
              className="h-10 rounded-md border border-gray-300 bg-white px-3 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
            />
          </label>

          <label className="flex flex-col gap-1.5 text-sm text-slate-700">
            Detail type<span className="text-rose-500">*</span>
            <select
              value={detailType}
              disabled
              className="h-10 cursor-not-allowed rounded-md border border-gray-300 bg-gray-100 px-3 text-sm text-slate-600"
            >
              <option>{detailType}</option>
            </select>
          </label>

          <label className="flex items-center gap-2 self-end pb-2.5 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={makeSubaccount}
              onChange={(e) => setMakeSubaccount(e.target.checked)}
              className="h-4 w-4 rounded border-gray-300 text-brand-700 focus:ring-brand-600"
            />
            Make this a subaccount
          </label>

          {makeSubaccount && (
            <label className="col-span-2 flex flex-col gap-1.5 text-sm text-slate-700">
              Parent account<span className="text-rose-500">*</span>
              <select
                value={parentId}
                onChange={(e) => setParentId(e.target.value)}
                disabled={parentOptions.length === 0}
                className="h-10 rounded-md border border-gray-300 bg-white px-3 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-400"
              >
                <option value="">
                  {parentOptions.length ? "Select parent account" : "No accounts available in this category yet"}
                </option>
                {parentOptions.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>
            </label>
          )}

          {detailType === "Bank" && (
            <div className="col-span-2 rounded-md bg-gray-50 p-4 text-sm text-slate-600">
              Use Bank accounts to track all your current activity, including debit card transactions. Each
              current account your company has at a bank or other financial institution should have its own
              Bank type account in Financcfy.
            </div>
          )}

          <label className="flex flex-col gap-1.5 text-sm text-slate-700">
            Balance
            <input
              id={balanceId}
              value={balance}
              onChange={(e) => setBalance(e.target.value)}
              placeholder="balance"
              inputMode="decimal"
              className="h-10 rounded-md border border-gray-300 bg-white px-3 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
            />
          </label>

          <label className="flex flex-col gap-1.5 text-sm text-slate-700">
            As of date
            <input
              id={dateId}
              value={asOfDate}
              onChange={(e) => setAsOfDate(e.target.value)}
              className="h-10 rounded-md border border-gray-300 bg-white px-3 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
            />
          </label>

          <label className="flex flex-col gap-1.5 text-sm text-slate-700">
            Code (min: {picked.category.codeMin.toLocaleString()} - max: {picked.category.codeMax.toLocaleString()})
            <span className="text-rose-500">*</span>
            <input
              id={codeId}
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="code"
              inputMode="numeric"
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

const CHART_OF_ACCOUNTS_HELP = (
  <>
    Every account you use to track money in and out of your business lives here, grouped by type and category.
    Click a type or category row to expand it, then use the filters above to find a specific account by name or
    status.
  </>
);

const COLUMNS = [
  { label: "Type", sortKey: null },
  { label: "Code", sortKey: "code" as const },
  { label: "Detail type", sortKey: null },
  { label: "Status", sortKey: null },
  { label: "As of date", sortKey: null },
  { label: "Balance", sortKey: "balance" as const },
  { label: "Actions", sortKey: null },
];

export default function ChartOfAccountsPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [sortColumn, setSortColumn] = useState<SortColumn>(null);
  const [sortDir, setSortDir] = useState<SortDir>("asc");
  const { items: types, setItems: setTypes } = useChartOfAccountsStore();
  const [openTypes, setOpenTypes] = useState<Record<string, boolean>>({});
  const [openCategories, setOpenCategories] = useState<Record<string, boolean>>({});
  const [showModal, setShowModal] = useState(false);
  const [editingAccount, setEditingAccount] = useState<{
    typeKey: string;
    categoryName: string;
    account: LeafAccount;
  } | null>(null);
  const [deletingAccount, setDeletingAccount] = useState<{
    typeKey: string;
    categoryName: string;
    account: LeafAccount;
  } | null>(null);

  const toggleType = (key: string) => setOpenTypes((prev) => ({ ...prev, [key]: !prev[key] }));
  const toggleCategory = (key: string) => setOpenCategories((prev) => ({ ...prev, [key]: !prev[key] }));
  const toggleSort = (column: "code" | "balance") => {
    if (sortColumn === column) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortColumn(column);
      setSortDir("asc");
    }
  };

  const nameQuery = name.trim().toLowerCase();
  const searching = nameQuery.length > 0;
  const hiding = searching || statusFilter !== "all";

  const handleResetFilters = () => {
    setName("");
    setFilterType("all");
    setStatusFilter("all");
  };

  const modalCategories = types.flatMap((type) =>
    type.categories.map((category) => ({ typeKey: type.key, typeName: type.name, category })),
  );

  const toggleAccountActive = (typeKey: string, categoryName: string, accountId: string) => {
    setTypes((prev) =>
      prev.map((type) =>
        type.key !== typeKey
          ? type
          : {
              ...type,
              categories: type.categories.map((category) =>
                category.name !== categoryName
                  ? category
                  : {
                      ...category,
                      accounts: category.accounts.map((a) =>
                        a.id === accountId ? { ...a, active: !a.active } : a,
                      ),
                    },
              ),
            },
      ),
    );
  };

  const handleSaveAccount = (typeKey: string, categoryName: string, account: LeafAccount) => {
    setTypes((prev) => {
      let next = prev;
      if (editingAccount) {
        const old = editingAccount;
        next = next.map((type) =>
          type.key !== old.typeKey
            ? type
            : {
                ...type,
                total: type.total - old.account.balance,
                categories: type.categories.map((category) =>
                  category.name !== old.categoryName
                    ? category
                    : {
                        ...category,
                        total: category.total - old.account.balance,
                        accounts: category.accounts.filter((a) => a.id !== old.account.id),
                      },
                ),
              },
        );
      }
      next = next.map((type) =>
        type.key !== typeKey
          ? type
          : {
              ...type,
              total: type.total + account.balance,
              categories: type.categories.map((category) =>
                category.name !== categoryName
                  ? category
                  : {
                      ...category,
                      total: category.total + account.balance,
                      accounts: [...category.accounts, account],
                    },
              ),
            },
      );
      return next;
    });
    setOpenTypes((prev) => ({ ...prev, [typeKey]: true }));
    setOpenCategories((prev) => ({ ...prev, [`${typeKey}:${categoryName}`]: true }));
    setShowModal(false);
    setEditingAccount(null);
  };

  const handleDeleteAccount = () => {
    if (!deletingAccount) return;
    const { typeKey, categoryName, account } = deletingAccount;
    setTypes((prev) =>
      prev.map((type) => {
        if (type.key !== typeKey) return type;
        let removedTotal = 0;
        const categories = type.categories.map((category) => {
          if (category.name !== categoryName) return category;
          const toRemove = category.accounts.filter((a) => a.id === account.id || a.parentId === account.id);
          removedTotal = toRemove.reduce((sum, a) => sum + a.balance, 0);
          return {
            ...category,
            total: category.total - removedTotal,
            accounts: category.accounts.filter((a) => a.id !== account.id && a.parentId !== account.id),
          };
        });
        return { ...type, total: type.total - removedTotal, categories };
      }),
    );
    setDeletingAccount(null);
  };

  const visibleTypes = types.filter((type) => filterType === "all" || type.key === filterType);

  return (
    <div className="flex-1 bg-gray-50 px-8 py-6">
      <h1 className="text-2xl font-bold text-brand-700">Chart of accounts</h1>

      {/* filter row */}
      <div className="mt-4 flex flex-wrap items-end gap-4">
        <label className="flex flex-col gap-1.5">
          <span className="text-sm text-slate-700">Account Type</span>
          <div className="relative">
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="h-10 w-44 appearance-none rounded-md border border-gray-300 bg-white pl-3 pr-9 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
            >
              <option value="all">All</option>
              {types.map((type) => (
                <option key={type.key} value={type.key}>
                  {type.name}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          </div>
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-sm text-slate-700">Name</span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Search accounts"
            className="h-10 w-44 rounded-md border border-gray-300 bg-white px-3 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-sm text-slate-700">Status</span>
          <div className="relative">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
              className="h-10 w-32 appearance-none rounded-md border border-gray-300 bg-white pl-3 pr-9 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
            >
              <option value="all">All</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          </div>
        </label>

        <button
          type="button"
          onClick={handleResetFilters}
          className="flex h-10 items-center gap-2 rounded-md border border-brand-600 bg-white px-4 text-sm font-medium text-brand-700 hover:bg-brand-100/50"
        >
          <RefreshCw className="h-4 w-4" />
          Reset
        </button>

        <div className="ml-auto flex items-center gap-3">
          <HelpPopover
            title="About the chart of accounts"
            buttonClassName="flex h-10 items-center gap-2 rounded-md border border-brand-600 bg-white px-4 text-sm font-medium text-brand-700 hover:bg-brand-100/50"
          >
            {CHART_OF_ACCOUNTS_HELP}
          </HelpPopover>
          <button
            type="button"
            onClick={() => setShowModal(true)}
            className="flex h-10 items-center rounded-md bg-brand-700 px-4 text-sm font-medium text-white hover:bg-brand-800"
          >
            Add new
          </button>
        </div>
      </div>

      {/* stat cards */}
      <div className="mt-4 grid grid-cols-5 gap-4">
        <StatCard tone="teal" symbol="+" amount={money(types[3].total)} label="Income" />
        <StatCard tone="green" symbol="+" amount={money(types[1].total)} label="Liabilities" />
        <StatCard tone="teal" symbol="+" amount={money(types[2].total)} label="Equity" />
        <StatCard tone="tan" symbol="-" amount={money(types[4].total)} label="Expense" />
        <StatCard tone="gray" symbol="=" amount={money(types[0].total)} label="Assets" />
      </div>

      {/* table */}
      <div className="mt-4 overflow-x-auto overflow-hidden rounded-lg border border-gray-200 bg-white">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="bg-table-head">
              {COLUMNS.map(({ label, sortKey }) => {
                const alignRight = label === "Balance" || label === "Actions";
                if (!sortKey) {
                  return (
                    <th
                      key={label}
                      className={`px-4 py-3 text-xs font-semibold tracking-wide text-slate-700 uppercase ${
                        alignRight ? "text-right" : ""
                      }`}
                    >
                      {label}
                    </th>
                  );
                }
                const active = sortColumn === sortKey;
                return (
                  <th
                    key={label}
                    className={`px-4 py-3 text-xs font-semibold tracking-wide text-slate-700 uppercase ${
                      alignRight ? "text-right" : ""
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleSort(sortKey)}
                      className={`inline-flex items-center gap-1 ${alignRight ? "flex-row-reverse" : ""} ${
                        active ? "text-brand-700" : ""
                      }`}
                    >
                      {label}
                      {active ? (
                        sortDir === "asc" ? (
                          <ChevronUp className="h-3.5 w-3.5" />
                        ) : (
                          <ChevronDown className="h-3.5 w-3.5" />
                        )
                      ) : (
                        <ChevronsUpDown className="h-3.5 w-3.5 text-gray-300" />
                      )}
                    </button>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {visibleTypes.map((type, typeIndex) => {
              const typeOpen = searching ? true : !!openTypes[type.key];

              const rowsByCategory = type.categories.map((category) => ({
                category,
                rows: buildAccountRows(category.accounts, { nameQuery, statusFilter, sortColumn, sortDir }),
              }));
              const visibleCategories = hiding ? rowsByCategory.filter((c) => c.rows.length > 0) : rowsByCategory;

              if (hiding && visibleCategories.length === 0) return null;

              return (
                <Fragment key={type.key}>
                  <tr className={typeIndex % 2 === 0 ? "bg-slate-50/60" : "bg-amber-50/40"}>
                    <td className="px-4 py-3 text-sm">
                      <button
                        type="button"
                        onClick={() => toggleType(type.key)}
                        className="inline-flex items-center gap-2 font-medium text-brand-700"
                      >
                        {typeOpen ? (
                          <ChevronDown className="h-4 w-4 text-brand-600" />
                        ) : (
                          <ChevronRight className="h-4 w-4 text-brand-600" />
                        )}
                        {type.name}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-sm font-medium text-brand-700">{type.codeRange}</td>
                    <td className="px-4 py-3 text-sm text-slate-700" />
                    <td className="px-4 py-3 text-sm text-slate-700" />
                    <td className="px-4 py-3 text-sm text-slate-700" />
                    <td className="px-4 py-3 text-right text-sm font-bold text-slate-900">{money(type.total)}</td>
                    <td className="px-4 py-3 text-right" />
                  </tr>

                  {typeOpen && type.categories.length === 0 && (
                    <tr key={`${type.key}-empty`} className="bg-white">
                      <td colSpan={7} className="px-4 py-3 pl-10 text-sm text-gray-400">
                        No accounts to show in this preview yet.
                      </td>
                    </tr>
                  )}

                  {typeOpen &&
                    visibleCategories.map(({ category, rows }) => {
                      const categoryKey = `${type.key}:${category.name}`;
                      const categoryOpen = searching ? true : (openCategories[categoryKey] ?? true);
                      return (
                        <Fragment key={categoryKey}>
                          <tr className="bg-white">
                            <td className="px-4 py-3 pl-10 text-sm">
                              <button
                                type="button"
                                onClick={() => toggleCategory(categoryKey)}
                                className="inline-flex items-center gap-2 font-medium text-brand-700"
                              >
                                {categoryOpen ? (
                                  <ChevronDown className="h-4 w-4 text-brand-600" />
                                ) : (
                                  <ChevronRight className="h-4 w-4 text-brand-600" />
                                )}
                                {category.name}
                              </button>
                            </td>
                            <td className="px-4 py-3 text-sm font-medium text-brand-700">
                              {category.codeMin.toLocaleString()} - {category.codeMax.toLocaleString()}
                            </td>
                            <td className="px-4 py-3" />
                            <td className="px-4 py-3" />
                            <td className="px-4 py-3" />
                            <td className="px-4 py-3 text-right text-sm font-semibold text-slate-900">
                              {money(category.total)}
                            </td>
                            <td className="px-4 py-3 text-right" />
                          </tr>

                          {categoryOpen && rows.length === 0 && (
                            <tr key={`${categoryKey}-empty`}>
                              <td colSpan={7} className="px-4 py-3 pl-16 text-sm text-gray-400">
                                No accounts to show in this preview yet.
                              </td>
                            </tr>
                          )}

                          {categoryOpen &&
                            rows.map((account) => (
                              <tr key={account.id} className="hover:bg-gray-50">
                                <td className={`px-4 py-3 text-sm ${account.depth === 1 ? "pl-24" : "pl-16"}`}>
                                  <Link
                                    href={`/chart-of-accounts/${account.id}`}
                                    className="text-slate-700 hover:text-brand-700 hover:underline"
                                  >
                                    {account.name}
                                  </Link>
                                </td>
                                <td className="px-4 py-3 text-sm text-slate-700">{account.code.toLocaleString()}</td>
                                <td className="px-4 py-3 text-sm text-slate-700">{account.detailType}</td>
                                <td className="px-4 py-3">
                                  <Toggle
                                    checked={account.active}
                                    onChange={() => toggleAccountActive(type.key, category.name, account.id)}
                                    label={`${account.name} status`}
                                  />
                                </td>
                                <td className="px-4 py-3 text-sm text-slate-700">{account.asOfDate}</td>
                                <td className="px-4 py-3 text-right text-sm text-slate-700">{money(account.balance)}</td>
                                <td className="px-4 py-3 text-right">
                                  <RowActionsMenu
                                    actions={[
                                      {
                                        label: "View",
                                        icon: Eye,
                                        onClick: () => router.push(`/chart-of-accounts/${account.id}`),
                                      },
                                      {
                                        label: "Edit",
                                        icon: Pencil,
                                        onClick: () =>
                                          setEditingAccount({ typeKey: type.key, categoryName: category.name, account }),
                                      },
                                      {
                                        label: "Delete",
                                        icon: Trash2,
                                        tone: "danger",
                                        onClick: () =>
                                          setDeletingAccount({ typeKey: type.key, categoryName: category.name, account }),
                                      },
                                    ]}
                                  />
                                </td>
                              </tr>
                            ))}
                        </Fragment>
                      );
                    })}
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>

      {showModal && (
        <CreateAccountModal categories={modalCategories} onCancel={() => setShowModal(false)} onSave={handleSaveAccount} />
      )}

      {editingAccount && (
        <CreateAccountModal
          categories={modalCategories}
          initial={editingAccount}
          onCancel={() => setEditingAccount(null)}
          onSave={handleSaveAccount}
        />
      )}

      {deletingAccount && (
        <ConfirmDialog
          title={`Delete ${deletingAccount.account.name}?`}
          message="This will permanently remove this account from your chart of accounts. This action cannot be undone."
          onConfirm={handleDeleteAccount}
          onCancel={() => setDeletingAccount(null)}
        />
      )}
    </div>
  );
}
