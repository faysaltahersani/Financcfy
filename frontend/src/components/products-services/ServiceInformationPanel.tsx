"use client";

import { useState } from "react";
import { Check, ImagePlus, X } from "lucide-react";

export type BillingType = "Hourly" | "Fixed price";

export type NewService = {
  id: string;
  name: string;
  category?: string;
  billingType: BillingType;
  costPrice: string;
  salesPrice: string;
  /** Data URL read from the uploaded file, rendered as the row's real thumbnail. */
  imageDataUrl?: string;
};

export const SERVICE_CATEGORY_LABELS: Record<string, string> = {
  training: "Training",
  consultation: "Consultation",
  installation: "Installation",
  rental: "Rental",
};

function parseMoneyInput(value?: string): string {
  if (!value) return "";
  const n = Number(value.replace(/[^0-9.]/g, ""));
  return Number.isFinite(n) ? String(n) : "";
}

let serviceCounter = 0;
function generateServiceId(): string {
  serviceCounter += 1;
  return `svc-${Date.now()}-${serviceCounter}`;
}

export default function ServiceInformationPanel({
  initial,
  onClose,
  onSave,
}: {
  initial?: NewService;
  onClose: () => void;
  onSave: (service: NewService) => void;
}) {
  const isEdit = Boolean(initial);

  const [name, setName] = useState(initial?.name ?? "");
  const [category, setCategory] = useState(initial?.category ?? "");
  const [billingType, setBillingType] = useState<BillingType>(initial?.billingType ?? "Fixed price");
  const [costPrice, setCostPrice] = useState(() => parseMoneyInput(initial?.costPrice));
  const [salesPrice, setSalesPrice] = useState(() => parseMoneyInput(initial?.salesPrice));
  const [imageDataUrl, setImageDataUrl] = useState<string | null>(initial?.imageDataUrl ?? null);
  const [imageName, setImageName] = useState<string | null>(initial?.imageDataUrl ? "Current image" : null);
  const [error, setError] = useState<string | null>(null);

  const money = (value: string) =>
    `BDT ${(Number(value) || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  const handleImageChange = (file: File | null) => {
    if (!file) {
      setImageName(null);
      setImageDataUrl(null);
      return;
    }
    setImageName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setImageDataUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = () => {
    if (!name.trim()) {
      setError("Service name is required.");
      return;
    }
    onSave({
      id: initial?.id ?? generateServiceId(),
      name: name.trim(),
      category: category || undefined,
      billingType,
      costPrice: money(costPrice),
      salesPrice: money(salesPrice),
      imageDataUrl: imageDataUrl ?? undefined,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40">
      <div className="flex h-full w-full max-w-md flex-col bg-white shadow-xl">
        <div className="flex items-center justify-between bg-brand-700 px-6 py-4">
          <h2 className="text-lg font-bold text-white">{isEdit ? "Edit service" : "Service information"}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-rose-500 hover:bg-rose-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          <div className="flex flex-col gap-4">
            <label className="flex flex-col gap-1.5 text-sm text-slate-700">
              Service name<span className="text-rose-500">*</span>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Name"
                className="h-10 rounded-md border border-gray-300 bg-white px-3 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
              />
            </label>

            <label className="flex flex-col gap-1.5 text-sm text-slate-700">
              Category
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="h-10 rounded-md border border-gray-300 bg-white px-3 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
              >
                <option value="">Category</option>
                {Object.entries(SERVICE_CATEGORY_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1.5 text-sm text-slate-700">
              Service image
              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-gray-300 bg-white py-4 text-center hover:border-brand-500 hover:bg-brand-100/30">
                <input
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={(e) => handleImageChange(e.target.files?.[0] ?? null)}
                />
                {imageDataUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element -- data URL thumbnail, next/image doesn't support data: sources
                  <img src={imageDataUrl} alt="" className="h-9 w-9 rounded-full object-cover" />
                ) : (
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-100 text-brand-700">
                    <ImagePlus className="h-4 w-4" />
                  </span>
                )}
                <span className="text-sm text-slate-500">{imageName ?? "Click to upload"}</span>
              </label>
            </label>

            <div className="flex flex-col gap-1.5 text-sm text-slate-700">
              Billing type
              <div className="inline-flex overflow-hidden rounded-md border border-gray-300">
                {(["Fixed price", "Hourly"] as const).map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setBillingType(option)}
                    className={`px-4 py-2 text-sm font-medium transition-colors ${
                      billingType === option ? "bg-brand-700 text-white" : "bg-white text-slate-700 hover:bg-gray-50"
                    }`}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <label className="flex flex-col gap-1.5 text-sm text-slate-700">
                Cost price
                <input
                  value={costPrice}
                  onChange={(e) => setCostPrice(e.target.value)}
                  inputMode="decimal"
                  placeholder="0.00"
                  className="h-10 rounded-md border border-gray-300 bg-white px-3 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
                />
              </label>
              <label className="flex flex-col gap-1.5 text-sm text-slate-700">
                {billingType === "Hourly" ? "Rate per hour" : "Sales price"}
                <input
                  value={salesPrice}
                  onChange={(e) => setSalesPrice(e.target.value)}
                  inputMode="decimal"
                  placeholder="0.00"
                  className="h-10 rounded-md border border-gray-300 bg-white px-3 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
                />
              </label>
            </div>
          </div>

          {error && <p className="mt-3 text-sm text-rose-500">{error}</p>}
        </div>

        <div className="flex items-center justify-end border-t border-gray-200 px-6 py-4">
          <button
            type="button"
            onClick={handleSave}
            className="flex items-center gap-1.5 rounded-md bg-brand-700 px-4 py-2 text-sm font-medium text-white hover:bg-brand-800"
          >
            <Check className="h-4 w-4" />
            Save
          </button>
        </div>
      </div>
    </div>
  );
}
