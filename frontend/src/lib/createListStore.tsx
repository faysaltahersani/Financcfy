"use client";

import { createContext, useContext, useState, type Dispatch, type ReactNode, type SetStateAction } from "react";

/**
 * Generic per-entity list store. Each module (suppliers, customers, products, ...)
 * calls this once to get a Provider + hook pair backed by React Context, so that a
 * list page and its detail page(s) share one mutable source of truth instead of each
 * reading a frozen copy of the seed array. Mount the Provider once, high in the tree
 * (AppShell), so state survives client-side navigation between routes.
 */
export function createListStore<T>(initialItems: T[]) {
  type StoreValue = {
    items: T[];
    setItems: Dispatch<SetStateAction<T[]>>;
  };

  const Context = createContext<StoreValue | null>(null);

  function Provider({ children }: { children: ReactNode }) {
    const [items, setItems] = useState<T[]>(initialItems);
    return <Context.Provider value={{ items, setItems }}>{children}</Context.Provider>;
  }

  function useListStore() {
    const ctx = useContext(Context);
    if (!ctx) throw new Error("useListStore must be used within its matching Provider");
    return ctx;
  }

  return { Provider, useListStore };
}
