"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronDown, Eye, Loader2, Pencil, Search, Trash2 } from "lucide-react";
import Pill from "@/components/ui/Pill";
import RowActionsMenu from "@/components/ui/RowActionsMenu";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { useCustomersStore, type Customer } from "@/components/customers/data";
import NewCustomerModal from "@/components/customers/NewCustomerModal";
import { usePagination } from "@/lib/usePagination";

export default function CustomersPage() {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const { items: customers, loading, error, deleteCustomer } = useCustomersStore();
  const [projectFilter, setProjectFilter] = useState("all");
  const [sortAsc, setSortAsc] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [deletingCustomer, setDeletingCustomer] = useState<Customer | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const projectOptions = Array.from(new Set(customers.map((c) => c.project).filter(Boolean))) as string[];

  const visible = customers
    .filter((c) => c.displayName.toLowerCase().includes(search.toLowerCase()))
    .filter((c) => projectFilter === "all" || c.project === projectFilter)
    .sort((a, b) => (sortAsc ? 1 : -1) * a.displayName.localeCompare(b.displayName));

  const { paged, page, canPrev, canNext, prev, next, rangeLabel } = usePagination(visible, 10);

  const handleSaved = () => {
    setShowAddModal(false);
    setEditingCustomer(null);
  };

  const handleDelete = async () => {
    if (!deletingCustomer) return;
    setDeleteError(null);
    try {
      await deleteCustomer(deletingCustomer.id);
      setDeletingCustomer(null);
    } catch {
      setDeleteError("Couldn't delete this customer. Try again.");
    }
  };

  return (
    <div className="flex-1 bg-gray-50 px-8 py-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-brand-700">Customers</h1>
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-sm text-slate-600">Filter by</span>

          <div className="relative">
            <select
              value={projectFilter}
              onChange={(e) => setProjectFilter(e.target.value)}
              disabled={projectOptions.length === 0}
              className="h-10 w-32 appearance-none rounded-md border border-gray-300 bg-white pl-3 pr-7 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600 disabled:cursor-not-allowed disabled:border-gray-200 disabled:bg-gray-100 disabled:text-gray-400"
            >
              <option value="all">All projects</option>
              {projectOptions.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-400" />
          </div>

          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search"
              className="h-10 w-40 rounded-md border border-gray-300 bg-white pl-9 pr-3 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
            />
          </div>

          <div className="flex h-10 items-stretch overflow-hidden rounded-md bg-brand-700 text-white hover:bg-brand-800">
            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              className="flex items-center gap-1.5 px-4 text-sm font-medium"
            >
              + New customer
            </button>
            <button
              type="button"
              aria-label="More new customer options"
              onClick={() => setShowAddModal(true)}
              className="flex items-center justify-center border-l border-white/20 px-2"
            >
              <ChevronDown className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="mt-4 overflow-x-auto rounded-lg border border-gray-200 bg-white">
        <table className="w-full min-w-[960px] border-collapse text-left">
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
              <th className="px-4 py-3 text-xs font-semibold tracking-wide text-slate-700 uppercase">Customer no.</th>
              <th className="px-4 py-3 text-xs font-semibold tracking-wide text-slate-700 uppercase">Address</th>
              <th className="px-4 py-3 text-xs font-semibold tracking-wide text-slate-700 uppercase">Mobile</th>
              <th className="px-4 py-3 text-xs font-semibold tracking-wide text-slate-700 uppercase">Email</th>
              <th className="px-4 py-3 text-xs font-semibold tracking-wide text-slate-700 uppercase">Currency</th>
              <th className="px-4 py-3 text-xs font-semibold tracking-wide text-slate-700 uppercase">Project</th>
              <th className="px-4 py-3 text-right text-xs font-semibold tracking-wide text-slate-700 uppercase">
                Action
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading && (
              <tr>
                <td colSpan={9} className="px-4 py-10 text-center text-sm text-gray-400">
                  <Loader2 className="mx-auto mb-2 h-5 w-5 animate-spin text-brand-700" />
                  Loading customers…
                </td>
              </tr>
            )}
            {!loading && error && (
              <tr>
                <td colSpan={9} className="px-4 py-10 text-center text-sm text-rose-500">
                  {error} Is the backend running?
                </td>
              </tr>
            )}
            {!loading && !error && paged.map((c) => (
              <tr key={c.customerNo} className="hover:bg-gray-50">
                <td className="px-4 py-3 text-sm font-medium">
                  <Link href={`/customers/${c.slug}`} className="text-brand-700 hover:underline">
                    {c.displayName}
                  </Link>
                </td>
                <td className="px-4 py-3 text-sm text-slate-700">{c.name}</td>
                <td className="px-4 py-3 text-sm text-slate-700">{c.customerNo}</td>
                <td className="px-4 py-3 text-sm text-slate-700">{c.address || "-"}</td>
                <td className="px-4 py-3 text-sm text-slate-700">{c.mobile}</td>
                <td className="px-4 py-3 text-sm text-slate-700">{c.email}</td>
                <td className="px-4 py-3 text-sm text-slate-700">{c.currency}</td>
                <td className="px-4 py-3 text-sm text-slate-700">
                  {c.project && <Pill tone="info">{c.project}</Pill>}
                </td>
                <td className="px-4 py-3 text-right">
                  <RowActionsMenu
                    actions={[
                      { label: "View", icon: Eye, onClick: () => router.push(`/customers/${c.slug}`) },
                      { label: "Edit", icon: Pencil, onClick: () => setEditingCustomer(c) },
                      {
                        label: "Delete",
                        icon: Trash2,
                        tone: "danger",
                        onClick: () => setDeletingCustomer(c),
                      },
                    ]}
                  />
                </td>
              </tr>
            ))}
            {!loading && !error && visible.length === 0 && (
              <tr>
                <td colSpan={9} className="px-4 py-10 text-center text-sm text-gray-400">
                  {customers.length === 0 ? "No customers yet." : `No customers match "${search}".`}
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

      {showAddModal && <NewCustomerModal onCancel={() => setShowAddModal(false)} onSaved={handleSaved} />}

      {editingCustomer && (
        <NewCustomerModal initial={editingCustomer} onCancel={() => setEditingCustomer(null)} onSaved={handleSaved} />
      )}

      {deletingCustomer && (
        <ConfirmDialog
          title={`Delete ${deletingCustomer.displayName}?`}
          message={deleteError ?? "This will permanently remove this customer. This action cannot be undone."}
          confirmLabel="Delete"
          onConfirm={handleDelete}
          onCancel={() => {
            setDeletingCustomer(null);
            setDeleteError(null);
          }}
        />
      )}
    </div>
  );
}
