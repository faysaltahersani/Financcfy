import AccountHistoryPage from "@/components/chart-of-accounts/AccountHistoryPage";

export default async function Page(props: PageProps<"/chart-of-accounts/[account]">) {
  const { account } = await props.params;

  return <AccountHistoryPage accountId={account} />;
}
