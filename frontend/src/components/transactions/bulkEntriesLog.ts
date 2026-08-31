import { createListStore } from "@/lib/createListStore";

export type BulkEntryLogItem = {
  id: string;
  date: string;
  type: string;
  fileName: string;
  rowCount: number;
  status: "Imported" | "Failed";
};

const SEED_BULK_ENTRIES: BulkEntryLogItem[] = [
  { id: "b1", date: "20/04/2026", type: "Customers", fileName: "customers-april.csv", rowCount: 12, status: "Imported" },
];

const bulkEntriesStore = createListStore<BulkEntryLogItem>(SEED_BULK_ENTRIES);
export const BulkEntriesProvider = bulkEntriesStore.Provider;
export const useBulkEntriesStore = bulkEntriesStore.useListStore;

export function todayDDMMYYYY() {
  const d = new Date();
  return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`;
}
