import { Suspense } from "react";
import PaymentsCancelClient from "./CancelClient";

const PaymentsCancelPage = () => (
  <Suspense fallback={<div style={{ minHeight: "100svh", background: "var(--background)" }} />}>
    <PaymentsCancelClient />
  </Suspense>
);

export default PaymentsCancelPage;
