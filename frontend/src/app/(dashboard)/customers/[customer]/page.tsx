import CustomerDetailPage from "@/components/customers/CustomerDetailPage";

export default async function Page(props: PageProps<"/customers/[customer]">) {
  const { customer } = await props.params;

  return <CustomerDetailPage customerSlug={customer} />;
}
