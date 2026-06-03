import { Suspense } from "react";
import PaymentsSuccessClient from "./SuccessClient";

const PaymentsSuccessPage = () => (
  <Suspense fallback={<div style={{ minHeight: "100svh", background: "#060608" }} />}>
    <PaymentsSuccessClient />
  </Suspense>
);

export default PaymentsSuccessPage;
