"use client";

import { useMemo, useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  Eye,
  Image as ImageIcon,
  Pencil,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import ProductInformationPanel, { type NewProduct } from "@/components/products-services/ProductInformationPanel";
import ServiceInformationPanel, {
  SERVICE_CATEGORY_LABELS,
  type NewService,
} from "@/components/products-services/ServiceInformationPanel";
import RowActionsMenu from "@/components/ui/RowActionsMenu";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { usePagination } from "@/lib/usePagination";

const PAGE_TABS = [
  { key: "products", label: "Products" },
  { key: "services", label: "Services" },
] as const;

type PageTabKey = (typeof PAGE_TABS)[number]["key"];

type Product = NewProduct;

const CATEGORY_LABELS: Record<string, string> = {
  health: "Health",
  accessories: "Accessories",
};

const PRODUCTS: Product[] = [
  { id: "1", name: "CLA Capsules Fat Burner", type: "Trackable", category: "health", stock: "31 bottle", returnable: "No", costPrice: "BDT 750.00", salesPrice: "BDT 950.00" },
  { id: "2", name: "Creatine Supplement", type: "Trackable", category: "health", stock: "1000 piece", returnable: "Yes", costPrice: "BDT 1,800.00", salesPrice: "BDT 2,500.00" },
  { id: "3", name: "Creatine Monohydrate Performance", type: "Trackable", category: "health", stock: "29 kg", returnable: "No", costPrice: "BDT 750.00", salesPrice: "BDT 900.00" },
  { id: "4", name: "Electrolyte Powder Hydration", type: "Trackable", category: "health", stock: "25 kg", returnable: "No", costPrice: "BDT 750.00", salesPrice: "BDT 900.00" },
  { id: "5", name: "Mobilion Tape accesories", type: "Non-trackable", category: "accessories", stock: "—", returnable: "No", costPrice: "BDT 0.00", salesPrice: "BDT 0.00" },
  { id: "6", name: "Multivitamins Health", type: "Trackable", category: "health", stock: "100 bottle", returnable: "No", costPrice: "BDT 500.00", salesPrice: "BDT 600.00" },
  { id: "7", name: "Omega-3 Capsules Health", type: "Trackable", category: "health", stock: "75 bottle", returnable: "No", costPrice: "BDT 650.00", salesPrice: "BDT 800.00" },
  { id: "8", name: "Steel coil", type: "Non-trackable", stock: "—", returnable: "No", costPrice: "BDT 500.00", excludingTax: true, salesPrice: "BDT 0.00" },
  { id: "9", name: "Vitamin D3 Tablets", type: "Trackable", category: "health", stock: "80 bottle", returnable: "No", costPrice: "BDT 400.00", salesPrice: "BDT 500.00" },
  { id: "10", name: "Zinc & Magnesium Recovery", type: "Trackable", category: "health", stock: "59 bottle", returnable: "No", costPrice: "BDT 550.00", salesPrice: "BDT 700.00" },
];

type Service = NewService;

const SERVICES: Service[] = [
  { id: "s1", name: "Personal training session", category: "training", billingType: "Hourly", costPrice: "BDT 300.00", salesPrice: "BDT 800.00" },
  { id: "s2", name: "Nutrition consultation", category: "consultation", billingType: "Fixed price", costPrice: "BDT 200.00", salesPrice: "BDT 1,200.00" },
  { id: "s3", name: "Gym equipment installation", category: "installation", billingType: "Fixed price", costPrice: "BDT 1,000.00", salesPrice: "BDT 2,500.00" },
  { id: "s4", name: "Facility rental", category: "rental", billingType: "Hourly", costPrice: "BDT 0.00", salesPrice: "BDT 1,500.00" },
];

function ProductsTable({
  products,
  search,
  onOpen,
  onDelete,
}: {
  products: Product[];
  search: string;
  onOpen: (product: Product) => void;
  onDelete: (product: Product) => void;
}) {
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");

  const categoryOptions = useMemo(
    () => Array.from(new Set(products.map((p) => p.category).filter((c): c is string => Boolean(c)))),
    [products],
  );
  const typeOptions = useMemo(() => Array.from(new Set(products.map((p) => p.type))), [products]);

  const visible = products
    .filter((p) => p.name.toLowerCase().includes(search.toLowerCase()))
    .filter((p) => categoryFilter === "all" || p.category === categoryFilter)
    .filter((p) => typeFilter === "all" || p.type === typeFilter)
    .sort((a, b) => (sortDir === "asc" ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name)));

  const { paged, page, canPrev, canNext, prev, next, rangeLabel } = usePagination(visible, 5);

  return (
    <div className="flex flex-1 flex-col gap-4 bg-gray-50 px-8 py-6">
      {/* filters */}
      <div className="flex flex-wrap items-end gap-6">
        <label className="flex flex-col gap-1.5">
          <span className="text-sm text-slate-700">Category</span>
          <div className="relative">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="h-10 w-56 appearance-none rounded-md border border-gray-300 bg-white pl-3 pr-9 text-sm text-slate-700 focus:outline-none focus:ring-1 focus:ring-brand-600"
            >
              <option value="all">All categories</option>
              {categoryOptions.map((c) => (
                <option key={c} value={c}>
                  {CATEGORY_LABELS[c] ?? c}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          </div>
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-sm text-slate-700">Type</span>
          <div className="relative">
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="h-10 w-56 appearance-none rounded-md border border-gray-300 bg-white pl-3 pr-9 text-sm text-slate-700 focus:outline-none focus:ring-1 focus:ring-brand-600"
            >
              <option value="all">All types</option>
              {typeOptions.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          </div>
        </label>
      </div>

      {/* table */}
      <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="bg-table-head">
              <th className="px-4 py-3 text-xs font-semibold tracking-wide text-slate-700 uppercase">
                <button
                  type="button"
                  onClick={() => setSortDir((d) => (d === "asc" ? "desc" : "asc"))}
                  className="inline-flex items-center gap-1 hover:text-slate-900"
                >
                  Name
                  {sortDir === "asc" ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                </button>
              </th>
              <th className="px-4 py-3 text-xs font-semibold tracking-wide text-slate-700 uppercase">Type</th>
              <th className="px-4 py-3 text-xs font-semibold tracking-wide text-slate-700 uppercase">
                Stock on hand
              </th>
              <th className="px-4 py-3 text-xs font-semibold tracking-wide text-slate-700 uppercase">
                Returnable
              </th>
              <th className="px-4 py-3 text-xs font-semibold tracking-wide text-slate-700 uppercase">
                Cost price
              </th>
              <th className="px-4 py-3 text-xs font-semibold tracking-wide text-slate-700 uppercase">
                Sales price
              </th>
              <th className="px-4 py-3 text-right text-xs font-semibold tracking-wide text-slate-700 uppercase">
                Action
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {paged.map((product) => (
              <tr key={product.id} onClick={() => onOpen(product)} className="cursor-pointer hover:bg-gray-50">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded bg-gray-100 text-gray-400">
                      {product.imageDataUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element -- data URL thumbnail, next/image doesn't support data: sources
                        <img src={product.imageDataUrl} alt="" className="h-full w-full object-cover" />
                      ) : (
                        <ImageIcon className="h-4 w-4" />
                      )}
                    </span>
                    <span className="block w-36 text-sm font-medium text-brand-700">{product.name}</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-sm text-brand-700">{product.type}</td>
                <td className="px-4 py-3 text-sm text-slate-700">{product.stock}</td>
                <td className="px-4 py-3 text-sm text-slate-700">{product.returnable}</td>
                <td className="px-4 py-3 text-sm text-slate-700">
                  {product.costPrice}
                  {product.excludingTax && (
                    <div className="text-xs text-gray-400">Excluding tax</div>
                  )}
                </td>
                <td className="px-4 py-3 text-sm text-slate-700">{product.salesPrice}</td>
                <td className="px-4 py-3 text-right" onClick={(e) => e.stopPropagation()}>
                  <RowActionsMenu
                    actions={[
                      { label: "View", icon: Eye, onClick: () => onOpen(product) },
                      { label: "Edit", icon: Pencil, onClick: () => onOpen(product) },
                      { label: "Delete", icon: Trash2, tone: "danger", onClick: () => onDelete(product) },
                    ]}
                  />
                </td>
              </tr>
            ))}
            {paged.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-sm text-gray-400">
                  No products match the current filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* pagination */}
      <div className="flex items-center justify-between text-sm text-slate-600">
        <span>{rangeLabel}</span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={!canPrev}
            onClick={prev}
            className={`rounded-md px-3 py-1.5 ${canPrev ? "text-slate-700 hover:bg-gray-100" : "text-gray-300"}`}
          >
            Prev
          </button>
          <span className="rounded-md bg-brand-100 px-3 py-1.5 font-semibold text-brand-800">{page}</span>
          <button
            type="button"
            disabled={!canNext}
            onClick={next}
            className={`rounded-md px-3 py-1.5 ${canNext ? "text-slate-700 hover:bg-gray-100" : "text-gray-300"}`}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}

function ServicesTable({
  services,
  search,
  onOpen,
  onDelete,
}: {
  services: Service[];
  search: string;
  onOpen: (service: Service) => void;
  onDelete: (service: Service) => void;
}) {
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [billingFilter, setBillingFilter] = useState("all");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");

  const categoryOptions = useMemo(
    () => Array.from(new Set(services.map((s) => s.category).filter((c): c is string => Boolean(c)))),
    [services],
  );
  const billingOptions = useMemo(() => Array.from(new Set(services.map((s) => s.billingType))), [services]);

  const visible = services
    .filter((s) => s.name.toLowerCase().includes(search.toLowerCase()))
    .filter((s) => categoryFilter === "all" || s.category === categoryFilter)
    .filter((s) => billingFilter === "all" || s.billingType === billingFilter)
    .sort((a, b) => (sortDir === "asc" ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name)));

  const { paged, page, canPrev, canNext, prev, next, rangeLabel } = usePagination(visible, 5);

  return (
    <div className="flex flex-1 flex-col gap-4 bg-gray-50 px-8 py-6">
      {/* filters */}
      <div className="flex flex-wrap items-end gap-6">
        <label className="flex flex-col gap-1.5">
          <span className="text-sm text-slate-700">Category</span>
          <div className="relative">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="h-10 w-56 appearance-none rounded-md border border-gray-300 bg-white pl-3 pr-9 text-sm text-slate-700 focus:outline-none focus:ring-1 focus:ring-brand-600"
            >
              <option value="all">All categories</option>
              {categoryOptions.map((c) => (
                <option key={c} value={c}>
                  {SERVICE_CATEGORY_LABELS[c] ?? c}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          </div>
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-sm text-slate-700">Billing type</span>
          <div className="relative">
            <select
              value={billingFilter}
              onChange={(e) => setBillingFilter(e.target.value)}
              className="h-10 w-56 appearance-none rounded-md border border-gray-300 bg-white pl-3 pr-9 text-sm text-slate-700 focus:outline-none focus:ring-1 focus:ring-brand-600"
            >
              <option value="all">All billing types</option>
              {billingOptions.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          </div>
        </label>
      </div>

      {/* table */}
      <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="bg-table-head">
              <th className="px-4 py-3 text-xs font-semibold tracking-wide text-slate-700 uppercase">
                <button
                  type="button"
                  onClick={() => setSortDir((d) => (d === "asc" ? "desc" : "asc"))}
                  className="inline-flex items-center gap-1 hover:text-slate-900"
                >
                  Name
                  {sortDir === "asc" ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                </button>
              </th>
              <th className="px-4 py-3 text-xs font-semibold tracking-wide text-slate-700 uppercase">Billing type</th>
              <th className="px-4 py-3 text-xs font-semibold tracking-wide text-slate-700 uppercase">Cost price</th>
              <th className="px-4 py-3 text-xs font-semibold tracking-wide text-slate-700 uppercase">
                {billingFilter === "Hourly" ? "Rate per hour" : "Sales price"}
              </th>
              <th className="px-4 py-3 text-right text-xs font-semibold tracking-wide text-slate-700 uppercase">
                Action
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {paged.map((service) => (
              <tr key={service.id} onClick={() => onOpen(service)} className="cursor-pointer hover:bg-gray-50">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded bg-gray-100 text-gray-400">
                      {service.imageDataUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element -- data URL thumbnail, next/image doesn't support data: sources
                        <img src={service.imageDataUrl} alt="" className="h-full w-full object-cover" />
                      ) : (
                        <ImageIcon className="h-4 w-4" />
                      )}
                    </span>
                    <span className="block w-40 text-sm font-medium text-brand-700">{service.name}</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-sm text-slate-700">{service.billingType}</td>
                <td className="px-4 py-3 text-sm text-slate-700">{service.costPrice}</td>
                <td className="px-4 py-3 text-sm text-slate-700">
                  {service.salesPrice}
                  {service.billingType === "Hourly" && <span className="text-gray-400">/hr</span>}
                </td>
                <td className="px-4 py-3 text-right" onClick={(e) => e.stopPropagation()}>
                  <RowActionsMenu
                    actions={[
                      { label: "View", icon: Eye, onClick: () => onOpen(service) },
                      { label: "Edit", icon: Pencil, onClick: () => onOpen(service) },
                      { label: "Delete", icon: Trash2, tone: "danger", onClick: () => onDelete(service) },
                    ]}
                  />
                </td>
              </tr>
            ))}
            {paged.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-sm text-gray-400">
                  No services match the current filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* pagination */}
      <div className="flex items-center justify-between text-sm text-slate-600">
        <span>{rangeLabel}</span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={!canPrev}
            onClick={prev}
            className={`rounded-md px-3 py-1.5 ${canPrev ? "text-slate-700 hover:bg-gray-100" : "text-gray-300"}`}
          >
            Prev
          </button>
          <span className="rounded-md bg-brand-100 px-3 py-1.5 font-semibold text-brand-800">{page}</span>
          <button
            type="button"
            disabled={!canNext}
            onClick={next}
            className={`rounded-md px-3 py-1.5 ${canNext ? "text-slate-700 hover:bg-gray-100" : "text-gray-300"}`}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}

export default function ProductsServicesPage() {
  const [tab, setTab] = useState<PageTabKey>("products");
  const [search, setSearch] = useState("");
  const [products, setProducts] = useState<Product[]>(PRODUCTS);
  const [showPanel, setShowPanel] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [deletingProduct, setDeletingProduct] = useState<Product | null>(null);

  const [services, setServices] = useState<Service[]>(SERVICES);
  const [showServicePanel, setShowServicePanel] = useState(false);
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [deletingService, setDeletingService] = useState<Service | null>(null);

  const handleSaveProduct = (product: Product) => {
    setProducts((prev) => {
      const exists = prev.some((p) => p.id === product.id);
      return exists ? prev.map((p) => (p.id === product.id ? product : p)) : [...prev, product];
    });
    setShowPanel(false);
    setEditingProduct(null);
  };

  const handleDeleteProduct = () => {
    if (!deletingProduct) return;
    setProducts((prev) => prev.filter((p) => p.id !== deletingProduct.id));
    setDeletingProduct(null);
  };

  const handleSaveService = (service: Service) => {
    setServices((prev) => {
      const exists = prev.some((s) => s.id === service.id);
      return exists ? prev.map((s) => (s.id === service.id ? service : s)) : [...prev, service];
    });
    setShowServicePanel(false);
    setEditingService(null);
  };

  const handleDeleteService = () => {
    if (!deletingService) return;
    setServices((prev) => prev.filter((s) => s.id !== deletingService.id));
    setDeletingService(null);
  };

  const isServices = tab === "services";

  return (
    <div className="flex flex-1 flex-col">
      {/* title + search + new product/service */}
      <div className="flex items-center justify-between px-8 pt-6 pb-4">
        <h1 className="text-2xl font-bold text-brand-700">{isServices ? "Services" : "Products"}</h1>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={isServices ? "Search services" : "Search products"}
              className="h-10 w-56 rounded-md border border-gray-300 bg-white pl-9 pr-3 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
            />
          </div>
          <button
            type="button"
            onClick={() => (isServices ? setShowServicePanel(true) : setShowPanel(true))}
            className="flex items-center gap-1.5 rounded-md bg-brand-700 px-4 py-2 text-sm font-medium text-white hover:bg-brand-800"
          >
            <Plus className="h-4 w-4" />
            {isServices ? "New service" : "New product"}
          </button>
        </div>
      </div>

      {/* Products / Services tabs */}
      <div className="flex h-11 shrink-0 items-stretch gap-8 border-b border-gray-200 px-8">
        {PAGE_TABS.map(({ key, label }) => {
          const isActive = tab === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`relative text-sm font-medium transition-colors ${
                isActive ? "text-brand-700" : "text-slate-500 hover:text-slate-700"
              }`}
            >
              {label}
              {isActive && (
                <span className="absolute inset-x-0 -bottom-px h-0.5 rounded-full bg-brand-700" />
              )}
            </button>
          );
        })}
      </div>

      {isServices ? (
        <ServicesTable
          services={services}
          search={search}
          onOpen={(service) => setEditingService(service)}
          onDelete={(service) => setDeletingService(service)}
        />
      ) : (
        <ProductsTable
          products={products}
          search={search}
          onOpen={(product) => setEditingProduct(product)}
          onDelete={(product) => setDeletingProduct(product)}
        />
      )}

      {showPanel && <ProductInformationPanel onClose={() => setShowPanel(false)} onSave={handleSaveProduct} />}

      {editingProduct && (
        <ProductInformationPanel
          initial={editingProduct}
          onClose={() => setEditingProduct(null)}
          onSave={handleSaveProduct}
        />
      )}

      {deletingProduct && (
        <ConfirmDialog
          title={`Delete ${deletingProduct.name}?`}
          message="This will permanently remove this product. This action cannot be undone."
          confirmLabel="Delete"
          onConfirm={handleDeleteProduct}
          onCancel={() => setDeletingProduct(null)}
        />
      )}

      {showServicePanel && (
        <ServiceInformationPanel onClose={() => setShowServicePanel(false)} onSave={handleSaveService} />
      )}

      {editingService && (
        <ServiceInformationPanel
          initial={editingService}
          onClose={() => setEditingService(null)}
          onSave={handleSaveService}
        />
      )}

      {deletingService && (
        <ConfirmDialog
          title={`Delete ${deletingService.name}?`}
          message="This will permanently remove this service. This action cannot be undone."
          confirmLabel="Delete"
          onConfirm={handleDeleteService}
          onCancel={() => setDeletingService(null)}
        />
      )}
    </div>
  );
}
