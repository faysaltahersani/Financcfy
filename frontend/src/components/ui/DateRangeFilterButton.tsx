"use client";

import { useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useFixedMenuPosition } from "@/lib/useFixedMenuPosition";
import { DATE_PRESETS, computeDatePresetRange, fromInputDate, type DateRange } from "@/lib/dateRange";

/**
 * Shared single-box date-range filter: shows the active range/preset as a
 * button, opens a portal popover with quick presets plus a custom From/To
 * range on click. Used by any report or list filter bar that filters by a
 * date range rather than one exact date.
 */
export default function DateRangeFilterButton({
  label,
  range,
  onChange,
  align = "left",
}: {
  label: string;
  range: DateRange;
  onChange: (label: string, range: DateRange) => void;
  align?: "left" | "right";
}) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const coords = useFixedMenuPosition(triggerRef, open, 320, 288, align);
  const [customFrom, setCustomFrom] = useState(range.from ?? "");
  const [customTo, setCustomTo] = useState(range.to ?? "");

  const pickPreset = (presetLabel: string, key: string) => {
    onChange(presetLabel, key === "all" ? { from: null, to: null } : computeDatePresetRange(key));
    setOpen(false);
  };

  const applyCustom = () => {
    if (!customFrom && !customTo) return;
    const rangeLabel =
      customFrom && customTo ? `${fromInputDate(customFrom)} - ${fromInputDate(customTo)}` : "Custom range";
    onChange(rangeLabel, { from: customFrom || null, to: customTo || null });
    setOpen(false);
  };

  return (
    <div>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="h-10 w-full rounded-md border border-gray-300 bg-white px-3 text-left text-sm text-slate-700 hover:bg-gray-50"
      >
        {label}
      </button>
      {open &&
        coords &&
        createPortal(
          <>
            <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
            <div className="fixed z-50 w-72 rounded-md border border-gray-200 bg-white p-3 shadow-lg" style={coords}>
              <div className="flex flex-col">
                {DATE_PRESETS.map(([presetLabel, key]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => pickPreset(presetLabel, key)}
                    className={`rounded-md px-3 py-2 text-left text-sm hover:bg-gray-50 ${
                      label === presetLabel ? "font-semibold text-brand-700" : "text-slate-700"
                    }`}
                  >
                    {presetLabel}
                  </button>
                ))}
              </div>
              <div className="mt-2 border-t border-gray-100 pt-3">
                <p className="mb-2 text-xs font-semibold tracking-wide text-gray-400 uppercase">Custom range</p>
                <div className="flex items-center gap-2">
                  <input
                    type="date"
                    value={customFrom}
                    onChange={(e) => setCustomFrom(e.target.value)}
                    className="h-9 w-full rounded-md border border-gray-300 px-2 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
                  />
                  <span className="text-gray-400">–</span>
                  <input
                    type="date"
                    value={customTo}
                    onChange={(e) => setCustomTo(e.target.value)}
                    className="h-9 w-full rounded-md border border-gray-300 px-2 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
                  />
                </div>
                <button
                  type="button"
                  onClick={applyCustom}
                  className="mt-2 w-full rounded-md bg-brand-700 px-3 py-1.5 text-sm font-medium text-white hover:bg-brand-800"
                >
                  Apply
                </button>
              </div>
            </div>
          </>,
          document.body,
        )}
    </div>
  );
}
