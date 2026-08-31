"use client";

import { useRef, useState } from "react";
import { createPortal } from "react-dom";
import { MoreHorizontal, type LucideIcon } from "lucide-react";
import { useFixedMenuPosition } from "@/lib/useFixedMenuPosition";

export type RowAction = {
  label: string;
  icon?: LucideIcon;
  onClick: () => void;
  tone?: "default" | "danger";
  disabled?: boolean;
};

const MENU_WIDTH = 176; // matches w-44

/**
 * Generic "..." row-action dropdown, reused across every table in the app.
 * Renders the same trigger button already used everywhere (aria-label="Row actions")
 * so no caller markup needs to change beyond swapping the dead button for this.
 *
 * The menu is rendered through a portal into <body> with `position: fixed`,
 * positioned from the trigger's real on-screen coordinates -- see
 * useFixedMenuPosition for why an ordinary absolutely-positioned dropdown
 * isn't safe inside this app's tables.
 */
export default function RowActionsMenu({ actions }: { actions: RowAction[] }) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const coords = useFixedMenuPosition(triggerRef, open, 44 * actions.length + 8, MENU_WIDTH);

  return (
    <div className="inline-block">
      <button
        ref={triggerRef}
        type="button"
        aria-label="Row actions"
        onClick={() => setOpen((v) => !v)}
        className="ml-auto flex h-7 w-7 items-center justify-center rounded-md bg-gray-100 text-slate-500 hover:bg-gray-200"
      >
        <MoreHorizontal className="h-4 w-4" />
      </button>

      {open &&
        coords &&
        createPortal(
          <>
            <button
              type="button"
              aria-label="Close menu"
              onClick={() => setOpen(false)}
              className="fixed inset-0 z-40 cursor-default"
            />
            <div
              style={{ position: "fixed", left: coords.left, top: coords.top, bottom: coords.bottom, width: MENU_WIDTH }}
              className="z-50 overflow-hidden rounded-md border border-gray-200 bg-white py-1 text-left shadow-lg"
            >
              {actions.map((action) => {
                const Icon = action.icon;
                return (
                  <button
                    key={action.label}
                    type="button"
                    disabled={action.disabled}
                    onClick={() => {
                      setOpen(false);
                      action.onClick();
                    }}
                    className={`flex w-full items-center gap-2 px-3 py-2 text-left text-sm disabled:cursor-not-allowed disabled:text-gray-300 ${
                      action.tone === "danger" ? "text-rose-600 hover:bg-rose-50" : "text-slate-700 hover:bg-gray-50"
                    }`}
                  >
                    {Icon && <Icon className="h-3.5 w-3.5" />}
                    {action.label}
                  </button>
                );
              })}
            </div>
          </>,
          document.body
        )}
    </div>
  );
}
