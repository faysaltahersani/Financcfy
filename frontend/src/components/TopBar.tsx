"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bell,
  Briefcase,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Globe,
  Grid3x3,
  Lightbulb,
  LogOut,
  TrendingUp,
  type LucideIcon,
} from "lucide-react";
import { useOptionalCashBooks } from "@/components/dashboard/CashBookContext";
import { useAuth } from "@/components/auth/AuthContext";

type NotificationItem = {
  id: string;
  title: string;
  detail: string;
  time: string;
  read: boolean;
};

type TopBarProps = {
  /** "full" shows the logo + sidebar-collapse toggle (dashboard shell).
   * "minimal" is for chrome-less flows (e.g. the import wizard) that have
   * no sidebar to collapse. */
  variant?: "full" | "minimal";
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  /** Replaces the default org-switcher + Admin badge block (e.g. the
   * Dashboard's "Hello, ..." greeting). */
  leftContent?: React.ReactNode;
  /** Shows the lightbulb "Take a tour" link before the EN pill. */
  showTakeATour?: boolean;
  /** Called when "Take a tour" is clicked. Only relevant when showTakeATour is true. */
  onTakeATour?: () => void;
  /** Extra action rendered after "Take a tour", before the EN pill (e.g.
   * Dashboard's "Add new cash book" button). */
  rightExtra?: React.ReactNode;
};

/**
 * Org/cash-book switcher button. Used both as TopBar's default `leftContent`
 * (Briefcase icon) and as AppShell's `/transactions/[slug]`-scoped button
 * (Landmark icon) -- both render the identical dropdown so switching cash
 * books behaves the same everywhere the affordance appears.
 */
export function CashBookSwitcherButton({ icon: Icon, label }: { icon: LucideIcon; label: string }) {
  const cashBookCtx = useOptionalCashBooks();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 rounded-md border border-gray-300 px-3 py-2 text-sm text-slate-700 transition-colors hover:bg-gray-50"
      >
        <Icon className="h-4 w-4 text-brand-700" />
        <span className="max-w-[160px] truncate font-medium">{label}</span>
        <ChevronDown className="h-4 w-4 text-gray-400" />
      </button>

      {open && (
        <>
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-10 cursor-default"
          />
          <div className="absolute left-0 z-20 mt-1 w-64 overflow-hidden rounded-md border border-gray-200 bg-white py-1 shadow-lg">
            {cashBookCtx && cashBookCtx.cashBooks.length > 0 ? (
              cashBookCtx.cashBooks.map((book) => (
                <button
                  key={book.name}
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    router.push(book.slug ? `/transactions/${book.slug}` : "/transactions");
                  }}
                  className="block w-full truncate px-3 py-2 text-left text-sm text-slate-700 hover:bg-gray-50"
                >
                  {book.name}
                </button>
              ))
            ) : (
              <span className="block px-3 py-2 text-left text-sm text-gray-400">No cash books available.</span>
            )}
          </div>
        </>
      )}
    </div>
  );
}

function NotificationsMenu() {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="relative">
      <button
        type="button"
        data-tour="notifications"
        onClick={() => setOpen((v) => !v)}
        aria-label="Notifications"
        className="relative flex h-8 w-8 items-center justify-center rounded-full bg-brand-700 text-white transition-colors hover:bg-brand-800"
      >
        <Bell className="h-4 w-4" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-0.5 text-[10px] font-bold leading-none text-white">
            {unreadCount}
          </span>
        )}
      </button>

      {open && (
        <>
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-10 cursor-default"
          />
          <div className="absolute right-0 z-20 mt-1 w-80 overflow-hidden rounded-md border border-gray-200 bg-white shadow-lg">
            <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3">
              <p className="text-sm font-semibold text-slate-900">Notifications</p>
              {notifications.length > 0 && (
                <div className="flex items-center gap-3">
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={() => setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))}
                      className="text-xs font-medium text-brand-700 hover:underline"
                    >
                      Mark all as read
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setNotifications([])}
                    className="text-xs font-medium text-slate-400 hover:text-slate-600 hover:underline"
                  >
                    Clear all
                  </button>
                </div>
              )}
            </div>
            {notifications.length === 0 ? (
              <p className="px-4 py-6 text-center text-sm text-slate-400">You&apos;re all caught up.</p>
            ) : (
              <ul className="max-h-80 divide-y divide-gray-100 overflow-y-auto">
                {notifications.map((n) => (
                  <li key={n.id}>
                    <button
                      type="button"
                      onClick={() =>
                        setNotifications((prev) => prev.map((x) => (x.id === n.id ? { ...x, read: true } : x)))
                      }
                      className="flex w-full items-start gap-2.5 px-4 py-3 text-left hover:bg-gray-50"
                    >
                      <span
                        className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${n.read ? "bg-transparent" : "bg-brand-600"}`}
                      />
                      <span className="min-w-0">
                        <span className={`block text-sm ${n.read ? "text-slate-500" : "font-semibold text-slate-900"}`}>
                          {n.title}
                        </span>
                        <span className="mt-0.5 block truncate text-xs text-slate-400">{n.detail}</span>
                        <span className="mt-0.5 block text-[11px] text-slate-300">{n.time}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}
    </div>
  );
}

function LanguageMenu() {
  const [open, setOpen] = useState(false);
  const [showBnNote, setShowBnNote] = useState(false);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1 rounded-md bg-gray-100 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-gray-200"
      >
        <Globe className="h-3.5 w-3.5" />
        EN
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
            <button
              type="button"
              onClick={() => {
                setShowBnNote(false);
                setOpen(false);
              }}
              className="flex w-full items-center justify-between px-4 py-2 text-left text-sm font-medium text-slate-700 hover:bg-gray-50"
            >
              English
              <Check className="h-4 w-4 text-brand-700" />
            </button>
            <button
              type="button"
              onClick={() => setShowBnNote(true)}
              className="flex w-full items-center justify-between px-4 py-2 text-left text-sm text-slate-700 hover:bg-gray-50"
            >
              বাংলা (Bangla)
            </button>
            {showBnNote && (
              <p className="border-t border-gray-100 px-4 py-2 text-xs text-slate-400">
                Bangla isn&apos;t wired up in this preview yet — staying on English.
              </p>
            )}
          </div>
        </>
      )}
    </div>
  );
}

function AccountMenu() {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const { user, logout } = useAuth();
  const initials =
    user?.name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "?";

  const handleLogout = async () => {
    setOpen(false);
    await logout();
    router.replace("/login");
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1.5 rounded-full py-0.5 pl-0.5 pr-1.5 transition-colors hover:bg-gray-50"
        aria-label="Account menu"
      >
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-100 text-xs font-semibold text-brand-800">
          {initials}
        </span>
        <ChevronDown className="h-4 w-4 text-gray-400" />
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
            {user && (
              <div className="border-b border-gray-100 px-4 py-2">
                <p className="truncate text-sm font-medium text-slate-900">{user.name}</p>
                <p className="truncate text-xs text-gray-400">{user.email}</p>
              </div>
            )}
            <Link
              href="/settings"
              onClick={() => setOpen(false)}
              className="block w-full px-4 py-2 text-left text-sm text-slate-700 hover:bg-gray-50"
            >
              Settings
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-rose-600 hover:bg-rose-50"
            >
              <LogOut className="h-3.5 w-3.5" />
              Log out
            </button>
          </div>
        </>
      )}
    </div>
  );
}

function AppsMenu() {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Apps"
        className="flex h-8 w-8 items-center justify-center rounded-md text-brand-900 transition-colors hover:bg-gray-50"
      >
        <Grid3x3 className="h-5 w-5" />
      </button>

      {open && (
        <>
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-10 cursor-default"
          />
          <div className="absolute right-0 z-20 mt-1 w-64 rounded-md border border-gray-200 bg-white p-4 shadow-lg">
            <p className="text-sm font-semibold text-slate-900">Apps</p>
            <p className="mt-1 text-sm text-slate-400">Apps aren&apos;t wired up in this preview yet.</p>
          </div>
        </>
      )}
    </div>
  );
}

export default function TopBar({
  variant = "full",
  collapsed = false,
  onToggleCollapse,
  leftContent,
  showTakeATour = false,
  onTakeATour,
  rightExtra,
}: TopBarProps) {
  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b border-gray-200 bg-white pl-5 pr-6">
      <div className="flex items-center gap-4">
        {variant === "full" && (
          <>
            <div className="flex items-center gap-2">
              <TrendingUp className="h-6 w-6 text-brand-700" strokeWidth={2.5} />
              <span className="text-xl font-bold tracking-tight text-slate-900">Financcfy</span>
            </div>

            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              aria-pressed={collapsed}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-gray-300 text-brand-700 transition-colors hover:bg-gray-50"
            >
              {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
            </button>
          </>
        )}

        {leftContent ?? (
          <>
            <CashBookSwitcherButton icon={Briefcase} label="Md Tanzil Ul Raheem" />

            <span className="rounded-md bg-brand-900 px-3 py-1.5 text-xs font-semibold text-white">
              Admin
            </span>
          </>
        )}
      </div>

      <div className="flex items-center gap-3">
        {showTakeATour && (
          <button
            type="button"
            onClick={onTakeATour}
            className="mr-1 flex items-center gap-1.5 text-sm font-medium text-brand-700 hover:text-brand-800"
          >
            <Lightbulb className="h-4 w-4" />
            Take a tour
          </button>
        )}

        {rightExtra}

        <LanguageMenu />

        <NotificationsMenu />

        <AccountMenu />

        <AppsMenu />
      </div>
    </header>
  );
}
