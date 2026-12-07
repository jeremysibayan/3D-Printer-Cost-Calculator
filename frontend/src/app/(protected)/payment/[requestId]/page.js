import PaymentPage from "../../../../components/pages/PaymentPage";

export default async function Page({ params }) {
  const { requestId } = await params;

  return <PaymentPage requestId={requestId} />;
}