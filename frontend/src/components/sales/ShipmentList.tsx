"use client";

import { useState } from "react";
import { Pencil, Plus, Trash2, Truck, X } from "lucide-react";
import Pill, { type PillTone } from "@/components/ui/Pill";
import RowActionsMenu from "@/components/ui/RowActionsMenu";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { usePagination } from "@/lib/usePagination";
import { useDeliveryMethodsStore } from "@/components/settings/deliveryMethods";

type ShipmentStatus = "Pending" | "In transit" | "Delivered";
const STATUS_OPTIONS: ShipmentStatus[] = ["Pending", "In transit", "Delivered"];
const STATUS_TONE: Record<ShipmentStatus, PillTone> = {
  Pending: "warning",
  "In transit": "info",
  Delivered: "success",
};

type ShipmentRow = {
  id: string;
  shipmentNo: string;
  customer: string;
  carrier: string;
  trackingNo: string;
  date: string;
  status: ShipmentStatus;
};

const SEED_SHIPMENTS: ShipmentRow[] = [
  {
    id: "shp-1",
    shipmentNo: "SHP-2001",
    customer: "Tanjid",
    carrier: "Pathao Courier",
    trackingNo: "PC-889213",
    date: "26/02/2026",
    status: "Delivered",
  },
];

function todayDDMMYYYY() {
  const d = new Date();
  return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`;
}

function ShipmentModal({
  customers,
  initial,
  onCancel,
  onSave,
}: {
  customers: string[];
  initial?: ShipmentRow;
  onCancel: () => void;
  onSave: (row: ShipmentRow) => void;
}) {
  const isEdit = Boolean(initial);
  const { items: deliveryMethods } = useDeliveryMethodsStore();
  const carrierOptions = deliveryMethods.map((m) => m.name);
  const [customer, setCustomer] = useState(initial?.customer ?? customers[0] ?? "");
  const [carrier, setCarrier] = useState(initial?.carrier ?? carrierOptions[0] ?? "");
  const [trackingNo, setTrackingNo] = useState(initial?.trackingNo ?? "");
  const [status, setStatus] = useState<ShipmentStatus>(initial?.status ?? "Pending");
  const [error, setError] = useState<string | null>(null);

  const handleSave = () => {
    if (!customer.trim() || !trackingNo.trim()) {
      setError("Customer and tracking no. are required.");
      return;
    }
    onSave({
      id: initial?.id ?? `shp-${Date.now()}`,
      shipmentNo: initial?.shipmentNo ?? `SHP-${2000 + Math.floor(Math.random() * 9000)}`,
      customer,
      carrier,
      trackingNo: trackingNo.trim(),
      date: initial?.date ?? todayDDMMYYYY(),
      status,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4">
      <div className="w-full max-w-md rounded-lg bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
          <h2 className="text-lg font-bold text-slate-900">{isEdit ? "Edit shipment" : "New shipment"}</h2>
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
          <label className="flex flex-col gap-1.5 text-sm text-slate-700">
            Customer<span className="text-rose-500">*</span>
            {customers.length > 0 ? (
              <select
                value={customer}
                onChange={(e) => setCustomer(e.target.value)}
                className="h-10 rounded-md border border-gray-300 bg-white px-3 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
              >
                {customers.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            ) : (
              <input
                value={customer}
                onChange={(e) => setCustomer(e.target.value)}
                className="h-10 rounded-md border border-gray-300 bg-white px-3 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
              />
            )}
          </label>
          <div className="grid grid-cols-2 gap-4">
            <label className="flex flex-col gap-1.5 text-sm text-slate-700">
              Carrier
              <select
                value={carrier}
                onChange={(e) => setCarrier(e.target.value)}
                className="h-10 rounded-md border border-gray-300 bg-white px-3 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
              >
                {carrierOptions.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1.5 text-sm text-slate-700">
              Tracking no.<span className="text-rose-500">*</span>
              <input
                value={trackingNo}
                onChange={(e) => setTrackingNo(e.target.value)}
                className="h-10 rounded-md border border-gray-300 bg-white px-3 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
              />
            </label>
          </div>
          <label className="flex flex-col gap-1.5 text-sm text-slate-700">
            Status
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as ShipmentStatus)}
              className="h-10 rounded-md border border-gray-300 bg-white px-3 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
            >
              {STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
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

export default function ShipmentList({ customers }: { customers: string[] }) {
  const [rows, setRows] = useState<ShipmentRow[]>(SEED_SHIPMENTS);
  const [showAdd, setShowAdd] = useState(false);
  const [editing, setEditing] = useState<ShipmentRow | null>(null);
  const [deleting, setDeleting] = useState<ShipmentRow | null>(null);

  const { paged, page, canPrev, canNext, prev, next, rangeLabel } = usePagination(rows, 10);

  const handleSave = (row: ShipmentRow) => {
    setRows((prev) => {
      const exists = prev.some((r) => r.id === row.id);
      return exists ? prev.map((r) => (r.id === row.id ? row : r)) : [row, ...prev];
    });
    setShowAdd(false);
    setEditing(null);
  };

  return (
    <div className="flex flex-1 flex-col gap-4 bg-gray-50 px-8 py-6">
      <div className="flex items-center justify-end">
        <button
          type="button"
          onClick={() => setShowAdd(true)}
          className="flex h-10 items-center gap-1.5 rounded-md bg-brand-700 px-4 text-sm font-medium text-white hover:bg-brand-800"
        >
          <Plus className="h-4 w-4" />
          New shipment
        </button>
      </div>

      <div className="overflow-x-auto overflow-hidden rounded-lg border border-gray-200 bg-white">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="bg-table-head">
              <th className="px-4 py-3 text-xs font-semibold tracking-wide text-slate-700 uppercase">Shipment no.</th>
              <th className="px-4 py-3 text-xs font-semibold tracking-wide text-slate-700 uppercase">Customer</th>
              <th className="px-4 py-3 text-xs font-semibold tracking-wide text-slate-700 uppercase">Carrier</th>
              <th className="px-4 py-3 text-xs font-semibold tracking-wide text-slate-700 uppercase">Tracking no.</th>
              <th className="px-4 py-3 text-xs font-semibold tracking-wide text-slate-700 uppercase">Date</th>
              <th className="px-4 py-3 text-xs font-semibold tracking-wide text-slate-700 uppercase">Status</th>
              <th className="px-4 py-3 text-right text-xs font-semibold tracking-wide text-slate-700 uppercase">
                Action
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {paged.map((row) => (
              <tr key={row.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 text-sm font-medium text-brand-700">
                  <span className="inline-flex items-center gap-1.5">
                    <Truck className="h-3.5 w-3.5 text-gray-400" />
                    {row.shipmentNo}
                  </span>
                </td>
                <td className="px-4 py-3 text-sm text-slate-700">{row.customer}</td>
                <td className="px-4 py-3 text-sm text-slate-700">{row.carrier}</td>
                <td className="px-4 py-3 text-sm text-slate-700">{row.trackingNo}</td>
                <td className="px-4 py-3 text-sm text-slate-700">{row.date}</td>
                <td className="px-4 py-3">
                  <Pill tone={STATUS_TONE[row.status]}>{row.status}</Pill>
                </td>
                <td className="px-4 py-3 text-right">
                  <RowActionsMenu
                    actions={[
                      { label: "Edit", icon: Pencil, onClick: () => setEditing(row) },
                      { label: "Delete", icon: Trash2, tone: "danger", onClick: () => setDeleting(row) },
                    ]}
                  />
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-16 text-center text-sm text-gray-400">
                  No shipments yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {rows.length > 0 && (
        <div className="flex items-center justify-between text-sm text-slate-600">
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
      )}

      {showAdd && <ShipmentModal customers={customers} onCancel={() => setShowAdd(false)} onSave={handleSave} />}
      {editing && (
        <ShipmentModal customers={customers} initial={editing} onCancel={() => setEditing(null)} onSave={handleSave} />
      )}
      {deleting && (
        <ConfirmDialog
          title={`Delete ${deleting.shipmentNo}?`}
          message="This will permanently remove this shipment record. This action cannot be undone."
          confirmLabel="Delete"
          onConfirm={() => {
            setRows((prev) => prev.filter((r) => r.id !== deleting.id));
            setDeleting(null);
          }}
          onCancel={() => setDeleting(null)}
        />
      )}
    </div>
  );
}
