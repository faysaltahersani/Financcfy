import SupplierDetailPage from "@/components/suppliers/SupplierDetailPage";

export default async function Page(props: PageProps<"/suppliers/[supplier]">) {
  const { supplier } = await props.params;

  return <SupplierDetailPage supplierSlug={supplier} />;
}
