"use client";

import { useId, useState } from "react";
import { Mail, Pencil, Plus, Search, Send, ShieldCheck, Trash2, X, XCircle } from "lucide-react";
import Avatar from "@/components/ui/Avatar";
import Pill from "@/components/ui/Pill";
import SubTabs, { type SubTab } from "@/components/ui/SubTabs";
import RowActionsMenu from "@/components/ui/RowActionsMenu";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import EmptyStateIllustration from "@/components/icons/EmptyStateIllustration";
import AddMemberModal, {
  MEMBER_ROLES,
  ROLE_DESCRIPTIONS,
  ROLE_PERMISSIONS,
  type PendingInvite,
} from "@/components/members/AddMemberModal";
import { usePagination } from "@/lib/usePagination";

const TABS: SubTab[] = [
  { key: "accepted", label: "Accepted" },
  { key: "pending", label: "Pending" },
  { key: "invitations", label: "Invitations" },
  { key: "roles", label: "Roles" },
];

type Member = {
  name: string;
  initials: string;
  mobile: string;
  email: string;
  accessInfo: string;
  role: string;
};

const INITIAL_MEMBERS: Member[] = [
  {
    name: "Md Tanzil Ul Raheem",
    initials: "MT",
    mobile: "+8801703839461",
    email: "tanzilraheem69@gmail.com",
    accessInfo: "Access in 7 books",
    role: "Admin",
  },
];

type PendingRow = PendingInvite & {
  id: string;
  invitedAt: string;
  resentAt: string | null;
  status: "Pending" | "Cancelled";
  cancelledAt: string | null;
};

function formatTimestamp() {
  return new Date().toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function EditRoleModal({
  member,
  onCancel,
  onSave,
}: {
  member: Member;
  onCancel: () => void;
  onSave: (role: string) => void;
}) {
  const roleId = useId();
  const [role, setRole] = useState(member.role);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4">
      <div className="w-full max-w-sm rounded-lg bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
          <h2 className="text-lg font-bold text-slate-900">Edit role</h2>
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
          <p className="text-sm text-slate-600">
            Change the role for <span className="font-semibold text-slate-900">{member.name}</span>.
          </p>
          <label htmlFor={roleId} className="flex flex-col gap-1.5 text-sm text-slate-700">
            Member role
            <select
              id={roleId}
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="h-10 rounded-md border border-gray-300 bg-white px-3 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
            >
              {MEMBER_ROLES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </label>
        </div>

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
            onClick={() => onSave(role)}
            className="rounded-md bg-brand-700 px-5 py-2 text-sm font-medium text-white hover:bg-brand-800"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}

export default function MembersPage() {
  const [activeTab, setActiveTab] = useState<string>("accepted");
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [members, setMembers] = useState<Member[]>(INITIAL_MEMBERS);
  const [pendingInvites, setPendingInvites] = useState<PendingRow[]>([]);
  const [editingMember, setEditingMember] = useState<Member | null>(null);
  const [removingMember, setRemovingMember] = useState<Member | null>(null);
  const [cancelingInvite, setCancelingInvite] = useState<PendingRow | null>(null);

  const visibleMembers = members.filter((member) =>
    member.name.toLowerCase().includes(search.toLowerCase())
  );
  const activeInvites = pendingInvites.filter((invite) => invite.status === "Pending");

  const {
    paged: pagedMembers,
    page: acceptedPage,
    canPrev: acceptedCanPrev,
    canNext: acceptedCanNext,
    prev: acceptedPrev,
    next: acceptedNext,
    rangeLabel: acceptedRangeLabel,
  } = usePagination(visibleMembers, 10);

  const {
    paged: pagedInvites,
    page: pendingPage,
    canPrev: pendingCanPrev,
    canNext: pendingCanNext,
    prev: pendingPrev,
    next: pendingNext,
    rangeLabel: pendingRangeLabel,
  } = usePagination(activeInvites, 10);

  const {
    paged: pagedAllInvites,
    page: invitationsPage,
    canPrev: invitationsCanPrev,
    canNext: invitationsCanNext,
    prev: invitationsPrev,
    next: invitationsNext,
    rangeLabel: invitationsRangeLabel,
  } = usePagination(pendingInvites, 10);

  const handleResendInvite = (id: string) => {
    setPendingInvites((prev) =>
      prev.map((invite) => (invite.id === id ? { ...invite, resentAt: formatTimestamp() } : invite))
    );
  };

  const handleReinvite = (invite: PendingRow) => {
    setPendingInvites((prev) => [
      ...prev,
      {
        mobile: invite.mobile,
        role: invite.role,
        id: `${invite.mobile}-${Date.now()}`,
        invitedAt: formatTimestamp(),
        resentAt: null,
        status: "Pending",
        cancelledAt: null,
      },
    ]);
    setActiveTab("pending");
  };

  const handleCancelInvite = () => {
    if (!cancelingInvite) return;
    // Cancelling withdraws the invite but keeps the record -- the Invitations
    // tab is a real history, not just the live queue, so it must survive here.
    setPendingInvites((prev) =>
      prev.map((invite) =>
        invite.id === cancelingInvite.id
          ? { ...invite, status: "Cancelled", cancelledAt: formatTimestamp() }
          : invite,
      ),
    );
    setCancelingInvite(null);
  };

  const handleRemoveMember = () => {
    if (!removingMember) return;
    setMembers((prev) => prev.filter((member) => member.email !== removingMember.email));
    setRemovingMember(null);
  };

  const handleSaveRole = (newRole: string) => {
    if (!editingMember) return;
    setMembers((prev) =>
      prev.map((member) => (member.email === editingMember.email ? { ...member, role: newRole } : member))
    );
    setEditingMember(null);
  };

  return (
    <div className="flex-1 bg-gray-50 px-8 py-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-brand-700">Members</h1>
        <button
          type="button"
          onClick={() => setShowModal(true)}
          className="flex items-center gap-1.5 rounded-md bg-brand-700 px-4 py-2 text-sm font-medium text-white hover:bg-brand-800"
        >
          <Plus className="h-4 w-4" />
          Add member
        </button>
      </div>

      <div className="mt-4">
        <SubTabs tabs={TABS} active={activeTab} onChange={setActiveTab} />
      </div>

      {activeTab === "pending" ? (
        <div className="mt-6 overflow-hidden rounded-lg border border-gray-200 bg-white">
          {activeInvites.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 py-16">
              <EmptyStateIllustration className="h-28 w-32" />
              <p className="text-sm text-gray-400">No data</p>
            </div>
          ) : (
            <>
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="bg-table-head">
                    <th className="px-4 py-3 text-xs font-semibold tracking-wide text-slate-700 uppercase">
                      Mobile number
                    </th>
                    <th className="px-4 py-3 text-xs font-semibold tracking-wide text-slate-700 uppercase">Role</th>
                    <th className="px-4 py-3 text-xs font-semibold tracking-wide text-slate-700 uppercase">Status</th>
                    <th className="px-4 py-3 text-right text-xs font-semibold tracking-wide text-slate-700 uppercase">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {pagedInvites.map((invite) => (
                    <tr key={invite.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm text-brand-700">{invite.mobile}</td>
                      <td className="px-4 py-3 text-sm text-slate-700">{invite.role}</td>
                      <td className="px-4 py-3">
                        <Pill tone="warning">Pending</Pill>
                        <p className="mt-1 text-xs text-gray-400">
                          {invite.resentAt ? `Resent ${invite.resentAt}` : `Invited ${invite.invitedAt}`}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <RowActionsMenu
                          actions={[
                            {
                              label: "Resend invite",
                              icon: Send,
                              onClick: () => handleResendInvite(invite.id),
                            },
                            {
                              label: "Cancel invite",
                              icon: XCircle,
                              tone: "danger",
                              onClick: () => setCancelingInvite(invite),
                            },
                          ]}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="flex items-center justify-between border-t border-gray-100 px-4 py-3 text-sm text-slate-600">
                <span>{pendingRangeLabel}</span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={!pendingCanPrev}
                    onClick={pendingPrev}
                    className="rounded-md px-3 py-1.5 disabled:text-gray-300 enabled:text-slate-700 enabled:hover:bg-gray-100"
                  >
                    Prev
                  </button>
                  <span className="rounded-md bg-brand-100 px-3 py-1.5 font-semibold text-brand-800">
                    {pendingPage}
                  </span>
                  <button
                    type="button"
                    disabled={!pendingCanNext}
                    onClick={pendingNext}
                    className="rounded-md px-3 py-1.5 disabled:text-gray-300 enabled:text-slate-700 enabled:hover:bg-gray-100"
                  >
                    Next
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      ) : activeTab === "invitations" ? (
        <div className="mt-6 overflow-hidden rounded-lg border border-gray-200 bg-white">
          {pendingInvites.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 py-16">
              <EmptyStateIllustration className="h-28 w-32" />
              <p className="text-sm text-gray-400">No data</p>
            </div>
          ) : (
            <>
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="bg-table-head">
                    <th className="px-4 py-3 text-xs font-semibold tracking-wide text-slate-700 uppercase">
                      Mobile number
                    </th>
                    <th className="px-4 py-3 text-xs font-semibold tracking-wide text-slate-700 uppercase">Role</th>
                    <th className="px-4 py-3 text-xs font-semibold tracking-wide text-slate-700 uppercase">Status</th>
                    <th className="px-4 py-3 text-xs font-semibold tracking-wide text-slate-700 uppercase">Timeline</th>
                    <th className="px-4 py-3 text-right text-xs font-semibold tracking-wide text-slate-700 uppercase">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {pagedAllInvites.map((invite) => (
                    <tr key={invite.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm text-brand-700">{invite.mobile}</td>
                      <td className="px-4 py-3 text-sm text-slate-700">{invite.role}</td>
                      <td className="px-4 py-3">
                        <Pill tone={invite.status === "Pending" ? "warning" : "neutral"}>{invite.status}</Pill>
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-400">
                        <p>Invited {invite.invitedAt}</p>
                        {invite.resentAt && <p>Resent {invite.resentAt}</p>}
                        {invite.cancelledAt && <p>Cancelled {invite.cancelledAt}</p>}
                      </td>
                      <td className="px-4 py-3 text-right">
                        {invite.status === "Cancelled" ? (
                          <RowActionsMenu
                            actions={[{ label: "Invite again", icon: Mail, onClick: () => handleReinvite(invite) }]}
                          />
                        ) : (
                          <RowActionsMenu
                            actions={[
                              { label: "Resend invite", icon: Send, onClick: () => handleResendInvite(invite.id) },
                              {
                                label: "Cancel invite",
                                icon: XCircle,
                                tone: "danger",
                                onClick: () => setCancelingInvite(invite),
                              },
                            ]}
                          />
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="flex items-center justify-between border-t border-gray-100 px-4 py-3 text-sm text-slate-600">
                <span>{invitationsRangeLabel}</span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={!invitationsCanPrev}
                    onClick={invitationsPrev}
                    className="rounded-md px-3 py-1.5 disabled:text-gray-300 enabled:text-slate-700 enabled:hover:bg-gray-100"
                  >
                    Prev
                  </button>
                  <span className="rounded-md bg-brand-100 px-3 py-1.5 font-semibold text-brand-800">
                    {invitationsPage}
                  </span>
                  <button
                    type="button"
                    disabled={!invitationsCanNext}
                    onClick={invitationsNext}
                    className="rounded-md px-3 py-1.5 disabled:text-gray-300 enabled:text-slate-700 enabled:hover:bg-gray-100"
                  >
                    Next
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      ) : activeTab === "roles" ? (
        <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
          {MEMBER_ROLES.map((role) => {
            const memberCount = members.filter((m) => m.role === role).length;
            return (
              <div key={role} className="flex flex-col gap-3 rounded-lg border border-gray-200 bg-white p-5">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-base font-bold text-slate-900">
                    <ShieldCheck className="h-4 w-4 text-brand-700" />
                    {role}
                  </span>
                  <Pill tone="neutral">
                    {memberCount} {memberCount === 1 ? "member" : "members"}
                  </Pill>
                </div>
                <p className="text-sm text-slate-600">{ROLE_DESCRIPTIONS[role]}</p>
                <ul className="flex list-disc flex-col gap-1.5 pl-5 text-sm text-slate-600">
                  {ROLE_PERMISSIONS[role].map((permission) => (
                    <li key={permission}>{permission}</li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      ) : (
        <>
          <div className="mt-6 flex justify-end">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search"
                className="h-10 w-56 rounded-md border border-gray-300 bg-white pl-9 pr-3 text-sm text-slate-700 focus:border-brand-600 focus:outline-none focus:ring-1 focus:ring-brand-600"
              />
            </div>
          </div>

          <div className="mt-4 overflow-hidden rounded-lg border border-gray-200 bg-white">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="bg-table-head">
                  <th className="px-4 py-3 text-xs font-semibold tracking-wide text-slate-700 uppercase">
                    Name
                  </th>
                  <th className="px-4 py-3 text-xs font-semibold tracking-wide text-slate-700 uppercase">
                    Mobile number
                  </th>
                  <th className="px-4 py-3 text-xs font-semibold tracking-wide text-slate-700 uppercase">
                    Email
                  </th>
                  <th className="px-4 py-3 text-xs font-semibold tracking-wide text-slate-700 uppercase">
                    Access info
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-semibold tracking-wide text-slate-700 uppercase">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {pagedMembers.map((member) => (
                  <tr key={member.email} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <Avatar initials={member.initials} className="bg-brand-100 text-brand-800" />
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium text-brand-700">{member.name}</span>
                          <Pill tone="neutral">{member.role}</Pill>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-brand-700">{member.mobile}</td>
                    <td className="px-4 py-3 text-sm text-brand-700">{member.email}</td>
                    <td className="px-4 py-3 text-sm text-brand-700">{member.accessInfo}</td>
                    <td className="px-4 py-3 text-right">
                      <RowActionsMenu
                        actions={[
                          { label: "Edit role", icon: Pencil, onClick: () => setEditingMember(member) },
                          {
                            label: "Remove member",
                            icon: Trash2,
                            tone: "danger",
                            onClick: () => setRemovingMember(member),
                          },
                        ]}
                      />
                    </td>
                  </tr>
                ))}
                {visibleMembers.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-10 text-center text-sm text-gray-400">
                      {members.length === 0
                        ? "No members left. Add a member to get started."
                        : `No members match “${search}”.`}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="mt-3 flex items-center justify-between text-sm text-slate-600">
            <span>{acceptedRangeLabel}</span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={!acceptedCanPrev}
                onClick={acceptedPrev}
                className="rounded-md px-3 py-1.5 disabled:text-gray-300 enabled:text-slate-700 enabled:hover:bg-gray-100"
              >
                Prev
              </button>
              <span className="rounded-md bg-brand-100 px-3 py-1.5 font-semibold text-brand-800">{acceptedPage}</span>
              <button
                type="button"
                disabled={!acceptedCanNext}
                onClick={acceptedNext}
                className="rounded-md px-3 py-1.5 disabled:text-gray-300 enabled:text-slate-700 enabled:hover:bg-gray-100"
              >
                Next
              </button>
            </div>
          </div>
        </>
      )}

      {showModal && (
        <AddMemberModal
          onCancel={() => setShowModal(false)}
          onSave={(invite) => {
            setPendingInvites((prev) => [
              ...prev,
              {
                ...invite,
                id: `${invite.mobile}-${Date.now()}`,
                invitedAt: formatTimestamp(),
                resentAt: null,
                status: "Pending",
                cancelledAt: null,
              },
            ]);
            setActiveTab("pending");
            setShowModal(false);
          }}
        />
      )}

      {editingMember && (
        <EditRoleModal member={editingMember} onCancel={() => setEditingMember(null)} onSave={handleSaveRole} />
      )}

      {removingMember && (
        <ConfirmDialog
          title={`Remove ${removingMember.name}?`}
          message="This member will lose access to all books immediately. This action cannot be undone."
          confirmLabel="Remove"
          onConfirm={handleRemoveMember}
          onCancel={() => setRemovingMember(null)}
        />
      )}

      {cancelingInvite && (
        <ConfirmDialog
          title="Cancel this invite?"
          message={`The invite sent to ${cancelingInvite.mobile} will be withdrawn.`}
          confirmLabel="Cancel invite"
          onConfirm={handleCancelInvite}
          onCancel={() => setCancelingInvite(null)}
        />
      )}
    </div>
  );
}
