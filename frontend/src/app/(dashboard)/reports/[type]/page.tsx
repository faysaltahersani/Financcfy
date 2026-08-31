import CustomerReportsPage from "@/components/reports/CustomerReportsPage";
import SupplierReportsPage from "@/components/reports/SupplierReportsPage";
import AccountingReportsPage from "@/components/reports/AccountingReportsPage";
import SalesReportsPage from "@/components/reports/SalesReportsPage";

function titleCase(slug: string) {
  return slug.charAt(0).toUpperCase() + slug.slice(1);
}

export default async function Page(props: PageProps<"/reports/[type]">) {
  const { type } = await props.params;

  switch (type) {
    case "customer":
      return <CustomerReportsPage />;
    case "supplier":
      return <SupplierReportsPage />;
    case "accounting":
      return <AccountingReportsPage />;
    case "sales":
      return <SalesReportsPage />;
    default:
      return (
        <div className="flex flex-1 flex-col px-8 py-6">
          <h1 className="text-2xl font-bold text-brand-700">{titleCase(type)} reports</h1>
          <div className="mt-5 flex flex-1 items-center justify-center rounded-lg border border-dashed border-gray-300 bg-white py-24 text-center">
            <p className="text-sm text-gray-400">
              {titleCase(type)} reports aren&apos;t wired up in this preview yet.
            </p>
          </div>
        </div>
      );
  }
}
