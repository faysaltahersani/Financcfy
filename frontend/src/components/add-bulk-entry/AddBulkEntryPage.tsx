"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { LucideIcon } from "lucide-react";
import {
  TrendingUp,
  UserPlus,
  UsersRound,
  Users,
  Landmark,
  BookOpenText,
  Receipt,
  Ticket,
  CreditCard,
} from "lucide-react";
import BulkImportModal from "@/components/add-bulk-entry/BulkImportModal";

type BulkEntryOption = {
  label: string;
  Icon: LucideIcon;
  /** Set only for options that navigate to a dedicated wizard instead of the generic importer. */
  href?: string;
  sampleHeaders: string[];
  sampleRow: string[];
};

const BULK_ENTRY_OPTIONS: BulkEntryOption[] = [
  {
    label: "Transactions",
    Icon: TrendingUp,
    sampleHeaders: ["Date", "Description", "Category", "Amount"],
    sampleRow: ["2026-05-01", "Office rent", "Rent", "-25000"],
  },
  {
    label: "Contacts",
    Icon: UserPlus,
    sampleHeaders: ["Name", "Email", "Phone"],
    sampleRow: ["Jane Doe", "jane@example.com", "+8801000000000"],
  },
  {
    label: "Customers",
    Icon: UsersRound,
    sampleHeaders: ["Display name", "Email", "Mobile", "Currency"],
    sampleRow: ["Acme Ltd.", "billing@acme.com", "+8801000000000", "BDT"],
  },
  {
    label: "Suppliers",
    Icon: Users,
    sampleHeaders: ["Display name", "Email", "Mobile", "Currency"],
    sampleRow: ["Landlord Co.", "accounts@landlord.com", "+8801000000000", "BDT"],
  },
  {
    label: "Bank data",
    Icon: Landmark,
    href: "/banking/import",
    sampleHeaders: [],
    sampleRow: [],
  },
  {
    label: "Journal transactions",
    Icon: BookOpenText,
    sampleHeaders: ["Date", "Account", "Debit", "Credit"],
    sampleRow: ["2026-05-01", "Cash and cash equivalents", "7500", "0"],
  },
  {
    label: "Invoice",
    Icon: Receipt,
    sampleHeaders: ["Date", "Customer", "Item", "Amount"],
    sampleRow: ["2026-05-01", "Acme Ltd.", "Consulting", "40000"],
  },
  {
    label: "Sales receipt",
    Icon: Ticket,
    sampleHeaders: ["Date", "Customer", "Item", "Amount"],
    sampleRow: ["2026-05-01", "Acme Ltd.", "Consulting", "40000"],
  },
  {
    label: "Payment",
    Icon: CreditCard,
    sampleHeaders: ["Date", "Contact", "Method", "Amount"],
    sampleRow: ["2026-05-01", "Acme Ltd.", "Bank transfer", "40000"],
  },
];

export default function AddBulkEntryPage() {
  const router = useRouter();
  const [importing, setImporting] = useState<BulkEntryOption | null>(null);

  return (
    <div className="flex-1 px-8 py-6">
      <h1 className="text-2xl font-bold text-brand-700">Import</h1>
      <p className="text-sm text-slate-500">Bring your existing data into Financcfy.</p>

      <div className="mt-6 grid max-w-2xl grid-cols-3 gap-6">
        {BULK_ENTRY_OPTIONS.map((option) => (
          <button
            key={option.label}
            type="button"
            onClick={() => (option.href ? router.push(option.href) : setImporting(option))}
            className="flex flex-col items-center gap-3 rounded-lg bg-gray-100 px-6 py-8 text-center transition-colors hover:bg-gray-200"
          >
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-700 text-white">
              <option.Icon className="h-6 w-6" />
            </span>
            <span className="text-sm font-medium text-slate-700">{option.label}</span>
          </button>
        ))}
      </div>

      {importing && (
        <BulkImportModal
          title={importing.label}
          sampleHeaders={importing.sampleHeaders}
          sampleRow={importing.sampleRow}
          onClose={() => setImporting(null)}
        />
      )}
    </div>
  );
}
