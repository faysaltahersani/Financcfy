"use client";

import { useId, useState } from "react";
import { X } from "lucide-react";

export type PendingInvite = { mobile: string; role: string };

export const MEMBER_ROLES = ["Admin", "Accountant", "Viewer"] as const;

export const ROLE_DESCRIPTIONS: Record<string, string> = {
  Admin: "Admin role has full access",
  Accountant:
    "Accountant role can create and edit transactions and view all reports, but cannot manage members or business settings.",
  Viewer: "Viewer role can view transactions and reports only, with no editing access.",
};

export const ROLE_PERMISSIONS: Record<string, string[]> = {
  Admin: [
    "Create, edit, and delete transactions",
    "Manage members and roles",
    "Manage business settings",
    "View and export all reports",
  ],
  Accountant: [
    "Create, edit, and delete transactions",
    "View and export all reports",
    "Cannot manage members or business settings",
  ],
  Viewer: ["View transactions and reports", "Cannot create, edit, or delete anything"],
};

export default function AddMemberModal({
  onCancel,
  onSave,
}: {
  onCancel: () => void;
  onSave: (invite: PendingInvite) => void;
}) {
  const mobileId = useId();
  const roleId = useId();
  const [mobile, setMobile] = useState("");
  const [role, setRole] = useState<string>(MEMBER_ROLES[0]);
  const [showPermissions, setShowPermissions] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSave = () => {
    if (!mobile.trim()) {
      setError("Mobile number is required.");
      return;
    }
    onSave({ mobile: mobile.trim(), role });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4">
      <div className="w-full max-w-lg rounded-lg bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
          <h2 className="text-lg font-bold text-slate-900">Add member</h2>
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
            Mobile number<span className="text-rose-500">*</span>
            <div className="flex">
              <span className="flex h-10 items-center rounded-l-md border border-r-0 border-gray-300 bg-gray-50 px-2.5 text-base">
                🇧🇩
              </span>
              <input
                id={mobileId}
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                placeholder="eg: 01700000000"
                className="h-10 w-full rounded-r-md border border-gray-300 bg-white px-3 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
              />
            </div>
          </label>

          <label htmlFor={roleId} className="flex flex-col gap-1.5 text-sm text-slate-700">
            Member role<span className="text-rose-500">*</span>
            <select
              id={roleId}
              value={role}
              onChange={(e) => {
                setRole(e.target.value);
                setShowPermissions(false);
              }}
              className="h-10 rounded-md border border-gray-300 bg-white px-3 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
            >
              {MEMBER_ROLES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </label>

          <div className="flex flex-col gap-1.5 text-sm text-slate-700">
            Description
            <div className="rounded-md border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm text-slate-500">
              {ROLE_DESCRIPTIONS[role]}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowPermissions((v) => !v)}
            className="w-fit text-sm text-brand-700 underline underline-offset-2 hover:text-brand-800"
          >
            {showPermissions ? "Hide detailed permissions" : "View detailed permissions"}
          </button>

          {showPermissions && (
            <ul className="flex list-disc flex-col gap-1.5 rounded-md border border-gray-200 bg-gray-50 px-4 py-3 pl-8 text-sm text-slate-600">
              {ROLE_PERMISSIONS[role].map((permission) => (
                <li key={permission}>{permission}</li>
              ))}
            </ul>
          )}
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
