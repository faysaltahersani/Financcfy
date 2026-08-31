"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown, Filter, Loader2, Printer, RefreshCw, Settings as SettingsIcon } from "lucide-react";
import Pill from "@/components/ui/Pill";
import SubTabs from "@/components/ui/SubTabs";
import RowActionsMenu from "@/components/ui/RowActionsMenu";
import CustomizeColumnsPanel, { type ColumnDef } from "@/components/ui/CustomizeColumnsPanel";
import EmptyStateIllustration from "@/components/icons/EmptyStateIllustration";
import { useCustomer, getCustomerAccount, money, titleCaseSlug } from "@/components/customers/data";
import NewCustomerModal from "@/components/customers/NewCustomerModal";

const TABS = [
  { key: "transactions", label: "Transaction list" },
  { key: "info", label: "Customer info" },
  { key: "statements", label: "Statements" },
] as const;

type TabKey = (typeof TABS)[number]["key"];
type ColumnKey = "type" | "no" | "dueDate" | "status" | "balance" | "total";

const CUSTOMIZABLE_COLUMNS: ColumnDef<ColumnKey>[] = [
  { key: "type", label: "Type" },
  { key: "no", label: "No." },
  { key: "dueDate", label: "Due date" },
  { key: "status", label: "Status" },
  { key: "balance", label: "Balance" },
  { key: "total", label: "Total" },
];

const DEFAULT_VISIBILITY: Record<ColumnKey, boolean> = {
  type: true,
  no: true,
  dueDate: true,
  status: true,
  balance: true,
  total: true,
};

function InfoRow({ label, value }: { label: string; value?: string }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-xs font-semibold tracking-wide text-gray-400 uppercase">{label}</span>
      <span className="text-sm text-slate-700">{value?.trim() ? value : "—"}</span>
    </div>
  );
}

export default function CustomerDetailPage({ customerSlug }: { customerSlug: string }) {
  const [tab, setTab] = useState<TabKey>("transactions");
  const [showEdit, setShowEdit] = useState(false);
  const [showCustomize, setShowCustomize] = useState(false);
  const [visibility, setVisibility] = useState<Record<ColumnKey, boolean>>(DEFAULT_VISIBILITY);
  const [noFilter, setNoFilter] = useState("");
  const { customer, loading, error, refresh } = useCustomer(customerSlug);
  const name = customer?.displayName ?? titleCaseSlug(customerSlug);
  const account = getCustomerAccount(customerSlug);
  const filteredRows = account.rows.filter((row) => row.no.toLowerCase().includes(noFilter.toLowerCase()));
  const toggleColumn = (key: ColumnKey) => setVisibility((prev) => ({ ...prev, [key]: !prev[key] }));

  if (loading) {
    return (
      <div className="flex flex-1 items-center justify-center bg-gray-50 py-24">
        <Loader2 className="h-6 w-6 animate-spin text-brand-700" />
      </div>
    );
  }

  if (error || !customer) {
    return (
      <div className="flex-1 bg-gray-50 px-8 py-6">
        <p className="text-sm text-slate-400">
          <Link href="/customers" className="hover:text-brand-700">
            Customers
          </Link>{" "}
          / <span className="text-brand-700">Details</span>
        </p>
        <div className="mt-4 rounded-lg bg-white px-6 py-16 text-center text-sm text-rose-500">
          {error ?? "Customer not found."}
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 bg-gray-50 px-8 py-6">
      <p className="text-sm text-slate-400">
        <Link href="/customers" className="hover:text-brand-700">
          Customers
        </Link>{" "}
        / <span className="text-brand-700">Details</span>
      </p>

      <div className="mt-3 rounded-lg bg-white p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <h1 className="text-2xl font-bold text-brand-700">{name}</h1>
          <div className="flex gap-6">
            <div className="border-l-2 border-emerald-400 pl-3">
              <p className="text-xs text-slate-400">Open</p>
              <p className="text-sm font-semibold text-slate-900">{money(account.stats.open)}</p>
            </div>
            <div className="border-l-2 border-rose-400 pl-3">
              <p className="text-xs text-slate-400">Overdue</p>
              <p className="text-sm font-semibold text-slate-900">{money(account.stats.overdue)}</p>
            </div>
            <div className="border-l-2 border-gray-300 pl-3">
              <p className="text-xs text-slate-400">Credit</p>
              <p className="text-sm font-semibold text-slate-900">{money(account.stats.credit)}</p>
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-3">
          <button
            type="button"
            disabled={!customer}
            onClick={() => setShowEdit(true)}
            className="rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Edit
          </button>
          <button
            type="button"
            className="rounded-md bg-brand-700 px-4 py-2 text-sm font-medium text-white hover:bg-brand-800"
          >
            Send invoices
          </button>
          <button
            type="button"
            className="flex items-center gap-1.5 rounded-md bg-brand-700 px-4 py-2 text-sm font-medium text-white hover:bg-brand-800"
          >
            New transaction
            <ChevronDown className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5">
          <SubTabs tabs={TABS} active={tab} onChange={(key) => setTab(key as TabKey)} />
        </div>
      </div>

      {tab === "info" ? (
        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className="rounded-lg border border-gray-200 bg-white p-6">
            <h3 className="text-sm font-bold text-slate-900">Contact details</h3>
            <div className="mt-4 grid grid-cols-2 gap-4">
              <InfoRow label="Display name" value={customer?.displayName} />
              <InfoRow label="Name" value={customer?.name} />
              <InfoRow label="Customer no." value={customer?.customerNo} />
              <InfoRow label="Mobile" value={customer?.mobile} />
              <InfoRow label="Email" value={customer?.email} />
              <InfoRow label="Currency" value={customer?.currency} />
              <InfoRow label="Project" value={customer?.project} />
              <InfoRow label="Price list" value={customer?.priceList} />
              <InfoRow label="Language" value={customer?.language} />
              <InfoRow label="Status" value={customer ? (customer.active === false ? "Inactive" : "Active") : undefined} />
            </div>
          </div>
          <div className="rounded-lg border border-gray-200 bg-white p-6">
            <h3 className="text-sm font-bold text-slate-900">Business info</h3>
            <div className="mt-4 grid grid-cols-2 gap-4">
              <InfoRow label="Company" value={customer?.company} />
              <InfoRow label="Phone" value={customer?.phone} />
              <InfoRow label="Website" value={customer?.website} />
              <InfoRow label="Other" value={customer?.other} />
              <div className="col-span-2">
                <InfoRow label="Address" value={customer?.address} />
              </div>
            </div>
          </div>
          <div className="rounded-lg border border-gray-200 bg-white p-6">
            <h3 className="text-sm font-bold text-slate-900">Customer address</h3>
            <div className="mt-4 grid grid-cols-2 gap-4">
              <InfoRow label="Country/Region" value={customer?.country} />
              <InfoRow label="Address line 1" value={customer?.addressLine1} />
              <InfoRow label="Address line 2" value={customer?.addressLine2} />
              <InfoRow label="City" value={customer?.city} />
              <InfoRow label="State" value={customer?.state} />
              <InfoRow label="Postcode" value={customer?.postcode} />
            </div>
          </div>
          <div className="rounded-lg border border-gray-200 bg-white p-6">
            <h3 className="text-sm font-bold text-slate-900">Tax info</h3>
            <div className="mt-4 grid grid-cols-2 gap-4">
              <InfoRow label="Tax treatment" value={customer?.taxTreatment ?? "Taxable"} />
              <InfoRow label="Default tax rate" value={customer?.taxRate} />
              <div className="col-span-2">
                <InfoRow label="Tax registration no." value={customer?.taxRegistrationNo} />
              </div>
            </div>
          </div>
          <div className="rounded-lg border border-gray-200 bg-white p-6">
            <h3 className="text-sm font-bold text-slate-900">Notes</h3>
            <p className="mt-4 whitespace-pre-wrap text-sm text-slate-700">
              {customer?.notes?.trim() ? customer.notes : "—"}
            </p>
          </div>
          <div className="rounded-lg border border-gray-200 bg-white p-6 lg:col-span-3">
            <h3 className="text-sm font-bold text-slate-900">Attachments</h3>
            {customer?.attachments && customer.attachments.length > 0 ? (
              <ul className="mt-4 flex flex-wrap gap-3">
                {customer.attachments.map((a) => (
                  <li
                    key={a.id}
                    className="flex items-center gap-2 rounded-md border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-slate-700"
                  >
                    {a.name}
                    <span className="text-xs text-gray-400">
                      ({a.size < 1024 ? `${a.size} B` : a.size < 1024 * 1024 ? `${(a.size / 1024).toFixed(1)} KB` : `${(a.size / (1024 * 1024)).toFixed(1)} MB`})
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 text-sm text-gray-400">No files attached.</p>
            )}
          </div>
        </div>
      ) : tab === "statements" ? (
        <div className="mt-4 flex items-center justify-center rounded-lg bg-white py-24 text-sm text-gray-400">
          Statements isn&apos;t wired up in this preview yet.
        </div>
      ) : (
        <>
          <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
            <div className="flex flex-wrap items-end gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="text-sm text-slate-700">Type</span>
                <select
                  defaultValue="all"
                  className="h-10 w-28 appearance-none rounded-md border border-gray-300 bg-white px-3 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
                >
                  <option value="all">All</option>
                </select>
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-sm text-slate-700">Projects</span>
                <select
                  disabled
                  defaultValue=""
                  className="h-10 w-32 cursor-not-allowed rounded-md border border-gray-200 bg-gray-100 px-3 text-sm text-gray-400"
                >
                  <option value="" hidden>
                    Projects
                  </option>
                </select>
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-sm text-slate-700">Date</span>
                <button
                  type="button"
                  className="h-10 rounded-md border border-gray-300 bg-white px-3 text-sm text-slate-700 hover:bg-gray-50"
                >
                  All time
                </button>
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-sm text-slate-700">No.</span>
                <input
                  value={noFilter}
                  onChange={(e) => setNoFilter(e.target.value)}
                  className="h-10 w-28 rounded-md border border-gray-300 bg-white px-3 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
                />
              </label>
              <button
                type="button"
                onClick={() => setNoFilter("")}
                className="flex h-10 items-center gap-2 rounded-full border border-gray-300 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-gray-50"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Reset
              </button>
              <span className="flex h-10 items-center gap-2 rounded-md border border-brand-600/30 bg-brand-100 px-4 text-sm font-medium text-brand-700">
                <Filter className="h-4 w-4" />
                Filter
              </span>
            </div>

            <button
              type="button"
              onClick={() => setShowCustomize(true)}
              className="flex h-10 items-center gap-1.5 rounded-md bg-brand-700 px-4 text-sm font-medium text-white hover:bg-brand-800"
            >
              <SettingsIcon className="h-4 w-4" />
              Settings
            </button>
          </div>

          <div className="mt-4 overflow-x-auto overflow-hidden rounded-lg border border-gray-200 bg-white">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="bg-table-head">
                  <th className="px-4 py-3 text-xs font-semibold tracking-wide text-slate-700 uppercase">Date</th>
                  {CUSTOMIZABLE_COLUMNS.filter((c) => visibility[c.key]).map((c) => (
                    <th
                      key={c.key}
                      className={`px-4 py-3 text-xs font-semibold tracking-wide text-slate-700 uppercase ${
                        c.key === "balance" || c.key === "total" ? "text-right" : ""
                      }`}
                    >
                      {c.label}
                    </th>
                  ))}
                  <th className="px-4 py-3 text-right text-xs font-semibold tracking-wide text-slate-700 uppercase">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredRows.map((row, index) => (
                  <tr key={index} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm font-medium text-brand-700">{row.date}</td>
                    {visibility.type && (
                      <td className="px-4 py-3">
                        <Pill tone="info">{row.type}</Pill>
                      </td>
                    )}
                    {visibility.no && <td className="px-4 py-3 text-sm text-slate-700">{row.no}</td>}
                    {visibility.dueDate && <td className="px-4 py-3 text-sm text-slate-700">{row.dueDate}</td>}
                    {visibility.status && (
                      <td className="px-4 py-3">
                        <Pill tone={row.statusTone}>{row.status}</Pill>
                      </td>
                    )}
                    {visibility.balance && (
                      <td className="px-4 py-3 text-right text-sm text-slate-700">{money(row.balance)}</td>
                    )}
                    {visibility.total && (
                      <td className="px-4 py-3 text-right text-sm text-slate-700">{money(row.total)}</td>
                    )}
                    <td className="px-4 py-3 text-right">
                      <RowActionsMenu actions={[{ label: "Print", icon: Printer, onClick: () => window.print() }]} />
                    </td>
                  </tr>
                ))}

                {filteredRows.length > 0 && (
                  <tr className="bg-gray-50/60 font-semibold text-slate-900">
                    <td
                      className="px-4 py-3 text-sm"
                      colSpan={1 + (["type", "no", "dueDate", "status"] as const).filter((k) => visibility[k]).length}
                    >
                      Total
                    </td>
                    {visibility.balance && (
                      <td className="px-4 py-3 text-right text-sm">
                        {money(filteredRows.reduce((sum, r) => sum + r.balance, 0))}
                      </td>
                    )}
                    {visibility.total && (
                      <td className="px-4 py-3 text-right text-sm">
                        {money(filteredRows.reduce((sum, r) => sum + r.total, 0))}
                      </td>
                    )}
                    <td className="px-4 py-3" />
                  </tr>
                )}

                {filteredRows.length === 0 && (
                  <tr>
                    <td colSpan={8}>
                      <div className="flex flex-col items-center justify-center gap-3 py-16">
                        <EmptyStateIllustration className="h-28 w-32" />
                        <p className="text-sm text-gray-400">{account.rows.length === 0 ? "No data" : "No transactions match this filter."}</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {filteredRows.length > 0 && (
            <div className="mt-3 flex items-center justify-between text-sm text-slate-600">
              <span>
                1-{filteredRows.length} ( Total: {filteredRows.length} )
              </span>
              <div className="flex items-center gap-1">
                <button type="button" disabled className="rounded-md px-3 py-1.5 text-gray-300">
                  Prev
                </button>
                <span className="rounded-md bg-brand-100 px-3 py-1.5 font-semibold text-brand-800">1</span>
                <button type="button" disabled className="rounded-md px-3 py-1.5 text-gray-300">
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {showCustomize && (
        <CustomizeColumnsPanel
          title="Customize"
          columns={CUSTOMIZABLE_COLUMNS}
          visibility={visibility}
          onToggle={toggleColumn}
          onReset={() => setVisibility(DEFAULT_VISIBILITY)}
          onClose={() => setShowCustomize(false)}
          onSave={() => setShowCustomize(false)}
        />
      )}

      {showEdit && customer && (
        <NewCustomerModal
          initial={customer}
          onCancel={() => setShowEdit(false)}
          onSaved={() => {
            setShowEdit(false);
            refresh();
          }}
        />
      )}
    </div>
  );
}
