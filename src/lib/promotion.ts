"use client";

import { useEffect, useState } from "react";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "https://api.isoi-photography.co.ke";

/** A store-wide sale. The API decides when it runs and applies it to every order. */
export interface Promotion {
  percent: number;
  label: string;
  headline: string;
  starts_at: string;
  ends_at: string;
}

let request: Promise<Promotion | null> | null = null;

/** One request per page load, shared by every component. No sale on any error, as the API would charge full price. */
export const fetchPromotion = () => {
  if (!request) {
    request = fetch(`${API_BASE}/promotions/current`)
      .then((response) => (response.ok ? response.json() : null))
      .then((payload) => {
        const promo = payload?.promotion;
        if (!promo || !(Number(promo.percent) > 0)) return null;
        // Hide it the moment it ends, even on a page left open overnight
        if (Date.now() >= new Date(promo.ends_at).getTime()) return null;
        return { ...promo, percent: Number(promo.percent) } as Promotion;
      })
      .catch(() => {
        request = null;
        return null;
      });
  }
  return request;
};

export const usePromotion = () => {
  const [promo, setPromo] = useState<Promotion | null>(null);
  useEffect(() => {
    let alive = true;
    fetchPromotion().then((value) => alive && setPromo(value));
    return () => { alive = false; };
  }, []);
  return promo;
};

/**
 * Sale price. Mirrors Promotion::apply in the API exactly: KES rounds to whole
 * shillings (what M-Pesa charges), other currencies to cents.
 */
export const applyDiscount = (amount: number, promo: Promotion | null, currency = "KES") => {
  if (!promo || !(amount > 0)) return amount;
  const discounted = (amount * (100 - promo.percent)) / 100;
  return currency.toUpperCase() === "KES" ? Math.round(discounted) : Math.round(discounted * 100) / 100;
};

export const percentLabel = (promo: Promotion) => `${Number(promo.percent.toFixed(2))}% off`;

/** "31 December": the last day of the sale, in Nairobi time (the end is exclusive). */
export const lastDayLabel = (promo: Promotion) =>
  new Date(new Date(promo.ends_at).getTime() - 1).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    timeZone: "Africa/Nairobi",
  });

export interface PromoPoster {
  src: string;
  width: number;
  height: number;
  alt: string;
}

// Campaign artwork, keyed by the promotion's end date (so starting a sale early keeps its poster).
// A sale without a poster gets text only.
const POSTERS: Record<string, PromoPoster> = {
  "2027-01-01T00:00:00+03:00": {
    src: "/promo/december-2026-poster.jpg",
    width: 1600,
    height: 2000,
    alt: "A little something for December: 15% off all prints, December only. Isoi Photography.",
  },
};

export const posterFor = (promo: Promotion | null): PromoPoster | null =>
  (promo && POSTERS[promo.ends_at]) || null;

/** Whole days left, counting today. 1 on the last day. */
export const daysLeft = (promo: Promotion, now = Date.now()) =>
  Math.max(1, Math.ceil((new Date(promo.ends_at).getTime() - now) / 86_400_000));
