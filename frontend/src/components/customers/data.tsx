"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { PillTone } from "@/components/ui/Pill";
import { apiDelete, apiGet, apiPatch, apiPost, ApiClientError } from "@/lib/apiClient";

// ---------------------------------------------------------------------------
// Types. `Customer` here is the shape every consumer in this app reads --
// CustomersPage, CustomerDetailPage, NewCustomerModal, CustomerReportsPage.
// It's an adapter over the real backend's relational shape (see RawCustomer
// below): a related row like `project: { id, name }` becomes a flat
// `project?: string` here, matching what this app already expected before
// there was a real database. Writes go through CustomerFormInput instead,
// which uses the backend's real foreign-key ids.
// ---------------------------------------------------------------------------

export type CustomerAttachment = { id: string; name: string; size: number; url?: string };

export type Customer = {
  id: string;
  slug: string;
  displayName: string;
  name: string;
  customerNo: string;
  mobile: string;
  email: string;
  currency: string;
  project?: string;
  address?: string;
  active?: boolean;
  company?: string;
  phone?: string;
  website?: string;
  other?: string;
  country?: string;
  addressLine1?: string;
  addressLine2?: string;
  city?: string;
  state?: string;
  postcode?: string;
  priceList?: string;
  notes?: string;
  taxTreatment?: "Taxable" | "Tax exempt";
  taxRate?: string;
  taxRegistrationNo?: string;
  language?: string;
  attachments?: CustomerAttachment[];
};

/** What the backend actually returns for one customer (Backend/src/modules/customers/customer.service.ts). */
type RawCustomer = {
  id: string;
  slug: string;
  customerNo: string;
  displayName: string;
  legalName: string | null;
  mobile: string | null;
  email: string | null;
  active: boolean;
  currencyCode: string | null;
  currency: { code: string; rate: string } | null;
  projectId: string | null;
  project: { id: string; name: string } | null;
  company: string | null;
  phone: string | null;
  website: string | null;
  other: string | null;
  country: string | null;
  addressLine1: string | null;
  addressLine2: string | null;
  city: string | null;
  state: string | null;
  postcode: string | null;
  priceListId: string | null;
  priceList: { id: string; name: string } | null;
  notes: string | null;
  taxTreatment: "TAXABLE" | "TAX_EXEMPT";
  taxRateId: string | null;
  taxRate: { id: string; name: string; rate: string } | null;
  taxRegistrationNo: string | null;
  language: string;
  attachments: { id: string; filename: string; size: number; url: string }[];
};

function mapCustomer(raw: RawCustomer): Customer {
  return {
    id: raw.id,
    slug: raw.slug,
    customerNo: raw.customerNo,
    displayName: raw.displayName,
    name: raw.legalName ?? "-",
    mobile: raw.mobile ?? "-",
    email: raw.email ?? "-",
    currency: raw.currencyCode ?? "BDT",
    project: raw.project?.name,
    address: raw.addressLine1 ?? undefined,
    active: raw.active,
    company: raw.company ?? undefined,
    phone: raw.phone ?? undefined,
    website: raw.website ?? undefined,
    other: raw.other ?? undefined,
    country: raw.country ?? undefined,
    addressLine1: raw.addressLine1 ?? undefined,
    addressLine2: raw.addressLine2 ?? undefined,
    city: raw.city ?? undefined,
    state: raw.state ?? undefined,
    postcode: raw.postcode ?? undefined,
    priceList: raw.priceList?.name,
    notes: raw.notes ?? undefined,
    taxTreatment: raw.taxTreatment === "TAX_EXEMPT" ? "Tax exempt" : "Taxable",
    taxRate: raw.taxRate?.name,
    taxRegistrationNo: raw.taxRegistrationNo ?? undefined,
    language: raw.language,
    attachments: raw.attachments.map((a) => ({ id: a.id, name: a.filename, size: a.size, url: a.url })),
  };
}

/** What NewCustomerModal sends when creating/updating -- the backend's real
 * foreign-key ids, not the display names `Customer` above exposes for reading. */
export type CustomerFormInput = {
  displayName: string;
  legalName?: string;
  mobile?: string;
  email?: string;
  currencyCode?: string;
  projectId?: string;
  company?: string;
  phone?: string;
  website?: string;
  other?: string;
  country?: string;
  addressLine1?: string;
  addressLine2?: string;
  city?: string;
  state?: string;
  postcode?: string;
  priceListId?: string;
  notes?: string;
  taxTreatment?: "TAXABLE" | "TAX_EXEMPT";
  taxRateId?: string;
  taxRegistrationNo?: string;
  language?: string;
};

// Real, small set of price tiers a customer can be assigned. Kept only as
// a display fallback for anything still reading the old constant -- new
// code should read price lists from useReferenceData() instead, which
// reflects whatever's actually seeded in the database.
export const PRICE_LISTS = ["Standard pricing", "Wholesale pricing", "VIP pricing"];

export type CustomerTxn = {
  date: string;
  type: string;
  no: string;
  dueDate: string;
  status: string;
  statusTone: PillTone;
  balance: number;
  total: number;
};

export type CustomerAccount = {
  stats: { open: number; overdue: number; credit: number };
  rows: CustomerTxn[];
};

// Sales/invoices aren't wired to the real backend yet (see Backend/README.md
// -- Customers is the one fully-wired module so far), so a customer's
// transaction history on their detail page is still this seed data.
const EMPTY_ACCOUNT: CustomerAccount = { stats: { open: 0, overdue: 0, credit: 0 }, rows: [] };

const CUSTOMER_ACCOUNTS: Record<string, CustomerAccount> = {
  "istiyak-hossain": {
    stats: { open: 20000, overdue: 0, credit: 0 },
    rows: [
      { date: "25/04/2026", type: "Invoice", no: "9", dueDate: "09/05/2026", status: "Partial paid", statusTone: "warning", balance: 20000, total: 47500 },
      { date: "04/05/2026", type: "Payment", no: "10", dueDate: "04/05/2026", status: "Closed", statusTone: "neutral", balance: 0, total: 7500 },
      { date: "25/04/2026", type: "Payment", no: "9", dueDate: "25/04/2026", status: "Closed", statusTone: "neutral", balance: 0, total: 20000 },
    ],
  },
  "jahirul-islam": {
    stats: { open: 0, overdue: 0, credit: 0 },
    rows: [
      { date: "28/04/2026", type: "Invoice", no: "10", dueDate: "02/05/2026", status: "Paid", statusTone: "success", balance: 0, total: 15000 },
    ],
  },
  rakib: {
    stats: { open: 0, overdue: 1350, credit: 0 },
    rows: [
      { date: "20/04/2026", type: "Invoice", no: "8", dueDate: "21/04/2026", status: "Overdue partial", statusTone: "danger", balance: 1350, total: 1500 },
      { date: "20/04/2026", type: "Payment", no: "8", dueDate: "20/04/2026", status: "Closed", statusTone: "neutral", balance: 0, total: 150 },
    ],
  },
};

export function getCustomerAccount(slug: string): CustomerAccount {
  return CUSTOMER_ACCOUNTS[slug] ?? EMPTY_ACCOUNT;
}

export function money(n: number) {
  return `BDT ${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function slugify(text: string) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

/** Turns a slug like "test-buyer" into "Test Buyer" for display fallbacks. */
export function titleCaseSlug(slug: string) {
  return slug
    .split("-")
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

// ---------------------------------------------------------------------------
// Live store -- fetches/writes the real backend (Backend/src/app/api/customers).
// Unlike the old createListStore version, mutations are explicit async
// methods (createCustomer/updateCustomer/deleteCustomer) rather than a raw
// setItems, since a server is now the actual source of truth.
// ---------------------------------------------------------------------------

type CustomersContextValue = {
  items: Customer[];
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  createCustomer: (input: CustomerFormInput) => Promise<Customer>;
  updateCustomer: (id: string, input: CustomerFormInput) => Promise<Customer>;
  deleteCustomer: (id: string) => Promise<void>;
  uploadAttachment: (customerId: string, file: File) => Promise<CustomerAttachment>;
  removeAttachment: (customerId: string, attachmentId: string) => Promise<void>;
};

const CustomersContext = createContext<CustomersContextValue | null>(null);

function friendlyError(err: unknown, fallback: string): string {
  return err instanceof ApiClientError ? err.message : fallback;
}

export function CustomersProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchList = useCallback(async (): Promise<Customer[]> => {
    const res = await apiGet<{ items: RawCustomer[] }>("/api/customers?pageSize=100");
    return res.items.map(mapCustomer);
  }, []);

  // Manual re-fetch, exposed to callers (e.g. after a create/update/delete)
  // outside of any effect -- fine for this hook to set state directly.
  const refresh = useCallback(async () => {
    try {
      setItems(await fetchList());
      setError(null);
    } catch (err) {
      setError(friendlyError(err, "Couldn't load customers from the server."));
    } finally {
      setLoading(false);
    }
  }, [fetchList]);

  // The initial mount fetch is inlined here (React's documented pattern for
  // data-fetching effects) rather than calling `refresh` above -- the
  // react-hooks lint rules want state updates that live inside an effect to
  // be visibly local to it, not delegated to an externally-callable function.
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
        if (!cancelled) setError(friendlyError(err, "Couldn't load customers from the server."));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [fetchList]);

  const createCustomer = useCallback(async (input: CustomerFormInput) => {
    const res = await apiPost<{ customer: RawCustomer }>("/api/customers", input);
    const mapped = mapCustomer(res.customer);
    setItems((prev) => [mapped, ...prev]);
    return mapped;
  }, []);

  const updateCustomer = useCallback(async (id: string, input: CustomerFormInput) => {
    const res = await apiPatch<{ customer: RawCustomer }>(`/api/customers/${id}`, input);
    const mapped = mapCustomer(res.customer);
    setItems((prev) => prev.map((c) => (c.id === id ? mapped : c)));
    return mapped;
  }, []);

  const deleteCustomer = useCallback(async (id: string) => {
    await apiDelete(`/api/customers/${id}`);
    setItems((prev) => prev.filter((c) => c.id !== id));
  }, []);

  const uploadAttachment = useCallback(async (customerId: string, file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    const res = await apiPost<{ attachment: { id: string; filename: string; size: number; url: string } }>(
      `/api/customers/${customerId}/attachments`,
      formData
    );
    const attachment: CustomerAttachment = { id: res.attachment.id, name: res.attachment.filename, size: res.attachment.size, url: res.attachment.url };
    setItems((prev) =>
      prev.map((c) => (c.id === customerId ? { ...c, attachments: [...(c.attachments ?? []), attachment] } : c))
    );
    return attachment;
  }, []);

  const removeAttachment = useCallback(async (customerId: string, attachmentId: string) => {
    await apiDelete(`/api/customers/${customerId}/attachments/${attachmentId}`);
    setItems((prev) =>
      prev.map((c) => (c.id === customerId ? { ...c, attachments: (c.attachments ?? []).filter((a) => a.id !== attachmentId) } : c))
    );
  }, []);

  return (
    <CustomersContext.Provider
      value={{ items, loading, error, refresh, createCustomer, updateCustomer, deleteCustomer, uploadAttachment, removeAttachment }}
    >
      {children}
    </CustomersContext.Provider>
  );
}

export function useCustomersStore() {
  const ctx = useContext(CustomersContext);
  if (!ctx) throw new Error("useCustomersStore must be used within CustomersProvider");
  return ctx;
}

/** A single customer, fetched fresh by slug -- used by CustomerDetailPage so
 * a direct link/hard refresh works correctly even before the list above
 * has loaded, and so it always reflects the very latest attachments/edits. */
export function useCustomer(slug: string) {
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchOne = useCallback(async (): Promise<Customer> => {
    const res = await apiGet<{ customer: RawCustomer }>(`/api/customers/${slug}`);
    return mapCustomer(res.customer);
  }, [slug]);

  // Manual re-fetch, exposed to callers (e.g. after Edit-save) outside of
  // any effect -- fine for this hook to set state directly.
  const refresh = useCallback(async () => {
    try {
      setCustomer(await fetchOne());
      setError(null);
    } catch (err) {
      setCustomer(null);
      setError(friendlyError(err, "Couldn't load this customer."));
    } finally {
      setLoading(false);
    }
  }, [fetchOne]);

  // Inlined for the same reason as CustomersProvider's mount effect above.
  // Switching to a different slug does show a beat of the previous
  // customer's data before swapping, rather than a fresh spinner -- an
  // acceptable trade for a detail page reached mostly via client nav from
  // the list (which already has the right row's data on screen).
  useEffect(() => {
    let cancelled = false;
    fetchOne()
      .then((result) => {
        if (!cancelled) {
          setCustomer(result);
          setError(null);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setCustomer(null);
          setError(friendlyError(err, "Couldn't load this customer."));
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [fetchOne]);

  return { customer, loading, error, refresh };
}

// ---------------------------------------------------------------------------
// Reference data for the Customer form's pickers (project/tax rate/price
// list/currency) -- fetched from the real backend so submitted ids are
// always valid, instead of the frontend's separate mock Settings stores.
// ---------------------------------------------------------------------------

export type ReferenceData = {
  projects: { id: string; name: string }[];
  taxRates: { id: string; name: string; rate: string }[];
  priceLists: { id: string; name: string }[];
  currencies: { code: string; rate: string }[];
};

export function useReferenceData() {
  const [data, setData] = useState<ReferenceData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      apiGet<{ items: ReferenceData["projects"] }>("/api/projects"),
      apiGet<{ items: ReferenceData["taxRates"] }>("/api/tax-rates"),
      apiGet<{ items: ReferenceData["priceLists"] }>("/api/price-lists"),
      apiGet<{ items: ReferenceData["currencies"] }>("/api/currencies"),
    ])
      .then(([projects, taxRates, priceLists, currencies]) => {
        if (!cancelled) setData({ projects: projects.items, taxRates: taxRates.items, priceLists: priceLists.items, currencies: currencies.items });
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
