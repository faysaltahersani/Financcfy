"use client";

import { useId, useState } from "react";
import { Barcode, Check, ImagePlus, X } from "lucide-react";

export type ProductType = "Trackable" | "Non-trackable";

export type NewProduct = {
  id: string;
  name: string;
  type: ProductType;
  category?: string;
  stock: string;
  returnable: "Yes" | "No";
  costPrice: string;
  salesPrice: string;
  /** Preserved when editing seed products that were flagged this way; never set from this form. */
  excludingTax?: boolean;
  /** Data URL read from the uploaded file, rendered as the row's real thumbnail. */
  imageDataUrl?: string;
};

function parseMoneyInput(value?: string): string {
  if (!value) return "";
  const n = Number(value.replace(/[^0-9.]/g, ""));
  return Number.isFinite(n) ? String(n) : "";
}

function splitStock(stock?: string): [string, string] {
  if (!stock) return ["", ""];
  const [qty, ...rest] = stock.trim().split(" ");
  return [qty ?? "", rest.join(" ")];
}

let productCounter = 0;
function generateProductId(): string {
  productCounter += 1;
  return `prod-${Date.now()}-${productCounter}`;
}

function generateBarcodeNumber(): string {
  return Array.from({ length: 12 }, () => Math.floor(Math.random() * 10)).join("");
}

export default function ProductInformationPanel({
  initial,
  onClose,
  onSave,
}: {
  initial?: NewProduct;
  onClose: () => void;
  onSave: (product: NewProduct) => void;
}) {
  const isEdit = Boolean(initial);
  const nameId = useId();
  const stockId = useId();
  const unitId = useId();
  const costId = useId();
  const salesId = useId();

  const [initialStock, initialUnit] = splitStock(initial?.stock);

  const [name, setName] = useState(initial?.name ?? "");
  const [type, setType] = useState<ProductType>(initial?.type ?? "Trackable");
  const [category, setCategory] = useState(initial?.category ?? "");
  const [returnable, setReturnable] = useState<"Yes" | "No">(initial?.returnable ?? "No");
  const [stock, setStock] = useState(initialStock);
  const [unit, setUnit] = useState(initialUnit);
  const [costPrice, setCostPrice] = useState(() => parseMoneyInput(initial?.costPrice));
  const [salesPrice, setSalesPrice] = useState(() => parseMoneyInput(initial?.salesPrice));
  const [imageDataUrl, setImageDataUrl] = useState<string | null>(initial?.imageDataUrl ?? null);
  const [imageName, setImageName] = useState<string | null>(initial?.imageDataUrl ? "Current image" : null);
  const [error, setError] = useState<string | null>(null);
  const [barcodeValue, setBarcodeValue] = useState<string | null>(null);
  const [showBarcodePopover, setShowBarcodePopover] = useState(false);

  const money = (value: string) => `BDT ${(Number(value) || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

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

  const handleBarcodeClick = () => {
    if (!barcodeValue) {
      setBarcodeValue(generateBarcodeNumber());
    }
    setShowBarcodePopover((v) => !v);
  };

  const handleSave = () => {
    if (!name.trim()) {
      setError("Product name is required.");
      return;
    }
    onSave({
      id: initial?.id ?? generateProductId(),
      name: name.trim(),
      type,
      category: category || undefined,
      stock: type === "Trackable" ? `${stock || 0} ${unit || "unit"}` : "—",
      returnable,
      costPrice: money(costPrice),
      salesPrice: money(salesPrice),
      excludingTax: initial?.excludingTax,
      imageDataUrl: imageDataUrl ?? undefined,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40">
      <div className="flex h-full w-full max-w-md flex-col bg-white shadow-xl">
        <div className="flex items-center justify-between bg-brand-700 px-6 py-4">
          <h2 className="text-lg font-bold text-white">{isEdit ? "Edit product" : "Product information"}</h2>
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
              Product name<span className="text-rose-500">*</span>
              <input
                id={nameId}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Name"
                className="h-10 rounded-md border border-gray-300 bg-white px-3 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
              />
            </label>

            <div className="flex flex-col gap-1.5 text-sm text-slate-700">
              Type
              <div className="inline-flex overflow-hidden rounded-md border border-gray-300">
                {(["Trackable", "Non-trackable"] as const).map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setType(option)}
                    className={`px-4 py-2 text-sm font-medium transition-colors ${
                      type === option ? "bg-brand-700 text-white" : "bg-white text-slate-700 hover:bg-gray-50"
                    }`}
                  >
                    {option}
                  </button>
                ))}
              </div>
              {type === "Non-trackable" && (
                <p className="text-xs text-gray-400">Non-trackable items don&apos;t keep a stock count.</p>
              )}
            </div>

            <label className="flex flex-col gap-1.5 text-sm text-slate-700">
              Category
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="h-10 rounded-md border border-gray-300 bg-white px-3 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
              >
                <option value="">Category</option>
                <option value="health">Health</option>
                <option value="accessories">Accessories</option>
              </select>
            </label>

            <label className="flex flex-col gap-1.5 text-sm text-slate-700">
              Product image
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

            {type === "Trackable" && (
              <div className="grid grid-cols-2 gap-4">
                <label className="flex flex-col gap-1.5 text-sm text-slate-700">
                  Stock on hand
                  <input
                    id={stockId}
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                    inputMode="numeric"
                    placeholder="0"
                    className="h-10 rounded-md border border-gray-300 bg-white px-3 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
                  />
                </label>
                <label className="flex flex-col gap-1.5 text-sm text-slate-700">
                  Unit
                  <input
                    id={unitId}
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    placeholder="eg: bottle, kg"
                    className="h-10 rounded-md border border-gray-300 bg-white px-3 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
                  />
                </label>
              </div>
            )}

            <div className="flex flex-col gap-1.5 text-sm text-slate-700">
              Returnable
              <div className="inline-flex overflow-hidden rounded-md border border-gray-300">
                {(["Yes", "No"] as const).map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setReturnable(option)}
                    className={`px-4 py-2 text-sm font-medium transition-colors ${
                      returnable === option ? "bg-brand-700 text-white" : "bg-white text-slate-700 hover:bg-gray-50"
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
                  id={costId}
                  value={costPrice}
                  onChange={(e) => setCostPrice(e.target.value)}
                  inputMode="decimal"
                  placeholder="0.00"
                  className="h-10 rounded-md border border-gray-300 bg-white px-3 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
                />
              </label>
              <label className="flex flex-col gap-1.5 text-sm text-slate-700">
                Sales price
                <input
                  id={salesId}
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

        <div className="flex items-center justify-between border-t border-gray-200 px-6 py-4">
          <div className="relative">
            <button
              type="button"
              onClick={handleBarcodeClick}
              className="flex items-center gap-1.5 rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-gray-50"
            >
              <Barcode className="h-4 w-4" />
              Barcodes
            </button>
            {showBarcodePopover && barcodeValue && (
              <div className="absolute bottom-full left-0 z-10 mb-2 w-56 rounded-md border border-gray-200 bg-white p-3 shadow-lg">
                <p className="text-xs text-gray-400">Generated barcode</p>
                <p className="font-mono text-base tracking-widest text-slate-900">{barcodeValue}</p>
                <p className="mt-1 text-xs text-gray-400">Client-side placeholder, not a scanned barcode.</p>
              </div>
            )}
          </div>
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
