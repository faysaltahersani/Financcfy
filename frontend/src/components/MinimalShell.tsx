import TopBar from "@/components/TopBar";

/** Chrome for full-width flows that step outside the dashboard sidebar,
 * e.g. the bank-data import wizard. */
export default function MinimalShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-full flex-col">
      <TopBar variant="minimal" />
      <main className="flex flex-1 flex-col overflow-y-auto bg-gray-50">{children}</main>
    </div>
  );
}
