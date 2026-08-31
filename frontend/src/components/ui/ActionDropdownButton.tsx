"use client";

import { useState } from "react";
import { ChevronDown, Plus } from "lucide-react";

export default function ActionDropdownButton({
  label,
  options,
  onSelect,
}: {
  label: string;
  options: string[];
  /** Called with the chosen option when the caller wants a real action, not just menu-close. */
  onSelect?: (option: string) => void;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex h-10 items-center gap-1.5 rounded-md bg-brand-700 px-4 text-sm font-medium text-white hover:bg-brand-800"
      >
        <Plus className="h-4 w-4" />
        {label}
        <ChevronDown className="h-4 w-4" />
      </button>

      {open && (
        <>
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-10 cursor-default"
          />
          <div className="absolute right-0 z-20 mt-1 w-52 overflow-hidden rounded-md border border-gray-200 bg-white py-1 shadow-lg">
            {options.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => {
                  setOpen(false);
                  onSelect?.(option);
                }}
                className="block w-full px-4 py-2 text-left text-sm text-slate-700 hover:bg-gray-50"
              >
                {option}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
