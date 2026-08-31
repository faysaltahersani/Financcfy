import TransactionsPage from "@/components/transactions/TransactionsPage";

export default async function Page(props: PageProps<"/transactions/[book]">) {
  const { book } = await props.params;

  return <TransactionsPage bookSlug={book} />;
}
