"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Landmark, Loader2, Plus } from "lucide-react";
import { useAuth } from "@/components/auth/AuthContext";
import TopBar, { CashBookSwitcherButton } from "@/components/TopBar";
import Sidebar from "@/components/Sidebar";
import DashboardGreeting from "@/components/dashboard/DashboardGreeting";
import DashboardTour from "@/components/dashboard/DashboardTour";
import { CashBookProvider, useCashBooks } from "@/components/dashboard/CashBookContext";
import { getCashBook } from "@/components/transactions/data";
import { SuppliersProvider } from "@/components/suppliers/data";
import { CustomersProvider } from "@/components/customers/data";
import { BulkEntriesProvider } from "@/components/transactions/bulkEntriesLog";
import { ProjectsProvider } from "@/components/projects/data";
import { ChartOfAccountsProvider } from "@/components/chart-of-accounts/data";
import { JournalProvider } from "@/components/journal/data";
import { DeliveryMethodsProvider } from "@/components/settings/deliveryMethods";
import { TaxesProvider } from "@/components/settings/taxes";
import { CurrenciesProvider } from "@/components/settings/currencies";

function AddCashBookButton() {
  const { openModal } = useCashBooks();
  return (
    <button
      type="button"
      data-tour="add-cash-book"
      onClick={openModal}
      className="flex items-center gap-1.5 rounded-md bg-brand-900 px-4 py-2 text-sm font-medium text-white hover:bg-brand-800"
    >
      <Plus className="h-4 w-4" />
      Add new cash book
    </button>
  );
}

function ShellBody({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [tourOpen, setTourOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading } = useAuth();
  const isDashboardHome = pathname === "/";
  const bookMatch = pathname.match(/^\/transactions\/([^/]+)$/);
  const scopedBook = bookMatch ? getCashBook(bookMatch[1]) : null;

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [loading, user, router]);

  // Nothing rendered while we don't yet know if the session cookie is
  // valid, or once we do know it isn't (about to redirect) -- avoids a
  // flash of dashboard content the user was never actually allowed to see.
  if (loading || !user) {
    return (
      <div className="flex h-full items-center justify-center bg-white">
        <Loader2 className="h-6 w-6 animate-spin text-brand-700" />
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      <TopBar
        variant="full"
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((v) => !v)}
        leftContent={
          isDashboardHome ? (
            <DashboardGreeting />
          ) : scopedBook ? (
            <>
              <CashBookSwitcherButton icon={Landmark} label={scopedBook.name} />
              <span className="rounded-md bg-brand-900 px-3 py-1.5 text-xs font-semibold text-white">Admin</span>
            </>
          ) : undefined
        }
        showTakeATour={isDashboardHome}
        onTakeATour={() => setTourOpen(true)}
        rightExtra={isDashboardHome ? <AddCashBookButton /> : undefined}
      />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar collapsed={collapsed} />
        <main className="flex flex-1 flex-col overflow-y-auto bg-white">{children}</main>
      </div>
      {isDashboardHome && <DashboardTour open={tourOpen} onClose={() => setTourOpen(false)} />}
    </div>
  );
}

export default function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <CashBookProvider>
      <SuppliersProvider>
        <CustomersProvider>
          <BulkEntriesProvider>
            <ProjectsProvider>
              <ChartOfAccountsProvider>
                <JournalProvider>
                  <DeliveryMethodsProvider>
                    <TaxesProvider>
                      <CurrenciesProvider>
                        <ShellBody>{children}</ShellBody>
                      </CurrenciesProvider>
                    </TaxesProvider>
                  </DeliveryMethodsProvider>
                </JournalProvider>
              </ChartOfAccountsProvider>
            </ProjectsProvider>
          </BulkEntriesProvider>
        </CustomersProvider>
      </SuppliersProvider>
    </CashBookProvider>
  );
}
