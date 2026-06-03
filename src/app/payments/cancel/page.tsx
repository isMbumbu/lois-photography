import { Suspense } from "react";
import PaymentsCancelClient from "./CancelClient";

const PaymentsCancelPage = () => (
  <Suspense fallback={<div style={{ minHeight: "100svh", background: "#060608" }} />}>
    <PaymentsCancelClient />
  </Suspense>
);

export default PaymentsCancelPage;
