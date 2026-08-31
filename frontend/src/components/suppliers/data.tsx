"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { PillTone } from "@/components/ui/Pill";
import { apiDelete, apiGet, apiPatch, apiPost, ApiClientError } from "@/lib/apiClient";

// ---------------------------------------------------------------------------
// Types. `Supplier` here is the shape every consumer reads (SuppliersPage,
// SupplierDetailPage, AddSupplierModal, SupplierReportsPage) -- an adapter
// over the real backend's relational shape (RawSupplier below), the same
// pattern used for Customers (see src/components/customers/data.tsx).
// ---------------------------------------------------------------------------

export type SupplierAttachment = { id: string; name: string; size: number; url?: string };

export type Supplier = {
  id: string;
  slug: string;
  displayName: string;
  fullName?: string;
  name: string;
  mobile: string;
  email: string;
  currency: string;
  projects: string;
  active: boolean;
  company?: string;
  phone?: string;
  businessId?: string;
  website?: string;
  other?: string;
  country?: string;
  addressLine1?: string;
  addressLine2?: string;
  city?: string;
  state?: string;
  postcode?: string;
  notes?: string;
  taxTreatment?: "Taxable" | "Tax exempt";
  taxRate?: string;
  taxRegistrationNo?: string;
  language?: string;
  attachments?: SupplierAttachment[];
};

/** What the backend actually returns (Backend/src/modules/suppliers/supplier.service.ts). */
type RawSupplier = {
  id: string;
  slug: string;
  displayName: string;
  fullName: string | null;
  mobile: string | null;
  email: string | null;
  active: boolean;
  currencyCode: string | null;
  currency: { code: string; rate: string } | null;
  projectId: string | null;
  project: { id: string; name: string } | null;
  company: string | null;
  phone: string | null;
  businessId: string | null;
  website: string | null;
  other: string | null;
  country: string | null;
  addressLine1: string | null;
  addressLine2: string | null;
  city: string | null;
  state: string | null;
  postcode: string | null;
  notes: string | null;
  taxTreatment: "TAXABLE" | "TAX_EXEMPT";
  taxRateId: string | null;
  taxRate: { id: string; name: string; rate: string } | null;
  taxRegistrationNo: string | null;
  language: string;
  attachments: { id: string; filename: string; size: number; url: string }[];
};

function mapSupplier(raw: RawSupplier): Supplier {
  return {
    id: raw.id,
    slug: raw.slug,
    displayName: raw.displayName,
    fullName: raw.fullName ?? undefined,
    // The backend has no equivalent of the frontend mock's free-text
    // "legal name" field for suppliers (only Customer has one, as
    // legalName) -- left blank rather than faking a value with no source.
    name: "",
    mobile: raw.mobile ?? "",
    email: raw.email ?? "",
    currency: raw.currencyCode ?? "BDT",
    projects: raw.project?.name ?? "",
    active: raw.active,
    company: raw.company ?? undefined,
    phone: raw.phone ?? undefined,
    businessId: raw.businessId ?? undefined,
    website: raw.website ?? undefined,
    other: raw.other ?? undefined,
    country: raw.country ?? undefined,
    addressLine1: raw.addressLine1 ?? undefined,
    addressLine2: raw.addressLine2 ?? undefined,
    city: raw.city ?? undefined,
    state: raw.state ?? undefined,
    postcode: raw.postcode ?? undefined,
    notes: raw.notes ?? undefined,
    taxTreatment: raw.taxTreatment === "TAX_EXEMPT" ? "Tax exempt" : "Taxable",
    taxRate: raw.taxRate?.name,
    taxRegistrationNo: raw.taxRegistrationNo ?? undefined,
    language: raw.language,
    attachments: raw.attachments.map((a) => ({ id: a.id, name: a.filename, size: a.size, url: a.url })),
  };
}

/** What AddSupplierModal sends when creating/updating -- the backend's real
 * foreign-key ids, not the display names `Supplier` above exposes for reading. */
export type SupplierFormInput = {
  displayName: string;
  fullName?: string;
  mobile?: string;
  email?: string;
  active?: boolean;
  currencyCode?: string;
  projectId?: string;
  company?: string;
  phone?: string;
  businessId?: string;
  website?: string;
  other?: string;
  country?: string;
  addressLine1?: string;
  addressLine2?: string;
  city?: string;
  state?: string;
  postcode?: string;
  notes?: string;
  taxTreatment?: "TAXABLE" | "TAX_EXEMPT";
  taxRateId?: string;
  taxRegistrationNo?: string;
  language?: string;
};

export type SupplierTxn = {
  date: string;
  type: string;
  no: string;
  dueDate: string;
  status: string;
  statusTone: PillTone;
  statusExtra?: string;
  balance: string;
  amount: string;
};

// Purchases/bills aren't wired to the real backend yet (Suppliers is the
// backend's second fully-wired module, alongside Customers -- see
// Backend/README.md), so a supplier's transaction history tab is still
// this seed data.
const SUPPLIER_TRANSACTIONS: Record<string, SupplierTxn[]> = {
  "bd-gym-supplement-house": [
    { date: "24/02/2026", type: "Bill payment", no: "3", dueDate: "24/02/2026", status: "Closed", statusTone: "neutral", balance: "BDT 0.00", amount: "-BDT 600.00" },
    { date: "24/02/2026", type: "Bill", no: "3", dueDate: "14/03/2026", status: "Paid", statusTone: "success", balance: "BDT 0.00", amount: "BDT 600.00" },
    { date: "24/02/2026", type: "Purchase order", no: "3", dueDate: "-", status: "Closed", statusTone: "neutral", statusExtra: "+2", balance: "BDT 0.00", amount: "BDT 600.00" },
    { date: "24/02/2026", type: "Purchase receive", no: "3", dueDate: "-", status: "Received", statusTone: "success", balance: "", amount: "" },
    { date: "20/01/2026", type: "Purchase order", no: "2", dueDate: "-", status: "Closed", statusTone: "neutral", statusExtra: "+2", balance: "BDT 0.00", amount: "BDT 1,800.00" },
    { date: "20/01/2026", type: "Bill payment", no: "2", dueDate: "20/01/2026", status: "Closed", statusTone: "neutral", balance: "BDT 0.00", amount: "-BDT 1,800.00" },
    { date: "20/01/2026", type: "Bill", no: "2", dueDate: "21/01/2026", status: "Paid", statusTone: "success", balance: "BDT 0.00", amount: "BDT 1,800.00" },
  ],
  "sports-head": [
    { date: "12/05/2026", type: "Bill", no: "1", dueDate: "26/05/2026", status: "Overdue", statusTone: "danger", balance: "BDT 850.00", amount: "BDT 850.00" },
  ],
};

export function getSupplierTransactions(slug: string): SupplierTxn[] {
  return SUPPLIER_TRANSACTIONS[slug] ?? [];
}

export function titleCaseSlug(slug: string) {
  return slug
    .split("-")
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

// ---------------------------------------------------------------------------
// Live store -- fetches/writes the real backend (Backend/src/app/api/suppliers).
// Mirrors src/components/customers/data.tsx's CustomersProvider exactly.
// ---------------------------------------------------------------------------

type SuppliersContextValue = {
  items: Supplier[];
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  createSupplier: (input: SupplierFormInput) => Promise<Supplier>;
  updateSupplier: (id: string, input: SupplierFormInput) => Promise<Supplier>;
  deleteSupplier: (id: string) => Promise<void>;
  uploadAttachment: (supplierId: string, file: File) => Promise<SupplierAttachment>;
  removeAttachment: (supplierId: string, attachmentId: string) => Promise<void>;
};

const SuppliersContext = createContext<SuppliersContextValue | null>(null);

function friendlyError(err: unknown, fallback: string): string {
  return err instanceof ApiClientError ? err.message : fallback;
}

export function SuppliersProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchList = useCallback(async (): Promise<Supplier[]> => {
    const res = await apiGet<{ items: RawSupplier[] }>("/api/suppliers?pageSize=100");
    return res.items.map(mapSupplier);
  }, []);

  const refresh = useCallback(async () => {
    try {
      setItems(await fetchList());
      setError(null);
    } catch (err) {
      setError(friendlyError(err, "Couldn't load suppliers from the server."));
    } finally {
      setLoading(false);
    }
  }, [fetchList]);

  // Inlined (not calling `refresh` above) per React's documented
  // data-fetching-effect pattern -- see the identical comment in
  // customers/data.tsx's CustomersProvider for why.
  useEffect(() => {
    let cancelled = false;
    fetchList()
      .then((list) => {
        if (!cancelled) {
          setItems(list);
          setError(null);
        }
      })
      .catch((err) => {
        if (!cancelled) setError(friendlyError(err, "Couldn't load suppliers from the server."));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [fetchList]);

  const createSupplier = useCallback(async (input: SupplierFormInput) => {
    const res = await apiPost<{ supplier: RawSupplier }>("/api/suppliers", input);
    const mapped = mapSupplier(res.supplier);
    setItems((prev) => [mapped, ...prev]);
    return mapped;
  }, []);

  const updateSupplier = useCallback(async (id: string, input: SupplierFormInput) => {
    const res = await apiPatch<{ supplier: RawSupplier }>(`/api/suppliers/${id}`, input);
    const mapped = mapSupplier(res.supplier);
    setItems((prev) => prev.map((s) => (s.id === id ? mapped : s)));
    return mapped;
  }, []);

  const deleteSupplier = useCallback(async (id: string) => {
    await apiDelete(`/api/suppliers/${id}`);
    setItems((prev) => prev.filter((s) => s.id !== id));
  }, []);

  const uploadAttachment = useCallback(async (supplierId: string, file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    const res = await apiPost<{ attachment: { id: string; filename: string; size: number; url: string } }>(
      `/api/suppliers/${supplierId}/attachments`,
      formData
    );
    const attachment: SupplierAttachment = { id: res.attachment.id, name: res.attachment.filename, size: res.attachment.size, url: res.attachment.url };
    setItems((prev) =>
      prev.map((s) => (s.id === supplierId ? { ...s, attachments: [...(s.attachments ?? []), attachment] } : s))
    );
    return attachment;
  }, []);

  const removeAttachment = useCallback(async (supplierId: string, attachmentId: string) => {
    await apiDelete(`/api/suppliers/${supplierId}/attachments/${attachmentId}`);
    setItems((prev) =>
      prev.map((s) => (s.id === supplierId ? { ...s, attachments: (s.attachments ?? []).filter((a) => a.id !== attachmentId) } : s))
    );
  }, []);

  return (
    <SuppliersContext.Provider
      value={{ items, loading, error, refresh, createSupplier, updateSupplier, deleteSupplier, uploadAttachment, removeAttachment }}
    >
      {children}
    </SuppliersContext.Provider>
  );
}

export function useSuppliersStore() {
  const ctx = useContext(SuppliersContext);
  if (!ctx) throw new Error("useSuppliersStore must be used within SuppliersProvider");
  return ctx;
}

/** A single supplier, fetched fresh by slug -- same rationale as
 * customers/data.tsx's useCustomer(). */
export function useSupplier(slug: string) {
  const [supplier, setSupplier] = useState<Supplier | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchOne = useCallback(async (): Promise<Supplier> => {
    const res = await apiGet<{ supplier: RawSupplier }>(`/api/suppliers/${slug}`);
    return mapSupplier(res.supplier);
  }, [slug]);

  const refresh = useCallback(async () => {
    try {
      setSupplier(await fetchOne());
      setError(null);
    } catch (err) {
      setSupplier(null);
      setError(friendlyError(err, "Couldn't load this supplier."));
    } finally {
      setLoading(false);
    }
  }, [fetchOne]);

  useEffect(() => {
    let cancelled = false;
    fetchOne()
      .then((result) => {
        if (!cancelled) {
          setSupplier(result);
          setError(null);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setSupplier(null);
          setError(friendlyError(err, "Couldn't load this supplier."));
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [fetchOne]);

  return { supplier, loading, error, refresh };
}

// ---------------------------------------------------------------------------
// Reference data for the Supplier form's pickers -- same shared backend
// endpoints the Customer form uses (see customers/data.tsx's useReferenceData).
// ---------------------------------------------------------------------------

export type SupplierReferenceData = {
  projects: { id: string; name: string }[];
  taxRates: { id: string; name: string; rate: string }[];
  currencies: { code: string; rate: string }[];
};

export function useSupplierReferenceData() {
  const [data, setData] = useState<SupplierReferenceData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      apiGet<{ items: SupplierReferenceData["projects"] }>("/api/projects"),
      apiGet<{ items: SupplierReferenceData["taxRates"] }>("/api/tax-rates"),
      apiGet<{ items: SupplierReferenceData["currencies"] }>("/api/currencies"),
    ])
      .then(([projects, taxRates, currencies]) => {
        if (!cancelled) setData({ projects: projects.items, taxRates: taxRates.items, currencies: currencies.items });
      })
      .catch((err) => {
        if (!cancelled) setError(friendlyError(err, "Couldn't load form options."));
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return { data, error };
}
