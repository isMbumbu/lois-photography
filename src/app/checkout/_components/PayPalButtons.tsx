"use client";

import { useEffect, useRef } from "react";
import { Loader2 } from "lucide-react";
import { usePayPalSdk, type PayPalButtonOptions } from "./usePayPalSdk";

type Props = Pick<PayPalButtonOptions, "createOrder" | "onApprove" | "onCancel" | "onError">;

/** Renders PayPal's own buttons (PayPal account or debit/credit card). */
const PayPalButtons = ({ createOrder, onApprove, onCancel, onError }: Props) => {
  const { ready, error } = usePayPalSdk(true);
  const containerRef = useRef<HTMLDivElement | null>(null);
  // Keep the latest callbacks without re-rendering PayPal's iframe on every keystroke
  const callbacks = useRef({ createOrder, onApprove, onCancel, onError });
  useEffect(() => {
    callbacks.current = { createOrder, onApprove, onCancel, onError };
  });

  useEffect(() => {
    if (!ready || !window.paypal || !containerRef.current) return;
    const container = containerRef.current;
    container.innerHTML = "";
    const buttons = window.paypal.Buttons({
      style: { layout: "vertical", color: "gold", shape: "rect", label: "pay" },
      createOrder: () => callbacks.current.createOrder(),
      onApprove: (data) => callbacks.current.onApprove(data),
      onCancel: () => callbacks.current.onCancel(),
      onError: (err) => callbacks.current.onError(err),
    });
    buttons.render(container).catch((err) => callbacks.current.onError(err));
    return () => {
      buttons.close?.();
      container.innerHTML = "";
    };
  }, [ready]);

  if (error) return <p className="co-field-error">{error}</p>;

  return (
    <div className="co-paypal">
      {!ready && (
        <p className="co-note co-inline">
          <Loader2 size={14} className="animate-spin" aria-hidden="true" /> Loading PayPal…
        </p>
      )}
      <div ref={containerRef} />
    </div>
  );
};

export default PayPalButtons;
