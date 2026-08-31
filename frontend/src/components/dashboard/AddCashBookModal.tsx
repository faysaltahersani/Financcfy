"use client";

import { useId, useState } from "react";
import { ImagePlus, X } from "lucide-react";
import { initialsFor, toneForIndex, useCashBooks, type CashBookRow } from "@/components/dashboard/CashBookContext";
import { slugify } from "@/components/customers/data";

export default function AddCashBookModal({ initial }: { initial?: CashBookRow }) {
  const isEdit = Boolean(initial);
  const { cashBooks, addCashBook, updateCashBook, closeModal, closeEditModal } = useCashBooks();
  const close = isEdit ? closeEditModal : closeModal;
  const nameId = useId();
  const contactId = useId();
  const addressId = useId();
  const minCashOutId = useId();

  const [mainBook, setMainBook] = useState(initial?.mainBookName ?? "");
  const [name, setName] = useState(initial?.name ?? "");
  const [contactNumber, setContactNumber] = useState(initial?.contactNumber ?? "");
  const [address, setAddress] = useState(initial?.address ?? "");
  const [logoName, setLogoName] = useState<string | null>(initial?.logoName ?? null);
  const [allowDirectCashIn, setAllowDirectCashIn] = useState(initial?.settings?.allowDirectCashIn ?? true);
  const [allowCreateSubBook, setAllowCreateSubBook] = useState(initial?.settings?.allowCreateSubBook ?? true);
  const [allowCashInRequest, setAllowCashInRequest] = useState(initial?.settings?.allowCashInRequest ?? true);
  const [enableCashOutApproval, setEnableCashOutApproval] = useState(initial?.settings?.enableCashOutApproval ?? false);
  const [allowAutoAccept, setAllowAutoAccept] = useState(initial?.settings?.allowAutoAccept ?? false);
  const [minCashOut, setMinCashOut] = useState(initial?.minCashOutAmount ?? "0");
  const [error, setError] = useState<string | null>(null);

  const handleSave = () => {
    if (!name.trim()) {
      setError("Cash book name is required.");
      return;
    }
    const row: CashBookRow = {
      slug: initial?.slug ?? slugify(name),
      name: name.trim(),
      initials: initialsFor(name),
      avatarClass: initial?.avatarClass ?? toneForIndex(cashBooks.length),
      indent: initial?.indent ?? true,
      expand: initial?.expand,
      opening: initial?.opening ?? "0.00",
      in: initial?.in ?? "0.00",
      out: initial?.out ?? "0.00",
      net: initial?.net ?? "0.00",
      mainBookName: mainBook || undefined,
      contactNumber: contactNumber.trim() || undefined,
      address: address.trim() || undefined,
      logoName: logoName ?? undefined,
      settings: {
        allowDirectCashIn,
        allowCreateSubBook,
        allowCashInRequest,
        enableCashOutApproval,
        allowAutoAccept,
      },
      minCashOutAmount: minCashOut,
    };
    if (isEdit) {
      updateCashBook(initial!.slug, row);
    } else {
      addCashBook(row);
    }
    close();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4 py-8">
      <div className="max-h-full w-full max-w-2xl overflow-y-auto rounded-lg bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
          <h2 className="text-lg font-bold text-slate-900">{isEdit ? "Edit cash book" : "Add new cash book"}</h2>
          <button
            type="button"
            onClick={close}
            aria-label="Close"
            className="flex h-7 w-7 items-center justify-center rounded-full bg-rose-50 text-rose-500 hover:bg-rose-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-x-6 gap-y-4 px-6 py-5">
          <label className="flex flex-col gap-1.5 text-sm text-slate-700">
            Cash book type<span className="text-rose-500">*</span>
            <select className="h-10 rounded-md border border-gray-300 bg-white px-3 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600">
              <option>Branch cash book</option>
            </select>
          </label>

          <label className="flex flex-col gap-1.5 text-sm text-slate-700">
            Main cash book<span className="text-rose-500">*</span>
            <select
              value={mainBook}
              onChange={(e) => setMainBook(e.target.value)}
              className="h-10 rounded-md border border-gray-300 bg-white px-3 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
            >
              <option value="" disabled hidden>
                Select...
              </option>
              {cashBooks.map((book) => (
                <option key={book.name} value={book.name}>
                  {book.name}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1.5 text-sm text-slate-700">
            Cash book name<span className="text-rose-500">*</span>
            <input
              id={nameId}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Name"
              className="h-10 rounded-md border border-gray-300 bg-white px-3 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
            />
          </label>

          <label className="flex flex-col gap-1.5 text-sm text-slate-700">
            Contact number
            <div className="flex">
              <span className="flex h-10 items-center rounded-l-md border border-r-0 border-gray-300 bg-gray-50 px-2.5 text-base">
                🇧🇩
              </span>
              <input
                id={contactId}
                value={contactNumber}
                onChange={(e) => setContactNumber(e.target.value)}
                placeholder="eg: 01700000000"
                className="h-10 w-full rounded-r-md border border-gray-300 bg-white px-3 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
              />
            </div>
          </label>

          <div className="col-span-2 flex flex-col gap-1.5">
            <span className="text-sm text-slate-700">Cash book logo</span>
            <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-gray-300 bg-white py-6 text-center hover:border-brand-500 hover:bg-brand-100/30">
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(e) => setLogoName(e.target.files?.[0]?.name ?? null)}
              />
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-100 text-brand-700">
                <ImagePlus className="h-4 w-4" />
              </span>
              <span className="text-sm text-slate-500">{logoName ?? "Click to upload"}</span>
              {!logoName && <span className="text-xs text-gray-400">Max size is 2MB</span>}
            </label>
          </div>

          <label className="col-span-2 flex flex-col gap-1.5 text-sm text-slate-700">
            Contact address
            <textarea
              id={addressId}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Address"
              rows={3}
              className="resize-none rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
            />
          </label>

          <div className="col-span-2">
            <p className="text-sm font-semibold text-slate-900">Default settings</p>
            <div className="mt-3 grid grid-cols-2 gap-x-6 gap-y-3">
              <label className="flex items-center gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={allowDirectCashIn}
                  onChange={(e) => setAllowDirectCashIn(e.target.checked)}
                  className="h-4 w-4 rounded border-gray-300 text-brand-700 focus:ring-brand-600"
                />
                Allow direct cash in
              </label>
              <label className="flex items-center gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={allowCreateSubBook}
                  onChange={(e) => setAllowCreateSubBook(e.target.checked)}
                  className="h-4 w-4 rounded border-gray-300 text-brand-700 focus:ring-brand-600"
                />
                Allow create sub book
              </label>
              <label className="flex items-center gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={allowCashInRequest}
                  onChange={(e) => setAllowCashInRequest(e.target.checked)}
                  className="h-4 w-4 rounded border-gray-300 text-brand-700 focus:ring-brand-600"
                />
                Allow cash in request
              </label>
              <label className="flex items-center gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={enableCashOutApproval}
                  onChange={(e) => setEnableCashOutApproval(e.target.checked)}
                  className="h-4 w-4 rounded border-gray-300 text-brand-700 focus:ring-brand-600"
                />
                Enable cash out approval
              </label>
              <label className="flex items-center gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={allowAutoAccept}
                  onChange={(e) => setAllowAutoAccept(e.target.checked)}
                  className="h-4 w-4 rounded border-gray-300 text-brand-700 focus:ring-brand-600"
                />
                Allow auto accept
              </label>
            </div>

            <label className="mt-3 flex flex-col gap-1.5 text-sm text-slate-700">
              Minimum cash out amount to trigger approval
              <input
                id={minCashOutId}
                value={minCashOut}
                disabled={!enableCashOutApproval}
                onChange={(e) => setMinCashOut(e.target.value)}
                className={`h-10 w-56 rounded-md border px-3 text-sm focus:outline-none focus:ring-1 focus:ring-brand-600 ${
                  enableCashOutApproval
                    ? "border-gray-300 bg-white text-slate-700 focus:border-brand-600"
                    : "cursor-not-allowed border-gray-200 bg-gray-100 text-gray-400"
                }`}
              />
            </label>
          </div>
        </div>

        {error && <p className="px-6 text-sm text-rose-500">{error}</p>}

        <div className="flex justify-end gap-3 border-t border-gray-200 px-6 py-4">
          <button
            type="button"
            onClick={close}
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
