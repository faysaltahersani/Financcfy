"use client";

import { useState } from "react";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import RowActionsMenu from "@/components/ui/RowActionsMenu";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import Toggle from "@/components/ui/Toggle";
import { usePagination } from "@/lib/usePagination";

export type Rule = {
  id: string;
  name: string;
  condition: string;
  action: string;
  active: boolean;
};

function RuleModal({
  initial,
  onCancel,
  onSave,
}: {
  initial?: Rule;
  onCancel: () => void;
  onSave: (rule: Rule) => void;
}) {
  const isEdit = Boolean(initial);
  const [name, setName] = useState(initial?.name ?? "");
  const [condition, setCondition] = useState(initial?.condition ?? "");
  const [action, setAction] = useState(initial?.action ?? "");
  const [error, setError] = useState<string | null>(null);

  const handleSave = () => {
    if (!name.trim() || !condition.trim() || !action.trim()) {
      setError("Name, condition, and action are all required.");
      return;
    }
    onSave({
      id: initial?.id ?? `rule-${Date.now()}`,
      name: name.trim(),
      condition: condition.trim(),
      action: action.trim(),
      active: initial?.active ?? true,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4">
      <div className="w-full max-w-lg rounded-lg bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
          <h2 className="text-lg font-bold text-slate-900">{isEdit ? "Edit rule" : "New rule"}</h2>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close"
            className="flex h-7 w-7 items-center justify-center rounded-full bg-rose-50 text-rose-500 hover:bg-rose-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex flex-col gap-4 px-6 py-5">
          <label className="flex flex-col gap-1.5 text-sm text-slate-700">
            Rule name<span className="text-rose-500">*</span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Auto-categorize AWS"
              className="h-10 rounded-md border border-gray-300 bg-white px-3 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
            />
          </label>
          <label className="flex flex-col gap-1.5 text-sm text-slate-700">
            When<span className="text-rose-500">*</span>
            <input
              value={condition}
              onChange={(e) => setCondition(e.target.value)}
              placeholder='e.g. Description contains "AWS"'
              className="h-10 rounded-md border border-gray-300 bg-white px-3 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
            />
          </label>
          <label className="flex flex-col gap-1.5 text-sm text-slate-700">
            Then<span className="text-rose-500">*</span>
            <input
              value={action}
              onChange={(e) => setAction(e.target.value)}
              placeholder="e.g. Set category to Software"
              className="h-10 rounded-md border border-gray-300 bg-white px-3 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
            />
          </label>
        </div>

        {error && <p className="px-6 text-sm text-rose-500">{error}</p>}

        <div className="flex justify-end gap-3 border-t border-gray-200 px-6 py-4">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-md border border-gray-300 bg-white px-5 py-2 text-sm font-medium text-slate-700 hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="rounded-md bg-brand-700 px-5 py-2 text-sm font-medium text-white hover:bg-brand-800"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * Generic "when X, then Y" automation-rules manager -- reused by both Journal
 * ("Rules" tab) and Banking ("Rules" tab). Owns its own list state locally;
 * pass `seed` for the page's starting rules and `description` for the
 * page-specific blurb shown above the table.
 */
export default function RulesPanel({ seed, description }: { seed: Rule[]; description: string }) {
  const [rules, setRules] = useState<Rule[]>(seed);
  const [showAdd, setShowAdd] = useState(false);
  const [editing, setEditing] = useState<Rule | null>(null);
  const [deleting, setDeleting] = useState<Rule | null>(null);

  const { paged, page, canPrev, canNext, prev, next, rangeLabel } = usePagination(rules, 10);

  const handleSave = (rule: Rule) => {
    setRules((prev) => {
      const exists = prev.some((r) => r.id === rule.id);
      return exists ? prev.map((r) => (r.id === rule.id ? rule : r)) : [rule, ...prev];
    });
    setShowAdd(false);
    setEditing(null);
  };

  return (
    <div className="flex flex-1 flex-col gap-4 bg-gray-50 px-8 py-6">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500">{description}</p>
        <button
          type="button"
          onClick={() => setShowAdd(true)}
          className="flex h-10 items-center gap-1.5 rounded-md bg-brand-700 px-4 text-sm font-medium text-white hover:bg-brand-800"
        >
          <Plus className="h-4 w-4" />
          New rule
        </button>
      </div>

      <div className="overflow-x-auto overflow-hidden rounded-lg border border-gray-200 bg-white">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="bg-table-head">
              <th className="px-4 py-3 text-xs font-semibold tracking-wide text-slate-700 uppercase">Rule</th>
              <th className="px-4 py-3 text-xs font-semibold tracking-wide text-slate-700 uppercase">When</th>
              <th className="px-4 py-3 text-xs font-semibold tracking-wide text-slate-700 uppercase">Then</th>
              <th className="px-4 py-3 text-xs font-semibold tracking-wide text-slate-700 uppercase">Active</th>
              <th className="px-4 py-3 text-right text-xs font-semibold tracking-wide text-slate-700 uppercase">
                Action
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {paged.map((rule) => (
              <tr key={rule.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 text-sm font-medium text-slate-900">{rule.name}</td>
                <td className="px-4 py-3 text-sm text-slate-700">{rule.condition}</td>
                <td className="px-4 py-3 text-sm text-slate-700">{rule.action}</td>
                <td className="px-4 py-3">
                  <Toggle
                    checked={rule.active}
                    onChange={() =>
                      setRules((prev) => prev.map((r) => (r.id === rule.id ? { ...r, active: !r.active } : r)))
                    }
                    label={`Toggle ${rule.name}`}
                  />
                </td>
                <td className="px-4 py-3 text-right">
                  <RowActionsMenu
                    actions={[
                      { label: "Edit", icon: Pencil, onClick: () => setEditing(rule) },
                      { label: "Delete", icon: Trash2, tone: "danger", onClick: () => setDeleting(rule) },
                    ]}
                  />
                </td>
              </tr>
            ))}
            {rules.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-16 text-center text-sm text-gray-400">
                  No rules yet. Create one to auto-categorize future entries.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {rules.length > 0 && (
        <div className="flex items-center justify-between text-sm text-slate-600">
          <span>{rangeLabel}</span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={!canPrev}
              onClick={prev}
              className="rounded-md px-3 py-1.5 disabled:text-gray-300 enabled:text-slate-700 enabled:hover:bg-gray-100"
            >
              Prev
            </button>
            <span className="rounded-md bg-brand-100 px-3 py-1.5 font-semibold text-brand-800">{page}</span>
            <button
              type="button"
              disabled={!canNext}
              onClick={next}
              className="rounded-md px-3 py-1.5 disabled:text-gray-300 enabled:text-slate-700 enabled:hover:bg-gray-100"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {showAdd && <RuleModal onCancel={() => setShowAdd(false)} onSave={handleSave} />}
      {editing && <RuleModal initial={editing} onCancel={() => setEditing(null)} onSave={handleSave} />}
      {deleting && (
        <ConfirmDialog
          title={`Delete "${deleting.name}"?`}
          message="This will permanently remove this rule. This action cannot be undone."
          confirmLabel="Delete"
          onConfirm={() => {
            setRules((prev) => prev.filter((r) => r.id !== deleting.id));
            setDeleting(null);
          }}
          onCancel={() => setDeleting(null)}
        />
      )}
    </div>
  );
}
