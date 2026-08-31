"use client";

import { useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Info } from "lucide-react";
import { useFixedMenuPosition } from "@/lib/useFixedMenuPosition";

const POPOVER_WIDTH = 288; // w-72

/**
 * Generic "Help" button + popover, reused wherever a page has one. Portaled
 * and viewport-positioned via useFixedMenuPosition -- see that file for why
 * an ordinary absolutely-positioned popover isn't safe on a scrolling page.
 */
export default function HelpPopover({
  title,
  children,
  buttonClassName = "flex h-10 items-center gap-1.5 rounded-md border border-gray-300 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-gray-50",
}: {
  title: string;
  children: ReactNode;
  /** Override the trigger button's classes to match a given page's existing style. */
  buttonClassName?: string;
}) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const coords = useFixedMenuPosition(triggerRef, open, 120, POPOVER_WIDTH);

  return (
    <div className="inline-block">
      <button ref={triggerRef} type="button" onClick={() => setOpen((v) => !v)} className={buttonClassName}>
        <Info className="h-4 w-4" />
        Help
      </button>
      {open &&
        coords &&
        createPortal(
          <>
            <button
              type="button"
              aria-label="Close help"
              onClick={() => setOpen(false)}
              className="fixed inset-0 z-40 cursor-default"
            />
            <div
              style={{ position: "fixed", left: coords.left, top: coords.top, bottom: coords.bottom, width: POPOVER_WIDTH }}
              className="z-50 rounded-md border border-gray-200 bg-white p-4 text-left shadow-lg"
            >
              <p className="text-sm font-semibold text-slate-900">{title}</p>
              <p className="mt-1 text-sm text-slate-500">{children}</p>
            </div>
          </>,
          document.body
        )}
    </div>
  );
}
