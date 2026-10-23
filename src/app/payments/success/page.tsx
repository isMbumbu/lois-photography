import { Suspense } from "react";
import PaymentsSuccessClient from "./SuccessClient";

const PaymentsSuccessPage = () => (
  <Suspense fallback={<div style={{ minHeight: "100svh", background: "var(--background)" }} />}>
    <PaymentsSuccessClient />
  </Suspense>
);

export default PaymentsSuccessPage;
