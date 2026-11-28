"use client";

import { useEffect, useState } from "react";

type PayPalButtonsInstance = {
  render: (container: HTMLElement) => Promise<void>;
  close?: () => void;
};

export type PayPalButtonOptions = {
  createOrder: () => Promise<string>;
  onApprove: (data: { orderID?: string }) => Promise<void>;
  onCancel: () => void;
  onError: (error: unknown) => void;
  style?: Record<string, string>;
};

declare global {
  interface Window {
    paypal?: { Buttons: (options: PayPalButtonOptions) => PayPalButtonsInstance };
  }
}

/** Loads the PayPal JS SDK once `enabled` is true. The client ID comes from the API. */
export const usePayPalSdk = (enabled: boolean) => {
  const [ready, setReady] = useState(typeof window !== "undefined" && Boolean(window.paypal));
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!enabled || ready) return;
    let alive = true;

    (async () => {
      try {
        const response = await fetch("/paypal/config");
        const config = await response.json().catch(() => null) as { client_id?: string } | null;
        if (!response.ok || !config?.client_id) throw new Error("PayPal is not available right now.");

        const src = `https://www.paypal.com/sdk/js?client-id=${encodeURIComponent(config.client_id)}&currency=USD&intent=capture`;
        let script = document.querySelector<HTMLScriptElement>(`script[src="${src}"]`);
        if (!script) {
          script = document.createElement("script");
          script.src = src;
          script.async = true;
          document.head.appendChild(script);
        }
        await new Promise<void>((resolve, reject) => {
          if (window.paypal) return resolve();
          script!.addEventListener("load", () => resolve(), { once: true });
          script!.addEventListener("error", () => reject(new Error("PayPal could not load. Check your connection and try again.")), { once: true });
        });
        if (alive) {
          setReady(Boolean(window.paypal));
          setError(null);
        }
      } catch (err) {
        if (alive) setError(err instanceof Error ? err.message : "PayPal could not load.");
      }
    })();

    return () => { alive = false; };
  }, [enabled, ready]);

  return { ready, error };
};
