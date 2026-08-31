"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

export type CashBookSettings = {
  allowDirectCashIn: boolean;
  allowCreateSubBook: boolean;
  allowCashInRequest: boolean;
  enableCashOutApproval: boolean;
  allowAutoAccept: boolean;
};

export type CashBookRow = {
  slug: string | null;
  name: string;
  initials: string;
  avatarClass: string;
  indent: boolean;
  expand?: "up" | "down";
  opening: string;
  in: string;
  out: string;
  net: string;
  // Optional metadata captured from AddCashBookModal. Optional because the
  // seed rows below don't (and don't need to) populate them, and nothing
  // renders them yet -- but Save must not silently drop them either.
  mainBookName?: string;
  contactNumber?: string;
  address?: string;
  logoName?: string;
  settings?: CashBookSettings;
  minCashOutAmount?: string;
};

const INITIAL_CASH_BOOKS: CashBookRow[] = [
  {
    slug: null, // the main book lives at the bare /transactions route
    name: "Md Tanzil Ul Ra...",
    initials: "MT",
    avatarClass: "bg-brand-100 text-brand-800",
    indent: false,
    expand: "up",
    opening: "96,100.00",
    in: "37,650.00",
    out: "11,000.00",
    net: "122,750.00",
  },
  {
    slug: "viva-soft",
    name: "Viva Soft",
    initials: "V",
    avatarClass: "bg-violet-100 text-violet-700",
    indent: true,
    opening: "20,000.00",
    in: "0.00",
    out: "0.00",
    net: "20,000.00",
  },
  {
    slug: "personal-new",
    name: "personal new",
    initials: "PN",
    avatarClass: "bg-sky-100 text-sky-700",
    indent: true,
    opening: "16,020.00",
    in: "0.00",
    out: "0.00",
    net: "16,020.00",
  },
  {
    slug: "tanzil",
    name: "Tanzil",
    initials: "TA",
    avatarClass: "bg-amber-100 text-amber-700",
    indent: true,
    opening: "2,220.00",
    in: "0.00",
    out: "0.00",
    net: "2,220.00",
  },
  {
    slug: "comilla-project",
    name: "comilla project",
    initials: "CP",
    avatarClass: "bg-rose-100 text-rose-700",
    indent: false,
    expand: "down",
    opening: "0.00",
    in: "1,450.00",
    out: "700.00",
    net: "750.00",
  },
  {
    slug: "annex-leather",
    name: "Annex Leather",
    initials: "AL",
    avatarClass: "bg-emerald-100 text-emerald-700",
    indent: true,
    opening: "0.00",
    in: "0.00",
    out: "0.00",
    net: "0.00",
  },
];

const AVATAR_TONES = [
  "bg-violet-100 text-violet-700",
  "bg-sky-100 text-sky-700",
  "bg-amber-100 text-amber-700",
  "bg-rose-100 text-rose-700",
  "bg-emerald-100 text-emerald-700",
  "bg-brand-100 text-brand-800",
];

export function initialsFor(name: string) {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "?";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

export function toneForIndex(index: number) {
  return AVATAR_TONES[index % AVATAR_TONES.length];
}

type CashBookContextValue = {
  cashBooks: CashBookRow[];
  addCashBook: (row: CashBookRow) => void;
  /** Identify the row being updated by its current slug (null = the main book). */
  updateCashBook: (slug: string | null, row: CashBookRow) => void;
  /** The main book (slug: null) is intentionally not deletable -- it's the
   * account's root book, not a branch book someone would remove. */
  deleteCashBook: (slug: string) => void;
  isModalOpen: boolean;
  openModal: () => void;
  closeModal: () => void;
  editingCashBook: CashBookRow | null;
  openEditModal: (row: CashBookRow) => void;
  closeEditModal: () => void;
};

const CashBookContext = createContext<CashBookContextValue | null>(null);

export function CashBookProvider({ children }: { children: ReactNode }) {
  const [cashBooks, setCashBooks] = useState<CashBookRow[]>(INITIAL_CASH_BOOKS);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCashBook, setEditingCashBook] = useState<CashBookRow | null>(null);

  return (
    <CashBookContext.Provider
      value={{
        cashBooks,
        addCashBook: (row) => setCashBooks((prev) => [...prev, row]),
        updateCashBook: (slug, row) =>
          setCashBooks((prev) => prev.map((b) => (b.slug === slug ? row : b))),
        deleteCashBook: (slug) => setCashBooks((prev) => prev.filter((b) => b.slug !== slug)),
        isModalOpen,
        openModal: () => setIsModalOpen(true),
        closeModal: () => setIsModalOpen(false),
        editingCashBook,
        openEditModal: (row) => setEditingCashBook(row),
        closeEditModal: () => setEditingCashBook(null),
      }}
    >
      {children}
    </CashBookContext.Provider>
  );
}

export function useCashBooks() {
  const ctx = useContext(CashBookContext);
  if (!ctx) throw new Error("useCashBooks must be used within a CashBookProvider");
  return ctx;
}

/** Like `useCashBooks`, but returns `null` instead of throwing when rendered
 * outside a `CashBookProvider` (e.g. the chrome-less bank-import shell,
 * which mounts `TopBar` without wrapping it in `AppShell`). */
export function useOptionalCashBooks() {
  return useContext(CashBookContext);
}
