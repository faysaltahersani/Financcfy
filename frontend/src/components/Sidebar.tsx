"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowLeftRight,
  BarChart3,
  BookOpen,
  ChevronRight,
  Folder,
  Landmark,
  LayoutGrid,
  Package,
  PieChart,
  Settings,
  ShoppingBag,
  UploadCloud,
  UserRound,
  Users,
  UsersRound,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import LiveClock from "@/components/LiveClock";

type NavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  hasSubmenu?: boolean;
  subItems?: { label: string; href: string }[];
};

export const NAV_ITEMS: NavItem[] = [
  { label: "Dashboard", href: "/", icon: LayoutGrid },
  { label: "Transactions", href: "/transactions", icon: ArrowLeftRight },
  { label: "Chart of accounts", href: "/chart-of-accounts", icon: Landmark },
  { label: "Journal", href: "/journal", icon: BookOpen },
  { label: "Banking", href: "/banking", icon: Wallet },
  { label: "Projects", href: "/projects", icon: Folder },
  { label: "Customers", href: "/customers", icon: UserRound },
  { label: "Sales", href: "/sales", icon: BarChart3 },
  { label: "Suppliers", href: "/suppliers", icon: Users },
  { label: "Purchases", href: "/purchases", icon: ShoppingBag },
  { label: "Products/services", href: "/products-services", icon: Package },
  {
    label: "Reports",
    href: "/reports",
    icon: PieChart,
    hasSubmenu: true,
    subItems: [
      { label: "Transaction", href: "/reports" },
      { label: "Customer", href: "/reports/customer" },
      { label: "Supplier", href: "/reports/supplier" },
      { label: "Accounting", href: "/reports/accounting" },
      { label: "Sales", href: "/reports/sales" },
    ],
  },
  { label: "Members", href: "/members", icon: UsersRound },
  { label: "Settings", href: "/settings", icon: Settings },
  { label: "Add bulk entry", href: "/add-bulk-entry", icon: UploadCloud },
];

export default function Sidebar({ collapsed }: { collapsed: boolean }) {
  const pathname = usePathname();

  return (
    <aside
      className={`flex h-full shrink-0 flex-col bg-brand-900 transition-[width] duration-200 ${
        collapsed ? "w-[72px]" : "w-60"
      }`}
    >
      <nav data-tour="sidebar-nav" className="flex-1 overflow-y-auto px-3 py-4">
        <ul className="space-y-1">
          {NAV_ITEMS.map(({ label, href, icon: Icon, hasSubmenu, subItems }) => {
            const isActive = href === "/" ? pathname === "/" : pathname.startsWith(href);
            return (
              <li key={label}>
                <Link
                  href={href}
                  title={collapsed ? label : undefined}
                  aria-current={isActive ? "page" : undefined}
                  className={`flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors ${
                    collapsed ? "justify-center" : ""
                  } ${
                    isActive
                      ? "bg-brand-700 text-white"
                      : "text-brand-muted hover:bg-brand-800 hover:text-white"
                  }`}
                >
                  <Icon className="h-[18px] w-[18px] shrink-0" strokeWidth={2} />
                  {!collapsed && <span className="truncate">{label}</span>}
                  {!collapsed && hasSubmenu && (
                    <ChevronRight className="ml-auto h-4 w-4 shrink-0 opacity-70" />
                  )}
                </Link>

                {!collapsed && isActive && subItems && (
                  <ul className="mt-1 ml-[19px] space-y-0.5 border-l border-dashed border-white/20 pl-4">
                    {subItems.map((sub) => {
                      const isSubActive = pathname === sub.href;
                      return (
                        <li key={sub.href}>
                          <Link
                            href={sub.href}
                            aria-current={isSubActive ? "page" : undefined}
                            className={`block truncate rounded-md px-2 py-1.5 text-sm transition-colors ${
                              isSubActive
                                ? "font-semibold text-white"
                                : "text-brand-muted hover:text-white"
                            }`}
                          >
                            {sub.label}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
      </nav>

      {!collapsed && (
        <div className="border-t border-white/10 px-5 py-4">
          <LiveClock />
        </div>
      )}
    </aside>
  );
}
