"use client";

import { Menu, Printer, X } from "lucide-react";

type JournalRow = {
  account: string;
  contact?: string;
  description?: string;
  debit: string;
  credit: string;
};

type JournalEntry = {
  id: string;
  date: string;
  type: string;
  no: string;
  contact: string;
  project?: string;
  rows: JournalRow[];
  total?: { debit: string; credit: string };
};

export default function JournalReportModal({ entry, onClose }: { entry?: JournalEntry; onClose: () => void }) {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4 py-8 print:static print:bg-white print:px-0 print:py-0">
      <div className="flex max-h-full w-full max-w-2xl flex-col overflow-hidden rounded-lg bg-white shadow-xl print:max-h-none print:w-full print:max-w-none print:rounded-none print:shadow-none">
        <div className="flex items-center justify-between px-6 py-4 print:hidden">
          <h2 className="text-lg font-bold text-slate-900">Journal report</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-7 w-7 items-center justify-center rounded-full bg-rose-50 text-rose-500 hover:bg-rose-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex items-center gap-2 bg-slate-800 px-4 py-2.5 text-sm text-white print:hidden">
          <Menu className="h-4 w-4 shrink-0" />
          <span className="truncate font-mono text-xs text-slate-300">
            {entry ? `${entry.type} #${entry.no || "—"} · ${entry.date}` : "f073d1bc-0250-4600-ae21-3a9c7e1d5b6f"}
          </span>
        </div>

        {entry ? (
          <div className="flex-1 overflow-y-auto bg-white px-6 py-6 text-slate-900">
            <h3 className="text-base font-bold text-slate-900">Journal entry</h3>
            <div className="mt-3 grid grid-cols-2 gap-x-6 gap-y-3 text-sm sm:grid-cols-4">
              <div>
                <p className="text-xs text-slate-500">Date</p>
                <p className="font-semibold text-slate-900">{entry.date}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Transaction type/No</p>
                <p className="font-semibold text-slate-900">
                  {entry.type} ({entry.no})
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Contact</p>
                <p className="font-semibold text-slate-900">{entry.contact}</p>
              </div>
              {entry.project && (
                <div>
                  <p className="text-xs text-slate-500">Project</p>
                  <p className="font-semibold text-slate-900">{entry.project}</p>
                </div>
              )}
            </div>

            <table className="mt-5 w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="py-2 text-xs font-semibold text-slate-500 uppercase">Account</th>
                  <th className="py-2 text-xs font-semibold text-slate-500 uppercase">Description</th>
                  <th className="py-2 text-right text-xs font-semibold text-slate-500 uppercase">Debit</th>
                  <th className="py-2 text-right text-xs font-semibold text-slate-500 uppercase">Credit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {entry.rows.map((row, index) => (
                  <tr key={`${row.account}-${index}`}>
                    <td className="py-2 text-slate-700">{row.account}</td>
                    <td className="py-2 text-slate-500">{row.description || ""}</td>
                    <td className="py-2 text-right text-slate-700">{row.debit}</td>
                    <td className="py-2 text-right text-slate-700">{row.credit}</td>
                  </tr>
                ))}
                {entry.rows.length === 0 && (
                  <tr>
                    <td colSpan={4} className="py-6 text-center text-sm text-gray-400">
                      No line items on this entry.
                    </td>
                  </tr>
                )}
                {entry.total && (
                  <tr className="bg-gray-50 font-bold text-slate-900">
                    <td className="py-2">Total</td>
                    <td className="py-2" />
                    <td className="py-2 text-right">{entry.total.debit}</td>
                    <td className="py-2 text-right">{entry.total.credit}</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="flex h-80 items-center justify-center bg-slate-900 text-center">
            <p className="max-w-xs text-sm text-slate-400">Report preview isn&apos;t available in this demo.</p>
          </div>
        )}

        <div className="flex items-center justify-between border-t border-gray-200 px-6 py-4 print:hidden">
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-gray-300 bg-white px-5 py-2 text-sm font-medium text-slate-700 hover:bg-gray-50"
          >
            Cancel
          </button>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={handlePrint}
              className="flex items-center gap-1.5 rounded-md bg-brand-700 px-4 py-2 text-sm font-medium text-white hover:bg-brand-800"
            >
              <Printer className="h-4 w-4" />
              Print
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="rounded-md bg-brand-700 px-4 py-2 text-sm font-medium text-white hover:bg-brand-800"
            >
              Save as PDF
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
