"use client";

import { createListStore } from "@/lib/createListStore";

export type CurrencyRow = { id: string; code: string; rate: number };

export const INITIAL_CURRENCIES: CurrencyRow[] = [{ id: "bdt", code: "BDT", rate: 1 }];

const currenciesStore = createListStore<CurrencyRow>(INITIAL_CURRENCIES);
export const CurrenciesProvider = currenciesStore.Provider;
export const useCurrenciesStore = currenciesStore.useListStore;
