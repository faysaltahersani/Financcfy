"use client";

import { useEffect, useLayoutEffect, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

type Step = {
  selector: string;
  title: string;
  body: string;
};

const STEPS: Step[] = [
  {
    selector: '[data-tour="sidebar-nav"]',
    title: "Get around Financcfy",
    body: "Every module — Transactions, Chart of accounts, Sales, Reports and more — lives here in the sidebar.",
  },
  {
    selector: '[data-tour="cash-books-table"]',
    title: "Your cash books",
    body: "Each row is a cash book with its own running balance. Click a name to open its transaction history.",
  },
  {
    selector: '[data-tour="add-cash-book"]',
    title: "Add a new cash book",
    body: "Create branch or personal cash books here whenever you need to track a new balance separately.",
  },
  {
    selector: '[data-tour="branch-books"]',
    title: "Branch books list",
    body: "Jump straight to any sub-book nested under your main book, like Viva Soft or Annex Leather.",
  },
  {
    selector: '[data-tour="notifications"]',
    title: "Stay on top of things",
    body: "New suppliers, overdue invoices, and pending invites all show up here as they happen.",
  },
];

type Rect = { top: number; left: number; width: number; height: number };

function useTargetRect(selector: string, active: boolean) {
  const [rect, setRect] = useState<Rect | null>(null);

  useLayoutEffect(() => {
    if (!active) return;
    const measure = () => {
      const el = document.querySelector(selector);
      if (!el) {
        setRect(null);
        return;
      }
      const r = el.getBoundingClientRect();
      setRect({ top: r.top, left: r.left, width: r.width, height: r.height });
      el.scrollIntoView({ block: "center", behavior: "smooth" });
    };
    measure();
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", measure, true);
    const id = window.setTimeout(measure, 260); // settle after scrollIntoView
    return () => {
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", measure, true);
      window.clearTimeout(id);
    };
  }, [selector, active]);

  return rect;
}

export default function DashboardTour({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [stepIndex, setStepIndex] = useState(0);
  const step = STEPS[stepIndex];
  const rect = useTargetRect(step?.selector ?? "", open);

  // Reset to step 0 whenever the tour closes -- adjusted during render (React's
  // recommended pattern for resetting state on a prop change) rather than in an
  // effect, so it doesn't trigger a cascading extra render.
  const [prevOpen, setPrevOpen] = useState(open);
  if (open !== prevOpen) {
    setPrevOpen(open);
    if (!open) setStepIndex(0);
  }

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") setStepIndex((i) => Math.min(i + 1, STEPS.length - 1));
      if (e.key === "ArrowLeft") setStepIndex((i) => Math.max(i - 1, 0));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const isLast = stepIndex === STEPS.length - 1;
  const pad = 8;

  // Position the tooltip below the target when there's room, otherwise above.
  const tooltipTop = rect ? (rect.top + rect.height + 16 + 180 < window.innerHeight ? rect.top + rect.height + 16 : Math.max(16, rect.top - 16 - 180)) : window.innerHeight / 2 - 90;
  const tooltipLeft = rect ? Math.min(Math.max(16, rect.left), window.innerWidth - 336) : window.innerWidth / 2 - 160;

  return (
    <div className="fixed inset-0 z-[100]" role="dialog" aria-modal="true" aria-label="Product tour">
      {/* dim backdrop with a cut-out around the target */}
      <div
        className="fixed inset-0 bg-slate-900/60 transition-all duration-200"
        style={
          rect
            ? {
                clipPath: `polygon(0 0, 0 100%, ${rect.left - pad}px 100%, ${rect.left - pad}px ${rect.top - pad}px, ${
                  rect.left + rect.width + pad
                }px ${rect.top - pad}px, ${rect.left + rect.width + pad}px ${rect.top + rect.height + pad}px, ${
                  rect.left - pad
                }px ${rect.top + rect.height + pad}px, ${rect.left - pad}px 100%, 100% 100%, 100% 0)`,
              }
            : undefined
        }
        onClick={onClose}
      />

      {rect && (
        <div
          className="pointer-events-none fixed rounded-lg ring-2 ring-brand-500 transition-all duration-200"
          style={{ top: rect.top - pad, left: rect.left - pad, width: rect.width + pad * 2, height: rect.height + pad * 2 }}
        />
      )}

      <div
        className="fixed w-80 rounded-lg bg-white p-5 shadow-2xl transition-all duration-200"
        style={{ top: tooltipTop, left: tooltipLeft }}
      >
        <div className="flex items-start justify-between gap-2">
          <p className="text-xs font-semibold tracking-wide text-brand-600 uppercase">
            Step {stepIndex + 1} of {STEPS.length}
          </p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close tour"
            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-gray-400 hover:bg-gray-100 hover:text-gray-600"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <h3 className="mt-2 text-base font-bold text-slate-900">{step.title}</h3>
        <p className="mt-1.5 text-sm text-slate-600">{step.body}</p>

        <div className="mt-4 flex items-center justify-between">
          <button type="button" onClick={onClose} className="text-sm font-medium text-slate-400 hover:text-slate-600">
            Skip
          </button>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={stepIndex === 0}
              onClick={() => setStepIndex((i) => Math.max(i - 1, 0))}
              className="flex h-8 w-8 items-center justify-center rounded-md border border-gray-300 text-slate-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => (isLast ? onClose() : setStepIndex((i) => Math.min(i + 1, STEPS.length - 1)))}
              className="flex h-8 items-center gap-1 rounded-md bg-brand-700 px-3 text-sm font-medium text-white hover:bg-brand-800"
            >
              {isLast ? "Finish" : "Next"}
              {!isLast && <ChevronRight className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
