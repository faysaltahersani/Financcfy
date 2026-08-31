"use client";

import { createListStore } from "@/lib/createListStore";

export type TaxRate = { id: string; name: string; rate: number };

export const INITIAL_TAXES: TaxRate[] = [
  { id: "vat", name: "VAT", rate: 15 },
  { id: "sd", name: "Supplementary Duty", rate: 5 },
  { id: "no-tax", name: "No Tax", rate: 0 },
];

const taxesStore = createListStore<TaxRate>(INITIAL_TAXES);
export const TaxesProvider = taxesStore.Provider;
export const useTaxesStore = taxesStore.useListStore;
