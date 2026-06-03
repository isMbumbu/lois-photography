"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  Check,
  ChevronLeft,
  CreditCard,
  Loader2,
  Smartphone,
  WalletCards,
} from "lucide-react";
import {
  ApiRequestError,
  createOrder,
  fetchPhoto,
  fetchPhotos,
  getImageUrl,
} from "@/services/api";
import { fetchCurrentCustomer } from "@/services/customers";

type FinishType = "canvas" | "frame";
type CheckoutMode = "guest" | "account";
type PaymentMethod = "daraja" | "stripe" | "paypal";

interface PhotoSize {
  key: string;
  label: string;
  description?: string;
  price?: string | number | null;
  recommended?: boolean;
}

interface CheckoutPhoto {
  id: string | number;
  title: string;
  description?: string;
  category?: string;
  url?: string;
  src?: string;
  image_url?: string;
  price?: string | number;
  amount?: string | number;
  currency?: string;
  canvas_price?: string | number;
  frame_price?: string | number;
  sizes?: PhotoSize[];
  is_for_sale?: boolean | number;
  quantity_available?: number;
}

interface CheckoutStatus {
  kind: "success" | "warning" | "error";
  title: string;
  body: string;
  orderId?: string;
}

const getStringField = (payload: unknown, keys: string[]) => {
  if (!payload || typeof payload !== "object") return undefined;

  const record = payload as Record<string, unknown>;

  for (const key of keys) {
    const value = record[key];
    if (typeof value === "string" && value.trim()) return value;
  }

  return undefined;
};

const getNestedStringField = (payload: unknown, path: string[]) => {
  let current = payload;

  for (const key of path) {
    if (!current || typeof current !== "object") return undefined;
    current = (current as Record<string, unknown>)[key];
  }

  return typeof current === "string" && current.trim() ? current : undefined;
};

const getPaypalRedirectUrl = (payload: unknown) => (
  getStringField(payload, [
    "paypal_url",
    "paypal_approval_url",
    "approval_url",
    "approvalUrl",
    "payment_url",
    "paymentUrl",
    "redirect_url",
    "redirectUrl",
    "checkout_url",
    "checkoutUrl",
  ]) ||
  getNestedStringField(payload, ["paypal", "approval_url"]) ||
  getNestedStringField(payload, ["paypal", "redirect_url"]) ||
  getNestedStringField(payload, ["payment", "approval_url"]) ||
  getNestedStringField(payload, ["payment", "redirect_url"])
);

const getStripeRedirectUrl = (payload: unknown) => (
  getStringField(payload, [
    "stripe_url",
    "stripeUrl",
    "checkout_url",
    "checkoutUrl",
    "payment_url",
    "paymentUrl",
  ]) ||
  getNestedStringField(payload, ["stripe_session", "url"])
);

const getPaymentRedirectUrl = (payload: unknown) => (
  getStripeRedirectUrl(payload) || getPaypalRedirectUrl(payload)
);

const parseMoney = (value: string | number | null | undefined) => {
  const amount = Number(value);
  return Number.isFinite(amount) && amount > 0 ? amount : 0;
};

const hasSizePrice = (size: PhotoSize) => (
  size.price !== null && size.price !== undefined && Number.isFinite(Number(size.price))
);

const getDefaultSize = (sizes: PhotoSize[] | undefined) => {
  const pricedSizes = (sizes || []).filter(hasSizePrice);
  return pricedSizes.find((size) => size.recommended) || pricedSizes[0] || null;
};

const formatMoney = (amount: number, currency: string) => (
  `${currency} ${amount.toLocaleString(undefined, {
    maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
  })}`
);

const getPhotoUrl = (photo: CheckoutPhoto) => (
  photo.url || photo.src || getImageUrl(photo.image_url || "")
);

const normalizePhotoResponse = (payload: unknown): CheckoutPhoto | null => {
  if (!payload || typeof payload !== "object") return null;

  const record = payload as Record<string, unknown>;
  const nested = record.photo || record.data;

  if (nested && typeof nested === "object" && !Array.isArray(nested)) {
    return nested as CheckoutPhoto;
  }

  return record as unknown as CheckoutPhoto;
};

/* ─── Image Protection Overlay ────────────────────────────────────────────── */
const ProtectedImage = ({
  src,
  alt,
}: {
  src: string;
  alt: string;
}) => (
  <div className="protected-image-wrapper">
    <Image
      src={src}
      alt={alt}
      fill
      priority
      unoptimized
      draggable={false}
      sizes="(max-width: 1023px) 100vw, 58vw"
      className="object-contain p-6"
      onContextMenu={(e) => e.preventDefault()}
    />
    {/* Invisible interaction-blocking overlay */}
    <div
      aria-hidden="true"
      className="image-shield"
      onContextMenu={(e) => e.preventDefault()}
      onDragStart={(e) => e.preventDefault()}
    />
  </div>
);

/* ─── Step Label ───────────────────────────────────────────────────────────── */
const StepLabel = ({ n, title }: { n: string; title: string }) => (
  <div className="step-header">
    <span className="step-number">{n}</span>
    <h2 className="step-title">{title}</h2>
  </div>
);

/* ─── Main Content ─────────────────────────────────────────────────────────── */
const CheckoutContent = () => {
  const searchParams = useSearchParams();
  const photoId = searchParams.get("photo_id");

  const [photo, setPhoto] = useState<CheckoutPhoto | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedSize, setSelectedSize] = useState<PhotoSize | null>(null);
  const [selectedFinish, setSelectedFinish] = useState<FinishType>("canvas");
  const [checkoutMode, setCheckoutMode] = useState<CheckoutMode>("guest");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("paypal");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [accountCustomer, setAccountCustomer] = useState<Record<string, unknown> | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<CheckoutStatus | null>(null);
  const router = useRouter();

  useEffect(() => {
    const loadPhoto = async () => {
      try {
        if (!photoId) {
          setPhoto(null);
          setSelectedSize(null);
          return;
        }

        let selected: CheckoutPhoto | null = null;

        try {
          selected = normalizePhotoResponse(await fetchPhoto(photoId));
        } catch (singlePhotoError) {
          console.warn("Single photo fetch failed, falling back to gallery list:", singlePhotoError);
        }

        if (!selected) {
          const photos = await fetchPhotos() as CheckoutPhoto[];
          selected = photos.find((item) => String(item.id) === String(photoId)) || null;
        }

        setPhoto(selected || null);
        setSelectedSize(getDefaultSize(selected?.sizes));
      } catch (error) {
        console.error("Checkout photo fetch error:", error);
      } finally {
        setLoading(false);
      }
    };
    loadPhoto();
  }, [photoId]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const token = window.localStorage.getItem("authToken");
    const authenticated = Boolean(token);
    setIsLoggedIn(authenticated);

    if (!authenticated) return;

    const loadAccountCustomer = async () => {
      try {
        const result = await fetchCurrentCustomer();
        const customer = result.customer || null;
        setAccountCustomer(customer);

        if (customer?.email) {
          setCustomerEmail(String(customer.email ?? ""));
        }
        if (customer?.phone) {
          setCustomerPhone(String(customer.phone ?? ""));
        }

        setCheckoutMode("account");
      } catch (error) {
        console.warn("Unable to load checkout account customer:", error);
        window.localStorage.removeItem("authToken");
        setIsLoggedIn(false);
        setAccountCustomer(null);
      }
    };

    loadAccountCustomer();
  }, []);

  useEffect(() => {
    if (checkoutMode !== "account" || !isLoggedIn || accountCustomer) return;

    const loadAccountCustomer = async () => {
      try {
        const result = await fetchCurrentCustomer();
        const customer = result.customer || null;
        setAccountCustomer(customer);

        if (customer?.email) {
          setCustomerEmail(String(customer.email ?? ""));
        }
        if (customer?.phone) {
          setCustomerPhone(String(customer.phone ?? ""));
        }
      } catch (error) {
        console.warn("Unable to load account customer on checkout mode switch:", error);
      }
    };

    loadAccountCustomer();
  }, [checkoutMode, isLoggedIn, accountCustomer]);

  const currency = photo?.currency || "KES";
  const baseAmount = parseMoney(photo?.price ?? photo?.amount);
  const sizes = useMemo(() => photo?.sizes || [], [photo?.sizes]);
  const hasSizes = sizes.length > 0;
  const selectedSizePrice = hasSizePrice(selectedSize || {} as PhotoSize)
    ? Number(selectedSize?.price || 0)
    : 0;
  const canvasExtra = parseMoney(photo?.canvas_price);
  const frameExtra = parseMoney(photo?.frame_price);
  const finishPrice = selectedFinish === "canvas" ? canvasExtra : frameExtra;
  const total = baseAmount + selectedSizePrice + finishPrice;
  const imageUrl = useMemo(() => photo ? getPhotoUrl(photo) : "", [photo]);
  const isForSale = photo ? photo.is_for_sale !== false && photo.is_for_sale !== 0 : false;
  const hasCheckoutSize = !hasSizes || Boolean(selectedSize && hasSizePrice(selectedSize));
  const canSubmit = Boolean(
    photo && isForSale && total > 0 &&
    hasCheckoutSize &&
    customerEmail.trim() && customerPhone.trim() &&
    (checkoutMode !== "account" || isLoggedIn)
  );

  const handleConfirmOrder = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!photo || !canSubmit) {
      if (checkoutMode === "account" && !isLoggedIn) {
        setStatus({ kind: "error", title: "Login required.", body: "Please sign in to use your account details for checkout." });
      }
      return;
    }

    setSubmitting(true);
    setStatus(null);

    try {
      const accountCustomerId = accountCustomer && (typeof accountCustomer.id === "string" || typeof accountCustomer.id === "number")
        ? accountCustomer.id
        : undefined;

      const paymentMethodValue = paymentMethod === "daraja" ? undefined : paymentMethod;
      const result = await createOrder({
        photo_id: Number(photo.id),
        customer_email: customerEmail.trim(),
        customer_phone: customerPhone.trim(),
        amount: total,
        payment_method: paymentMethodValue,
        customer_id: accountCustomerId,
        customer_name: accountCustomer ? String(accountCustomer.name ?? "") : undefined,
        size: selectedSize?.label ?? undefined,
        finish: selectedFinish,
        currency,
        photo_title: String(photo.title ?? ""),
        photo_category: String(photo.category ?? ""),
        account_checkout: checkoutMode === "account",
      });

      const orderCreated = result.order_http === 201 || result.message === "Order created" || Boolean(result.order_id);
      const orderId = typeof result.order_id === "string" || typeof result.order_id === "number"
        ? result.order_id
        : undefined;
      const orderIdText = orderId === undefined ? undefined : String(orderId);
      const stkResponse = result.stk_response;

      const redirectUrl = getPaymentRedirectUrl(result);

      if (redirectUrl) {
        window.location.href = redirectUrl;
        return;
      }

      if ((paymentMethod === "paypal" || paymentMethod === "stripe") && orderCreated) {
        setStatus({
          kind: "warning",
          title: "Order created.",
          body: `Your order was created, but the backend did not return a ${paymentMethod} checkout URL. Please try again or contact support.`,
          orderId: orderIdText,
        });
        return;
      }

      if (orderCreated && stkResponse?.ResponseCode === "0") {
        // Redirect customers to the tracker page which polls the backend for payment status
        if (orderId) {
          router.push(`/checkout/tracker?order_id=${encodeURIComponent(String(orderId))}`);
          return;
        }
        setStatus({ kind: "success", title: "Order created.", body: "Check your phone to complete payment.", orderId: orderIdText });
        return;
      }
      if (orderCreated) {
        setStatus({ kind: "warning", title: "Order created.", body: "Your order was created, but the payment prompt could not be started. Please try payment again or contact support.", orderId: orderIdText });
        return;
      }
      setStatus({ kind: "error", title: "Order request failed.", body: "Please review your checkout details and try again." });
    } catch (error) {
      const body = error instanceof ApiRequestError
        ? error.message
        : "Please review your checkout details and try again.";
      setStatus({ kind: "error", title: "Order request failed.", body });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      {/* ── Scoped styles ───────────────────────────────────────────────── */}
      <style>{`
        /* ── Tokens ─────────────────────────────────────────────────── */
        :root {
          --bg:        #060608;
          --surface:   #0d0d10;
          --surface2:  #13131a;
          --border:    rgba(255,255,255,0.08);
          --border-hi: rgba(255,255,255,0.22);
          --text:      #f0f0f4;
          --muted:     rgba(240,240,244,0.38);
          --dim:       rgba(240,240,244,0.18);
          --gold:      #c9a96e;
          --gold-dim:  rgba(201,169,110,0.12);
          --gold-line: rgba(201,169,110,0.25);
          --success:   rgba(52,211,153,0.08);
          --success-b: rgba(52,211,153,0.22);
          --warn:      rgba(251,191,36,0.07);
          --warn-b:    rgba(251,191,36,0.22);
          --err:       rgba(248,113,113,0.07);
          --err-b:     rgba(248,113,113,0.22);
          --radius:    2px;
        }

        /* ── Image protection ───────────────────────────────────────── */
        .protected-image-wrapper {
          position: relative;
          width: 100%;
          height: 100%;
        }
        .image-shield {
          position: absolute;
          inset: 0;
          z-index: 10;
          user-select: none;
          -webkit-user-select: none;
          pointer-events: all;
          background: transparent;
        }

        /* ── Checkout page ──────────────────────────────────────────── */
        .co-page {
          min-height: 100svh;
          background: var(--bg);
          color: var(--text);
          padding-top: 7rem;
          font-family: 'DM Sans', system-ui, sans-serif;
        }

        .co-inner {
          margin: 0 auto;
          width: 100%;
          max-width: 1380px;
          padding: 0 1.5rem 5rem;
        }

        /* ── Topbar ─────────────────────────────────────────────────── */
        .co-topbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 3.5rem;
          gap: 1rem;
        }
        .co-back {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.6rem;
          font-weight: 700;
          letter-spacing: 0.42em;
          text-transform: uppercase;
          color: var(--muted);
          text-decoration: none;
          transition: color 0.2s;
        }
        .co-back:hover { color: var(--text); }
        .co-label {
          font-size: 0.55rem;
          font-weight: 800;
          letter-spacing: 0.55em;
          text-transform: uppercase;
          color: var(--gold);
          opacity: 0.7;
        }

        /* ── Layout grid ────────────────────────────────────────────── */
        .co-grid {
          display: grid;
          gap: 3rem;
        }
        @media (min-width: 1024px) {
          .co-grid { grid-template-columns: minmax(0, 1fr) 420px; gap: 4rem; }
        }

        /* ── Left: image + meta ─────────────────────────────────────── */
        .co-left { display: flex; flex-direction: column; gap: 2rem; }

        .co-img-frame {
          position: relative;
          aspect-ratio: 4/3;
          background: var(--surface);
          overflow: hidden;
          /* Subtle inner border */
          box-shadow: inset 0 0 0 1px var(--border);
        }
        /* Decorative corner accents */
        .co-img-frame::before,
        .co-img-frame::after {
          content: '';
          position: absolute;
          width: 28px;
          height: 28px;
          border-color: var(--gold);
          border-style: solid;
          z-index: 20;
          opacity: 0.45;
        }
        .co-img-frame::before { top: 14px; left: 14px; border-width: 1px 0 0 1px; }
        .co-img-frame::after  { bottom: 14px; right: 14px; border-width: 0 1px 1px 0; }

        .co-meta {
          display: grid;
          gap: 1.5rem;
        }
        @media (min-width: 640px) {
          .co-meta { grid-template-columns: 1fr auto; align-items: end; }
        }

        .co-category {
          font-size: 0.6rem;
          font-weight: 800;
          letter-spacing: 0.5em;
          text-transform: uppercase;
          color: var(--gold);
          margin-bottom: 0.75rem;
        }
        .co-title {
          font-family: 'Playfair Display', Georgia, serif;
          font-size: clamp(2.6rem, 6vw, 5rem);
          font-style: italic;
          font-weight: 700;
          line-height: 0.95;
          letter-spacing: -0.02em;
          color: var(--text);
        }

        .co-status-pill {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 0.5rem;
          padding: 1rem 1.25rem;
          border: 1px solid var(--border);
          background: var(--surface);
          white-space: nowrap;
        }
        .co-status-label {
          font-size: 0.55rem;
          font-weight: 800;
          letter-spacing: 0.45em;
          text-transform: uppercase;
          color: var(--dim);
        }
        .co-status-value {
          font-size: 0.78rem;
          color: var(--muted);
        }
        .co-status-value.available { color: #6ee7b7; }

        /* ── Right: sidebar ─────────────────────────────────────────── */
        .co-aside {
          display: flex;
          flex-direction: column;
          gap: 2.25rem;
        }
        @media (min-width: 1024px) {
          .co-aside { position: sticky; top: 6.5rem; align-self: start; }
        }

        /* ── Section ────────────────────────────────────────────────── */
        .co-section { display: flex; flex-direction: column; gap: 1.25rem; }

        .step-header {
          display: flex;
          align-items: center;
          gap: 1rem;
          padding-bottom: 1rem;
          border-bottom: 1px solid var(--border);
        }
        .step-number {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 26px;
          height: 26px;
          border: 1px solid var(--gold-line);
          border-radius: 50%;
          font-size: 0.6rem;
          font-weight: 800;
          letter-spacing: 0.05em;
          color: var(--gold);
          flex-shrink: 0;
        }
        .step-title {
          font-family: 'Playfair Display', Georgia, serif;
          font-size: 1.65rem;
          font-style: italic;
          font-weight: 600;
          color: var(--text);
          line-height: 1;
        }

        /* ── Size cards ─────────────────────────────────────────────── */
        .size-grid { display: grid; gap: 0.75rem; }
        .size-card {
          display: grid;
          grid-template-columns: 1fr auto;
          gap: 0.7rem 1rem;
          padding: 1rem 1.1rem;
          border: 1px solid var(--border);
          background: var(--surface);
          cursor: pointer;
          text-align: left;
          transition: border-color 0.18s, background 0.18s, opacity 0.18s;
        }
        .size-card:hover:not(:disabled):not(.active) {
          border-color: var(--border-hi);
          background: var(--surface2);
        }
        .size-card.active {
          border-color: var(--gold);
          background: var(--gold-dim);
        }
        .size-card:disabled {
          cursor: not-allowed;
          opacity: 0.4;
        }
        .size-card-main { display: flex; flex-direction: column; gap: 0.45rem; }
        .size-card-title {
          display: flex;
          align-items: center;
          gap: 0.65rem;
          flex-wrap: wrap;
          font-size: 0.88rem;
          font-weight: 700;
          color: var(--text);
        }
        .size-card.active .size-card-title { color: var(--gold); }
        .size-card-desc {
          font-size: 0.76rem;
          line-height: 1.5;
          color: var(--muted);
        }
        .size-card-price {
          font-family: 'Playfair Display', Georgia, serif;
          font-size: 1.15rem;
          font-style: italic;
          color: var(--text);
          white-space: nowrap;
        }
        .size-card.active .size-card-price { color: var(--gold); }
        .size-badge {
          border: 1px solid var(--gold-line);
          color: var(--gold);
          padding: 0.15rem 0.35rem;
          font-size: 0.5rem;
          font-weight: 800;
          letter-spacing: 0.25em;
          text-transform: uppercase;
        }

        /* ── Print finish cards ─────────────────────────────────────── */
        .print-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem; }

        .print-card {
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          min-height: 108px;
          padding: 1.1rem 1.25rem;
          border: 1px solid var(--border);
          background: var(--surface);
          cursor: pointer;
          transition: border-color 0.18s, background 0.18s, color 0.18s;
          text-align: left;
        }
        .print-card:hover:not(.active) {
          border-color: var(--border-hi);
          background: var(--surface2);
        }
        .print-card.active {
          border-color: var(--gold);
          background: var(--gold-dim);
        }
        .print-card-label {
          font-size: 0.6rem;
          font-weight: 800;
          letter-spacing: 0.42em;
          text-transform: uppercase;
          color: var(--muted);
        }
        .print-card.active .print-card-label { color: var(--gold); }
        .print-card-price {
          font-family: 'Playfair Display', Georgia, serif;
          font-size: 1.45rem;
          font-style: italic;
          color: var(--text);
          margin-top: 1rem;
        }
        .print-card.active .print-card-price { color: var(--gold); }

        /* ── Price summary ──────────────────────────────────────────── */
        .price-box {
          background: var(--surface);
          border: 1px solid var(--border);
          padding: 1.4rem 1.5rem;
          display: flex;
          flex-direction: column;
          gap: 0.85rem;
        }
        .price-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 0.8rem;
          color: var(--muted);
        }
        .price-row span:last-child { color: var(--text); }
        .price-total {
          display: flex;
          justify-content: space-between;
          align-items: baseline;
          padding-top: 1rem;
          border-top: 1px solid var(--border);
        }
        .price-total-label {
          font-size: 0.6rem;
          font-weight: 800;
          letter-spacing: 0.45em;
          text-transform: uppercase;
          color: var(--dim);
        }
        .price-total-amount {
          font-family: 'Playfair Display', Georgia, serif;
          font-size: 2.25rem;
          font-style: italic;
          color: var(--gold);
          letter-spacing: -0.01em;
        }

        /* ── Mode toggle ────────────────────────────────────────────── */
        .mode-toggle {
          display: grid;
          grid-template-columns: 1fr 1fr;
          border: 1px solid var(--border);
          overflow: hidden;
        }
        .mode-btn {
          padding: 0.8rem;
          font-size: 0.6rem;
          font-weight: 800;
          letter-spacing: 0.38em;
          text-transform: uppercase;
          color: var(--muted);
          background: transparent;
          border: none;
          cursor: pointer;
          transition: background 0.18s, color 0.18s;
        }
        .mode-btn:hover { color: var(--text); }
        .mode-btn.active { background: var(--gold); color: #060608; }

        /* ── Inputs ─────────────────────────────────────────────────── */
        .field { display: flex; flex-direction: column; gap: 0.5rem; }
        .field-label {
          font-size: 0.55rem;
          font-weight: 800;
          letter-spacing: 0.45em;
          text-transform: uppercase;
          color: var(--dim);
        }
        .field-input {
          width: 100%;
          background: var(--surface);
          border: 1px solid var(--border);
          color: var(--text);
          padding: 0.9rem 1rem;
          font-size: 0.85rem;
          font-family: inherit;
          outline: none;
          transition: border-color 0.18s;
          border-radius: var(--radius);
        }
        .field-input::placeholder { color: var(--dim); }
        .field-input:focus { border-color: var(--gold-line); }

        /* ── Payment options ────────────────────────────────────────── */
        .pay-option {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 1rem;
          padding: 0.9rem 1.1rem;
          border: 1px solid var(--border);
          background: var(--surface);
          cursor: pointer;
          transition: border-color 0.18s, background 0.18s;
          text-align: left;
        }
        .pay-option:hover:not(:disabled):not(.active) {
          border-color: var(--border-hi);
        }
        .pay-option.active {
          border-color: var(--gold);
          background: var(--gold-dim);
        }
        .pay-option:disabled { cursor: not-allowed; opacity: 0.3; }
        .pay-option-left {
          display: flex;
          align-items: center;
          gap: 0.85rem;
          color: var(--muted);
        }
        .pay-option.active .pay-option-left { color: var(--gold); }
        .pay-option-name {
          font-size: 0.82rem;
          font-weight: 500;
          color: var(--text);
        }
        .pay-option.active .pay-option-name { color: var(--gold); }
        .pay-badge {
          font-size: 0.55rem;
          font-weight: 800;
          letter-spacing: 0.35em;
          text-transform: uppercase;
          color: var(--dim);
        }
        .pay-option.active .pay-badge { color: var(--gold); opacity: 0.7; }

        /* ── Status banner ──────────────────────────────────────────── */
        .status-banner {
          padding: 1.1rem 1.25rem;
          border: 1px solid;
          border-radius: var(--radius);
        }
        .status-banner.success { border-color: var(--success-b); background: var(--success); }
        .status-banner.warning { border-color: var(--warn-b); background: var(--warn); }
        .status-banner.error   { border-color: var(--err-b); background: var(--err); }
        .status-inner { display: flex; gap: 0.85rem; }
        .status-icon-success { color: #6ee7b7; margin-top: 2px; flex-shrink: 0; }
        .status-icon-other   { color: #fbbf24; margin-top: 2px; flex-shrink: 0; }
        .status-title {
          font-size: 0.6rem;
          font-weight: 800;
          letter-spacing: 0.45em;
          text-transform: uppercase;
          color: rgba(240,240,244,0.85);
          margin-bottom: 0.4rem;
        }
        .status-body { font-size: 0.82rem; line-height: 1.65; color: var(--muted); }
        .status-order {
          margin-top: 0.4rem;
          font-size: 0.55rem;
          font-weight: 800;
          letter-spacing: 0.35em;
          text-transform: uppercase;
          color: var(--dim);
        }

        /* ── Warn note ──────────────────────────────────────────────── */
        .warn-note {
          border: 1px solid var(--warn-b);
          background: var(--warn);
          padding: 0.9rem 1.1rem;
          font-size: 0.8rem;
          line-height: 1.65;
          color: var(--muted);
          border-radius: var(--radius);
        }

        /* ── Submit button ──────────────────────────────────────────── */
        .submit-btn {
          width: 100%;
          min-height: 3.75rem;
          background: var(--gold);
          color: #060608;
          border: none;
          cursor: pointer;
          font-family: inherit;
          font-size: 0.68rem;
          font-weight: 800;
          letter-spacing: 0.52em;
          text-transform: uppercase;
          transition: opacity 0.18s, transform 0.12s;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.75rem;
          border-radius: var(--radius);
        }
        .submit-btn:hover:not(:disabled) { opacity: 0.9; transform: translateY(-1px); }
        .submit-btn:active:not(:disabled) { transform: translateY(0); }
        .submit-btn:disabled { opacity: 0.3; cursor: not-allowed; }

        /* ── Empty / loading states ─────────────────────────────────── */
        .co-empty {
          min-height: 55vh;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          gap: 1.25rem;
        }
        .co-empty-icon { color: var(--dim); }
        .co-empty-title {
          font-family: 'Playfair Display', Georgia, serif;
          font-size: 2.4rem;
          font-style: italic;
          color: var(--text);
        }
        .co-empty-body { font-size: 0.85rem; line-height: 1.7; color: var(--muted); max-width: 30rem; }

        .co-loading {
          min-height: 55vh;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        /* ── Google Fonts ───────────────────────────────────────────── */
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400;0,9..40,500;0,9..40,700;0,9..40,800;1,9..40,400&family=Playfair+Display:ital,wght@0,600;0,700;1,500;1,600;1,700&display=swap');
      `}</style>

      <main className="co-page">
        <div className="co-inner">

          {/* Topbar */}
          <div className="co-topbar">
            <Link href="/pages/gallery" className="co-back">
              <ChevronLeft size={15} strokeWidth={1.6} />
              Gallery
            </Link>
            <span className="co-label">Print Acquisition</span>
          </div>

          {/* States */}
          {loading ? (
            <div className="co-loading">
              <Loader2 className="animate-spin" size={28} style={{ color: "var(--dim)" }} />
            </div>
          ) : !photo ? (
            <section className="co-empty">
              <AlertCircle size={36} strokeWidth={1.2} className="co-empty-icon" />
              <h1 className="co-empty-title">Photo unavailable</h1>
              <p className="co-empty-body">The selected work could not be loaded for checkout.</p>
            </section>
          ) : (
            <form onSubmit={handleConfirmOrder} className="co-grid">

              {/* ── Left column ── */}
              <section className="co-left">
                <div className="co-img-frame">
                  {imageUrl && <ProtectedImage src={imageUrl} alt={photo.title} />}
                </div>

                <div className="co-meta">
                  <div>
                    <p className="co-category">{photo.category || "Collection"}</p>
                    <h1 className="co-title">{photo.title}</h1>
                  </div>
                  <div className="co-status-pill">
                    <span className="co-status-label">Status</span>
                    <span className={`co-status-value ${isForSale ? "available" : ""}`}>
                      {isForSale ? "Available" : "Not for sale"}
                    </span>
                  </div>
                </div>
              </section>

              {/* ── Right sidebar ── */}
              <aside className="co-aside">

                {/* Step 1 — Size */}
                <section className="co-section">
                  <StepLabel n="01" title="Size" />
                  {hasSizes ? (
                    <div className="size-grid">
                      {sizes.map((size) => {
                        const priced = hasSizePrice(size);
                        const active = selectedSize?.key === size.key;

                        return (
                          <button
                            key={size.key}
                            type="button"
                            disabled={!priced}
                            aria-pressed={active}
                            onClick={() => priced && setSelectedSize(size)}
                            className={`size-card ${active ? "active" : ""}`}
                          >
                            <span className="size-card-main">
                              <span className="size-card-title">
                                {size.label}
                                {size.recommended && <span className="size-badge">Recommended</span>}
                              </span>
                              {size.description && (
                                <span className="size-card-desc">{size.description}</span>
                              )}
                            </span>
                            <span className="size-card-price">
                              {priced ? formatMoney(Number(size.price || 0), currency) : "Price on request"}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="warn-note">
                      No size options are listed for this work yet. Checkout will use the base photo price plus the selected finish.
                    </p>
                  )}
                </section>

                {/* Step 2 — Print finish */}
                <section className="co-section">
                  <StepLabel n="02" title="Finish" />
                  <div className="print-grid">
                    {([
                      ["canvas", canvasExtra, "Canvas"],
                      ["frame", frameExtra, "Frame"],
                    ] as const).map(([type, extra, label]) => (
                      <button
                        key={type}
                        type="button"
                        aria-pressed={selectedFinish === type}
                        onClick={() => setSelectedFinish(type)}
                        className={`print-card ${selectedFinish === type ? "active" : ""}`}
                      >
                        <span className="print-card-label">{label}</span>
                        <span className="print-card-price">+ {formatMoney(extra, currency)}</span>
                      </button>
                    ))}
                  </div>
                </section>

                {/* Price summary */}
                <div className="price-box">
                  <div className="price-row">
                    <span>Base photo price</span>
                    <span>{formatMoney(baseAmount, currency)}</span>
                  </div>
                  {hasSizes && (
                    <div className="price-row">
                      <span>{selectedSize ? `${selectedSize.label} size` : "Size"}</span>
                      <span>{selectedSize ? formatMoney(selectedSizePrice, currency) : "Select a size"}</span>
                    </div>
                  )}
                  <div className="price-row">
                    <span>{selectedFinish === "canvas" ? "Canvas" : "Frame"} finish</span>
                    <span>{formatMoney(finishPrice, currency)}</span>
                  </div>
                  <div className="price-total">
                    <span className="price-total-label">Total</span>
                    <span className="price-total-amount">{formatMoney(total, currency)}</span>
                  </div>
                </div>

                {/* Step 3 — Customer */}
                <section className="co-section">
                  <StepLabel n="03" title="Customer" />

                  <div className="mode-toggle">
                    <button
                      type="button"
                      onClick={() => setCheckoutMode("guest")}
                      className={`mode-btn ${checkoutMode === "guest" ? "active" : ""}`}
                    >
                      Guest
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (isLoggedIn) {
                          setCheckoutMode("account");
                        } else {
                          router.push("/login");
                        }
                      }}
                      className={`mode-btn ${checkoutMode === "account" ? "active" : ""}`}
                    >
                      Account
                    </button>
                  </div>

                  {checkoutMode === "account" && (
                    <>
                      <p className="warn-note">
                        {isLoggedIn
                          ? "Using your saved account email and phone for checkout."
                          : "Please sign in to use account checkout. Guest checkout remains available."}
                      </p>
                      {!isLoggedIn && (
                        <p className="warn-note">
                          <Link href="/login" className="underline">
                            Sign in to continue with account checkout.
                          </Link>
                        </p>
                      )}
                    </>
                  )}

                  <div style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}>
                    <label className="field">
                      <span className="field-label">Email</span>
                      <input
                        required
                        type="email"
                        value={customerEmail}
                        onChange={(e) => setCustomerEmail(e.target.value)}
                        placeholder="buyer@example.com"
                        autoComplete="email"
                        className="field-input"
                        readOnly={checkoutMode === "account" && isLoggedIn}
                      />
                    </label>
                    <label className="field">
                      <span className="field-label">Phone</span>
                      <input
                        required
                        type="tel"
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        placeholder="2547XXXXXXXX"
                        inputMode="tel"
                        autoComplete="tel"
                        className="field-input"
                        readOnly={checkoutMode === "account" && isLoggedIn}
                      />
                    </label>
                  </div>
                </section>

                {/* Step 4 — Payment */}
                <section className="co-section">
                  <StepLabel n="04" title="Payment" />

                  <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem" }}>
                    {([
                      ["paypal", "PayPal", "PayPal approval", WalletCards],
                      ["daraja", "Daraja / M-Pesa", "Enabled", Smartphone],
                      ["stripe", "Stripe", "Card checkout", CreditCard],
                    ] as const).map(([method, label, badge, Icon]) => {
                      const enabled = true;
                      return (
                        <button
                          key={method}
                          type="button"
                          disabled={!enabled}
                          onClick={() => enabled && setPaymentMethod(method)}
                          className={`pay-option ${paymentMethod === method ? "active" : ""}`}
                        >
                          <span className="pay-option-left">
                            <Icon size={17} strokeWidth={1.4} />
                            <span className="pay-option-name">{label}</span>
                          </span>
                          <span className="pay-badge">{badge}</span>
                        </button>
                      );
                    })}
                  </div>
                </section>

                {/* Status */}
                {status && (
                  <section role="status" className={`status-banner ${status.kind}`}>
                    <div className="status-inner">
                      {status.kind === "success" ? (
                        <Check size={17} strokeWidth={1.5} className="status-icon-success" />
                      ) : (
                        <AlertCircle size={17} strokeWidth={1.5} className="status-icon-other" />
                      )}
                      <div>
                        <p className="status-title">{status.title}</p>
                        <p className="status-body">{status.body}</p>
                        {status.orderId && (
                          <p className="status-order">Order #{status.orderId}</p>
                        )}
                      </div>
                    </div>
                  </section>
                )}

                {/* Submit */}
                <button
                  type="submit"
                  disabled={!canSubmit || submitting}
                  className="submit-btn"
                >
                  {submitting && <Loader2 size={15} className="animate-spin" />}
                  Confirm Order
                </button>

              </aside>
            </form>
          )}
        </div>
      </main>
    </>
  );
};

const CheckoutPage = () => (
  <>
    <Suspense fallback={<div style={{ minHeight: "100svh", background: "#060608" }} />}>
      <CheckoutContent />
    </Suspense>
  </>
);

export default CheckoutPage;
