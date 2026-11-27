import LoanRequestDetailClient from "./LoanRequestDetailClient";


export default async function LoanRequestPage({
  params
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params;
  return <LoanRequestDetailClient id={id} />;
}
