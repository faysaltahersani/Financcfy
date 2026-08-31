"use client";

import { useState } from "react";
import { ChevronDown, ChevronRight, X } from "lucide-react";
import type { SalesRow } from "@/components/sales/SalesPage";

function ExpandableRow({ label, extra, children }: { label: string; extra?: string; children?: React.ReactNode }) {
  const [open, setOpen] = useState(!!children);
  return (
    <div className="border-b border-gray-100">
      <button
        type="button"
        onClick={() => children && setOpen((v) => !v)}
        className="flex w-full items-center justify-between px-6 py-3.5 text-left"
      >
        <span className="text-sm font-semibold text-slate-900">
          {label}
          {extra && <span className="ml-1 font-normal text-brand-700">{extra}</span>}
        </span>
        {children && (open ? <ChevronDown className="h-4 w-4 text-gray-400" /> : <ChevronRight className="h-4 w-4 text-gray-400" />)}
      </button>
      {open && children && <div className="px-6 pb-4">{children}</div>}
    </div>
  );
}

export default function SalesDetailPanel({
  row,
  onClose,
  onEdit,
}: {
  row: SalesRow;
  onClose: () => void;
  onEdit: () => void;
}) {
  const isInvoice = row.type === "Invoice";
  const isPayment = row.type === "Payment";

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40">
      <div className="flex h-full w-full max-w-md flex-col bg-white shadow-xl">
        <div className="flex items-center justify-between bg-brand-700 px-6 py-4">
          <h2 className="text-lg font-bold text-white">{row.type}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-rose-500 hover:bg-rose-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          <div className="border-b border-gray-100 px-6 py-5">
            {isInvoice && (
              <>
                <p className="text-sm text-slate-500">Total</p>
                <p className="text-2xl font-bold text-slate-900">{row.amount}</p>
                <p className="mt-3 text-sm text-slate-500">Balance due</p>
                <p className="text-lg font-semibold text-slate-900">{row.balance}</p>
                <div className="mt-4 flex items-center justify-between text-sm">
                  <div>
                    <p className="text-slate-500">Invoice date</p>
                    <p className="text-slate-700">{row.date}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-slate-500">Invoice no</p>
                    <p className="text-slate-700">#{row.no}</p>
                  </div>
                </div>
              </>
            )}
            {isPayment && (
              <>
                <p className="text-sm text-slate-500">Amount paid</p>
                <p className="text-2xl font-bold text-slate-900">{row.amount}</p>
                <div className="mt-4 flex items-center justify-between text-sm">
                  <div>
                    <p className="text-slate-500">Payment date</p>
                    <p className="text-slate-700">{row.date}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-slate-500">Payment no.</p>
                    <p className="text-slate-700">#{row.no}</p>
                  </div>
                </div>
              </>
            )}
            {!isInvoice && !isPayment && (
              <>
                <p className="text-sm text-slate-500">Total</p>
                <p className="text-2xl font-bold text-slate-900">{row.amount}</p>
                <div className="mt-4 flex items-center justify-between text-sm">
                  <div>
                    <p className="text-slate-500">Date</p>
                    <p className="text-slate-700">{row.date}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-slate-500">No.</p>
                    <p className="text-slate-700">#{row.no}</p>
                  </div>
                </div>
              </>
            )}
          </div>

          <ExpandableRow label={row.customer} extra="(Customer)">
            <div className="flex flex-col gap-2 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Customer</span>
                <span className="font-medium text-slate-800">{row.customer}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Open balance</span>
                <span className="font-medium text-slate-800">{row.balance}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Status</span>
                <span className="font-medium text-slate-800">{row.status}</span>
              </div>
            </div>
          </ExpandableRow>

          {row.paymentsApplied || row.appliedToInvoice ? (
            <ExpandableRow label="Transaction details">
              <p className="mb-2 text-xs font-semibold tracking-wide text-slate-500 uppercase">
                {isInvoice ? "Payment details" : "Payment details"}
              </p>
              {isInvoice &&
                row.paymentsApplied?.map((p, i) => (
                  <div key={i} className="flex items-center justify-between border-t border-gray-100 py-2 text-sm">
                    <div>
                      <p className="text-xs text-slate-400">Payment date</p>
                      <p className="text-slate-700">{p.date}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-slate-400">Paid</p>
                      <p className="font-medium text-slate-900">{p.paid}</p>
                    </div>
                  </div>
                ))}
              {isPayment && row.appliedToInvoice && (
                <div className="flex items-center justify-between border-t border-gray-100 py-2 text-sm">
                  <div>
                    <p className="text-xs text-amber-600">Invoice#{row.appliedToInvoice.no}</p>
                    <p className="mt-1 text-xs text-slate-400">Invoice date</p>
                    <p className="text-slate-700">{row.appliedToInvoice.date}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-slate-400">Original amount</p>
                    <p className="text-slate-700">{row.appliedToInvoice.originalAmount}</p>
                    <p className="mt-1 text-xs text-slate-400">Paid</p>
                    <p className="font-medium text-slate-900">{row.amount}</p>
                  </div>
                </div>
              )}
            </ExpandableRow>
          ) : (
            <div className="px-6 py-4 text-sm text-gray-400">
              Full transaction details aren&apos;t wired up in this preview yet.
            </div>
          )}

          {isInvoice && (
            <ExpandableRow label="Products and services">
              <div className="flex items-center justify-between border-t border-gray-100 py-2 text-sm">
                <span className="text-slate-500">Line total</span>
                <span className="font-medium text-slate-900">{row.amount}</span>
              </div>
            </ExpandableRow>
          )}
        </div>

        <div className="border-t border-gray-200 px-6 py-4">
          <button
            type="button"
            onClick={onEdit}
            className="rounded-md bg-brand-700 px-5 py-2 text-sm font-medium text-white hover:bg-brand-800"
          >
            Edit
          </button>
        </div>
      </div>
    </div>
  );
}
