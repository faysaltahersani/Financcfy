"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronDown, Eye, Loader2, Pencil, Plus, Search, Trash2 } from "lucide-react";
import Toggle from "@/components/ui/Toggle";
import RowActionsMenu from "@/components/ui/RowActionsMenu";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { useSuppliersStore, type Supplier } from "@/components/suppliers/data";
import AddSupplierModal from "@/components/suppliers/AddSupplierModal";
import { usePagination } from "@/lib/usePagination";

type StatusFilter = "all" | "active" | "inactive";

export default function SuppliersPage() {
  const router = useRouter();
  const { items: suppliers, loading, error, updateSupplier, deleteSupplier } = useSuppliersStore();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [sortAsc, setSortAsc] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null);
  const [deletingSupplier, setDeletingSupplier] = useState<Supplier | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const visible = suppliers
    .filter((s) => s.displayName.toLowerCase().includes(search.toLowerCase()))
    .filter((s) => statusFilter === "all" || (statusFilter === "active" ? s.active : !s.active))
    .sort((a, b) => (sortAsc ? 1 : -1) * a.displayName.localeCompare(b.displayName));

  const { paged, page, canPrev, canNext, prev, next, rangeLabel } = usePagination(visible, 10);

  const toggleActive = (supplier: Supplier) => {
    updateSupplier(supplier.id, { displayName: supplier.displayName, active: !supplier.active }).catch(() => {});
  };

  const handleSaved = () => {
    setShowAddModal(false);
    setEditingSupplier(null);
  };

  const handleDelete = async () => {
    if (!deletingSupplier) return;
    setDeleteError(null);
    try {
      await deleteSupplier(deletingSupplier.id);
      setDeletingSupplier(null);
    } catch {
      setDeleteError("Couldn't delete this supplier. Try again.");
    }
  };

  return (
    <div className="flex-1 bg-gray-50 px-8 py-6">
      <div className="flex flex-wrap items-center justify-between gap-y-3">
        <h1 className="text-2xl font-bold text-brand-700">Suppliers</h1>
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2">
            <span className="text-sm text-slate-600">Filter by</span>
            <div className="relative">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
                className="h-10 w-28 appearance-none rounded-md border border-gray-300 bg-white pl-3 pr-8 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
              >
                <option value="all">All</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            </div>
          </label>

          <div className="relative">
            <select
              disabled
              defaultValue=""
              aria-label="Projects"
              className="h-10 w-32 cursor-not-allowed appearance-none rounded-md border border-gray-200 bg-gray-50 pl-3 pr-8 text-sm text-gray-400"
            >
              <option value="" hidden>
                Projects
              </option>
            </select>
            <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-300" />
          </div>

          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search"
              className="h-10 w-56 rounded-md border border-gray-300 bg-white pl-9 pr-3 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
            />
          </div>

          <div className="flex h-10 items-stretch rounded-md bg-brand-700 text-white">
            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              className="flex items-center gap-1.5 rounded-l-md px-4 text-sm font-medium hover:bg-brand-800"
            >
              <Plus className="h-4 w-4" />
              New supplier
            </button>
            <button
              type="button"
              aria-label="More new supplier options"
              onClick={() => setShowAddModal(true)}
              className="flex items-center justify-center rounded-r-md border-l border-white/20 px-2 hover:bg-brand-800"
            >
              <ChevronDown className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="mt-4 overflow-hidden rounded-lg border border-gray-200 bg-white">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="bg-table-head">
              <th className="px-4 py-3 text-xs font-semibold tracking-wide text-slate-700 uppercase">
                <button
                  type="button"
                  onClick={() => setSortAsc((v) => !v)}
                  className="inline-flex items-center gap-1 hover:text-brand-700"
                >
                  Display name
                  <ChevronDown className={`h-3.5 w-3.5 transition-transform ${sortAsc ? "" : "rotate-180"}`} />
                </button>
              </th>
              <th className="px-4 py-3 text-xs font-semibold tracking-wide text-slate-700 uppercase">Name</th>
              <th className="px-4 py-3 text-xs font-semibold tracking-wide text-slate-700 uppercase">Mobile</th>
              <th className="px-4 py-3 text-xs font-semibold tracking-wide text-slate-700 uppercase">Email</th>
              <th className="px-4 py-3 text-xs font-semibold tracking-wide text-slate-700 uppercase">Currency</th>
              <th className="px-4 py-3 text-xs font-semibold tracking-wide text-slate-700 uppercase">Projects</th>
              <th className="px-4 py-3 text-xs font-semibold tracking-wide text-slate-700 uppercase">Status</th>
              <th className="px-4 py-3 text-right text-xs font-semibold tracking-wide text-slate-700 uppercase">
                Action
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading && (
              <tr>
                <td colSpan={8} className="px-4 py-10 text-center text-sm text-gray-400">
                  <Loader2 className="mx-auto mb-2 h-5 w-5 animate-spin text-brand-700" />
                  Loading suppliers…
                </td>
              </tr>
            )}
            {!loading && error && (
              <tr>
                <td colSpan={8} className="px-4 py-10 text-center text-sm text-rose-500">
                  {error} Is the backend running?
                </td>
              </tr>
            )}
            {!loading && !error && paged.map((supplier) => (
              <tr key={supplier.slug} className="hover:bg-gray-50">
                <td className="px-4 py-3 text-sm font-medium">
                  <Link href={`/suppliers/${supplier.slug}`} className="text-brand-700 hover:underline">
                    {supplier.displayName}
                  </Link>
                </td>
                <td className="px-4 py-3 text-sm text-slate-700">{supplier.name}</td>
                <td className="px-4 py-3 text-sm text-slate-700">{supplier.mobile}</td>
                <td className="px-4 py-3 text-sm text-slate-700">{supplier.email}</td>
                <td className="px-4 py-3 text-sm text-slate-700">{supplier.currency}</td>
                <td className="px-4 py-3 text-sm text-slate-700">{supplier.projects}</td>
                <td className="px-4 py-3">
                  <Toggle
                    checked={supplier.active}
                    onChange={() => toggleActive(supplier)}
                    label={`Toggle ${supplier.displayName} status`}
                  />
                </td>
                <td className="px-4 py-3 text-right">
                  <RowActionsMenu
                    actions={[
                      { label: "View", icon: Eye, onClick: () => router.push(`/suppliers/${supplier.slug}`) },
                      { label: "Edit", icon: Pencil, onClick: () => setEditingSupplier(supplier) },
                      {
                        label: "Delete",
                        icon: Trash2,
                        tone: "danger",
                        onClick: () => setDeletingSupplier(supplier),
                      },
                    ]}
                  />
                </td>
              </tr>
            ))}
            {!loading && !error && visible.length === 0 && (
              <tr>
                <td colSpan={8} className="px-4 py-10 text-center text-sm text-gray-400">
                  {suppliers.length === 0 ? "No suppliers yet." : `No suppliers match "${search}".`}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-3 flex items-center justify-between text-sm text-slate-600">
        <span>{rangeLabel}</span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={!canPrev}
            onClick={prev}
            className="rounded-md px-3 py-1.5 disabled:text-gray-300 enabled:hover:bg-gray-100 enabled:text-slate-700"
          >
            Prev
          </button>
          <span className="rounded-md bg-brand-100 px-3 py-1.5 font-semibold text-brand-800">{page}</span>
          <button
            type="button"
            disabled={!canNext}
            onClick={next}
            className="rounded-md px-3 py-1.5 disabled:text-gray-300 enabled:hover:bg-gray-100 enabled:text-slate-700"
          >
            Next
          </button>
        </div>
      </div>

      {showAddModal && <AddSupplierModal onCancel={() => setShowAddModal(false)} onSaved={handleSaved} />}

      {editingSupplier && (
        <AddSupplierModal initial={editingSupplier} onCancel={() => setEditingSupplier(null)} onSaved={handleSaved} />
      )}

      {deletingSupplier && (
        <ConfirmDialog
          title={`Delete ${deletingSupplier.displayName}?`}
          message={deleteError ?? "This will permanently remove this supplier. This action cannot be undone."}
          confirmLabel="Delete"
          onConfirm={handleDelete}
          onCancel={() => {
            setDeletingSupplier(null);
            setDeleteError(null);
          }}
        />
      )}
    </div>
  );
}
