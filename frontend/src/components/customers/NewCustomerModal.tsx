"use client";

import { useState } from "react";
import { Loader2, Paperclip, X } from "lucide-react";
import type { Customer, CustomerFormInput } from "@/components/customers/data";
import { useCustomersStore, useReferenceData } from "@/components/customers/data";
import { ApiClientError } from "@/lib/apiClient";

const TABS = ["Business info", "Customer address", "Notes", "Tax info", "Language", "Attachments", "Currency"] as const;

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function Field({
  label,
  value,
  onChange,
  required,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  placeholder?: string;
}) {
  return (
    <label className="flex flex-col gap-1.5 text-sm text-slate-700">
      {label}
      {required && <span className="text-rose-500">*</span>}
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="h-10 rounded-md border border-gray-300 bg-white px-3 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
      />
    </label>
  );
}

function PhoneField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="flex flex-col gap-1.5 text-sm text-slate-700">
      {label}
      <div className="flex">
        <span className="flex h-10 items-center rounded-l-md border border-r-0 border-gray-300 bg-gray-50 px-2.5 text-base">
          🇧🇩
        </span>
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-10 w-full rounded-r-md border border-gray-300 bg-white px-3 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
        />
      </div>
    </label>
  );
}

export default function NewCustomerModal({
  initial,
  onCancel,
  onSaved,
}: {
  initial?: Customer;
  onCancel: () => void;
  onSaved: () => void;
}) {
  const isEdit = Boolean(initial);
  const { createCustomer, updateCustomer, uploadAttachment, removeAttachment } = useCustomersStore();
  const { data: refData, error: refDataError } = useReferenceData();

  const [tab, setTab] = useState<(typeof TABS)[number]>("Business info");
  const [displayName, setDisplayName] = useState(initial?.displayName ?? "");
  const [legalName, setLegalName] = useState(initial?.name && initial.name !== "-" ? initial.name : "");
  const [mobile, setMobile] = useState(initial?.mobile && initial.mobile !== "-" ? initial.mobile : "");
  const [email, setEmail] = useState(initial?.email && initial.email !== "-" ? initial.email : "");
  const [currencyCode, setCurrencyCode] = useState(initial?.currency ?? "BDT");
  const [projectName, setProjectName] = useState(initial?.project ?? "");
  const [company, setCompany] = useState(initial?.company ?? "");
  const [phone, setPhone] = useState(initial?.phone ?? "");
  const [website, setWebsite] = useState(initial?.website ?? "");
  const [other, setOther] = useState(initial?.other ?? "");
  const [country, setCountry] = useState(initial?.country ?? "Bangladesh");
  const [addressLine1, setAddressLine1] = useState(initial?.addressLine1 ?? "");
  const [addressLine2, setAddressLine2] = useState(initial?.addressLine2 ?? "");
  const [city, setCity] = useState(initial?.city ?? "");
  const [stateRegion, setStateRegion] = useState(initial?.state ?? "");
  const [postcode, setPostcode] = useState(initial?.postcode ?? "");
  const [priceListName, setPriceListName] = useState(initial?.priceList ?? "");
  const [notes, setNotes] = useState(initial?.notes ?? "");
  const [taxTreatment, setTaxTreatment] = useState<"Taxable" | "Tax exempt">(initial?.taxTreatment ?? "Taxable");
  const [taxRateName, setTaxRateName] = useState(initial?.taxRate ?? "");
  const [taxRegistrationNo, setTaxRegistrationNo] = useState(initial?.taxRegistrationNo ?? "");
  const [language, setLanguage] = useState(initial?.language ?? "English");
  const [attachments, setAttachments] = useState(initial?.attachments ?? []);
  const [uploading, setUploading] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleFilesSelected = async (files: FileList | null) => {
    if (!files || !initial) return; // no id to attach to until the customer exists
    setUploading(true);
    try {
      for (const file of Array.from(files)) {
        const attachment = await uploadAttachment(initial.id, file);
        setAttachments((prev) => [...prev, attachment]);
      }
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveAttachment = async (attachmentId: string) => {
    if (!initial) return;
    await removeAttachment(initial.id, attachmentId);
    setAttachments((prev) => prev.filter((a) => a.id !== attachmentId));
  };

  const handleSave = async () => {
    if (!displayName.trim()) {
      setError("Display name is required.");
      return;
    }
    setError(null);
    setSaving(true);

    const input: CustomerFormInput = {
      displayName: displayName.trim(),
      legalName: legalName.trim() || undefined,
      mobile: mobile.trim() || undefined,
      email: email.trim() || undefined,
      currencyCode,
      projectId: refData?.projects.find((p) => p.name === projectName)?.id,
      company: company.trim() || undefined,
      phone: phone.trim() || undefined,
      website: website.trim() || undefined,
      other: other.trim() || undefined,
      country: country.trim() || undefined,
      addressLine1: addressLine1.trim() || undefined,
      addressLine2: addressLine2.trim() || undefined,
      city: city.trim() || undefined,
      state: stateRegion.trim() || undefined,
      postcode: postcode.trim() || undefined,
      priceListId: refData?.priceLists.find((p) => p.name === priceListName)?.id,
      notes: notes.trim() || undefined,
      taxTreatment: taxTreatment === "Taxable" ? "TAXABLE" : "TAX_EXEMPT",
      taxRateId: taxTreatment === "Taxable" ? refData?.taxRates.find((t) => t.name === taxRateName)?.id : undefined,
      taxRegistrationNo: taxRegistrationNo.trim() || undefined,
      language,
    };

    try {
      if (isEdit && initial) {
        await updateCustomer(initial.id, input);
      } else {
        await createCustomer(input);
      }
      onSaved();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Couldn't save this customer. Is the backend running?");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4 py-8">
      <div className="max-h-full w-full max-w-3xl overflow-y-auto rounded-lg bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
          <h2 className="text-lg font-bold text-slate-900">{isEdit ? "Edit customer" : "Add customer"}</h2>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close"
            className="flex h-7 w-7 items-center justify-center rounded-full bg-rose-50 text-rose-500 hover:bg-rose-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="px-6 py-5">
          <div className="grid grid-cols-2 gap-4">
            <Field label="Display name" value={displayName} onChange={setDisplayName} required />
            <Field label="Legal / full name" value={legalName} onChange={setLegalName} />
          </div>
          <div className="mt-4 grid grid-cols-2 gap-4">
            <PhoneField label="Mobile" value={mobile} onChange={setMobile} />
            <Field label="Email" value={email} onChange={setEmail} />
          </div>
          <div className="mt-4 grid grid-cols-2 gap-4">
            <label className="flex flex-col gap-1.5 text-sm text-slate-700">
              Price list
              <select
                value={priceListName}
                onChange={(e) => setPriceListName(e.target.value)}
                className="h-10 rounded-md border border-gray-300 bg-white px-3 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
              >
                <option value="">Choose price list</option>
                {refData?.priceLists.map((p) => (
                  <option key={p.id} value={p.name}>
                    {p.name}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {refDataError && <p className="mt-3 text-sm text-rose-500">{refDataError}</p>}

          <div className="mt-5 rounded-md bg-gray-50 p-4">
            <div className="flex gap-6 overflow-x-auto border-b border-gray-200">
              {TABS.map((t) => {
                const isActive = t === tab;
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTab(t)}
                    className={`relative shrink-0 whitespace-nowrap pb-2.5 text-sm font-medium transition-colors ${
                      isActive ? "text-brand-700" : "text-slate-500 hover:text-slate-700"
                    }`}
                  >
                    {t}
                    {isActive && <span className="absolute inset-x-0 -bottom-px h-0.5 rounded-full bg-brand-700" />}
                  </button>
                );
              })}
            </div>

            {tab === "Business info" ? (
              <div className="mt-4 flex flex-col gap-4">
                <div className="grid grid-cols-3 gap-4">
                  <Field label="Company" value={company} onChange={setCompany} />
                  <PhoneField label="Phone" value={phone} onChange={setPhone} />
                  <label className="flex flex-col gap-1.5 text-sm text-slate-700">
                    Project
                    <select
                      value={projectName}
                      onChange={(e) => setProjectName(e.target.value)}
                      className="h-10 rounded-md border border-gray-300 bg-white px-3 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
                    >
                      <option value="">No project</option>
                      {refData?.projects.map((p) => (
                        <option key={p.id} value={p.name}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <Field label="Website" value={website} onChange={setWebsite} />
                  <Field label="Other" value={other} onChange={setOther} />
                </div>
              </div>
            ) : tab === "Customer address" ? (
              <div className="mt-4 flex flex-col gap-4">
                <div className="grid grid-cols-3 gap-4">
                  <Field label="Country/Region" value={country} onChange={setCountry} />
                  <Field label="Address line 1" value={addressLine1} onChange={setAddressLine1} />
                  <Field label="Address line 2" value={addressLine2} onChange={setAddressLine2} />
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <Field label="City" value={city} onChange={setCity} />
                  <Field label="State" value={stateRegion} onChange={setStateRegion} />
                  <Field label="Postcode" value={postcode} onChange={setPostcode} />
                </div>
              </div>
            ) : tab === "Notes" ? (
              <div className="mt-4">
                <label className="flex flex-col gap-1.5 text-sm text-slate-700">
                  Notes
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    rows={5}
                    placeholder="Internal notes about this customer -- not shown to them."
                    className="resize-none rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
                  />
                </label>
              </div>
            ) : tab === "Tax info" ? (
              <div className="mt-4 flex flex-col gap-4">
                <div className="flex flex-col gap-1.5 text-sm text-slate-700">
                  Tax treatment
                  <div className="inline-flex w-fit overflow-hidden rounded-md border border-gray-300">
                    {(["Taxable", "Tax exempt"] as const).map((option) => (
                      <button
                        key={option}
                        type="button"
                        onClick={() => setTaxTreatment(option)}
                        className={`px-4 py-2 text-sm font-medium transition-colors ${
                          taxTreatment === option ? "bg-brand-700 text-white" : "bg-white text-slate-700 hover:bg-gray-50"
                        }`}
                      >
                        {option}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <label className="flex flex-col gap-1.5 text-sm text-slate-700">
                    Default tax rate
                    <select
                      value={taxRateName}
                      onChange={(e) => setTaxRateName(e.target.value)}
                      disabled={taxTreatment === "Tax exempt"}
                      className={`h-10 rounded-md border border-gray-300 px-3 text-sm focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600 ${
                        taxTreatment === "Tax exempt" ? "cursor-not-allowed bg-gray-100 text-gray-400" : "bg-white text-slate-700"
                      }`}
                    >
                      <option value="">No default</option>
                      {refData?.taxRates.map((t) => (
                        <option key={t.id} value={t.name}>
                          {t.name} ({t.rate}%)
                        </option>
                      ))}
                    </select>
                  </label>
                  <Field label="Tax registration no." value={taxRegistrationNo} onChange={setTaxRegistrationNo} placeholder="eg: BIN / TIN" />
                </div>
              </div>
            ) : tab === "Language" ? (
              <div className="mt-4 max-w-xs">
                <label className="flex flex-col gap-1.5 text-sm text-slate-700">
                  Correspondence language
                  <select
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    className="h-10 rounded-md border border-gray-300 bg-white px-3 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
                  >
                    <option value="English">English</option>
                    <option value="Bangla">বাংলা (Bangla)</option>
                  </select>
                </label>
              </div>
            ) : tab === "Attachments" ? (
              <div className="mt-4 flex flex-col gap-4">
                {!initial ? (
                  <p className="rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-700">
                    Save this customer first, then reopen Edit to add attachments.
                  </p>
                ) : (
                  <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-gray-300 bg-white py-6 text-center hover:border-brand-500 hover:bg-brand-100/30">
                    <input
                      type="file"
                      multiple
                      className="sr-only"
                      disabled={uploading}
                      onChange={(e) => handleFilesSelected(e.target.files)}
                    />
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-100 text-brand-700">
                      {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Paperclip className="h-4 w-4" />}
                    </span>
                    <span className="text-sm text-slate-500">{uploading ? "Uploading..." : "Click to upload files"}</span>
                  </label>
                )}
                {attachments.length > 0 && (
                  <ul className="flex flex-col gap-2">
                    {attachments.map((a) => (
                      <li key={a.id} className="flex items-center justify-between gap-3 rounded-md border border-gray-200 bg-white px-3 py-2 text-sm">
                        <span className="truncate text-slate-700">
                          {a.name} <span className="text-gray-400">({formatBytes(a.size)})</span>
                        </span>
                        <button
                          type="button"
                          aria-label={`Remove ${a.name}`}
                          onClick={() => handleRemoveAttachment(a.id)}
                          className="shrink-0 text-rose-400 hover:text-rose-500"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ) : tab === "Currency" ? (
              <div className="mt-4 max-w-xs">
                <label className="flex flex-col gap-1.5 text-sm text-slate-700">
                  Currency
                  <select
                    value={currencyCode}
                    onChange={(e) => setCurrencyCode(e.target.value)}
                    className="h-10 rounded-md border border-gray-300 bg-white px-3 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
                  >
                    {refData?.currencies.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.code}
                      </option>
                    ))}
                  </select>
                </label>
                <p className="mt-2 text-xs text-gray-400">More currencies can be added from Settings → Currency.</p>
              </div>
            ) : null}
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
            disabled={saving}
            className="flex items-center gap-2 rounded-md bg-brand-700 px-5 py-2 text-sm font-medium text-white hover:bg-brand-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            Save
          </button>
        </div>
      </div>
    </div>
  );
}
