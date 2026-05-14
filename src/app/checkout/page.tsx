"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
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
import Navbar from "@/components/Navbar";
import { ApiRequestError, createOrder, fetchPhotos, getImageUrl } from "@/services/api";

type PrintType = "canvas" | "frame";
type CheckoutMode = "guest" | "account";
type PaymentMethod = "daraja" | "card" | "paypal";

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
  is_for_sale?: boolean | number;
  quantity_available?: number;
}

interface CheckoutStatus {
  kind: "success" | "warning" | "error";
  title: string;
  body: string;
  orderId?: string;
}

const parseMoney = (value: string | number | undefined) => {
  const amount = Number(value);
  return Number.isFinite(amount) && amount > 0 ? amount : 0;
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

const CheckoutContent = () => {
  const searchParams = useSearchParams();
  const photoId = searchParams.get("photo_id");

  const [photo, setPhoto] = useState<CheckoutPhoto | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedPrintType, setSelectedPrintType] = useState<PrintType>("canvas");
  const [checkoutMode, setCheckoutMode] = useState<CheckoutMode>("guest");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("daraja");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<CheckoutStatus | null>(null);

  useEffect(() => {
    const loadPhoto = async () => {
      try {
        const photos = await fetchPhotos() as CheckoutPhoto[];
        const selected = photos.find((item) => String(item.id) === String(photoId));
        setPhoto(selected || null);
      } catch (error) {
        console.error("Checkout photo fetch error:", error);
      } finally {
        setLoading(false);
      }
    };

    loadPhoto();
  }, [photoId]);

  const currency = photo?.currency || "KES";
  const baseAmount = parseMoney(photo?.price ?? photo?.amount);
  const canvasExtra = parseMoney(photo?.canvas_price);
  const frameExtra = parseMoney(photo?.frame_price);
  const printOptionPrice = selectedPrintType === "canvas" ? canvasExtra : frameExtra;
  const total = baseAmount + printOptionPrice;
  const imageUrl = useMemo(() => photo ? getPhotoUrl(photo) : "", [photo]);
  const isForSale = photo ? photo.is_for_sale !== false && photo.is_for_sale !== 0 : false;
  const canSubmit = Boolean(photo && isForSale && total > 0 && customerEmail.trim() && customerPhone.trim() && paymentMethod === "daraja");

  const handleConfirmOrder = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!photo || !canSubmit) return;

    setSubmitting(true);
    setStatus(null);

    try {
      const result = await createOrder({
        photo_id: Number(photo.id),
        customer_email: customerEmail.trim(),
        customer_phone: customerPhone.trim(),
        amount: total,
      });

      const orderCreated = result.order_http === 201 || result.message === "Order created" || Boolean(result.order_id);
      const orderId = typeof result.order_id === "string" ? result.order_id : undefined;
      const stkResponse = result.stk_response;

      if (orderCreated && stkResponse?.ResponseCode === "0") {
        setStatus({
          kind: "success",
          title: "Order created.",
          body: "Check your phone to complete payment.",
          orderId,
        });
        return;
      }

      if (orderCreated) {
        setStatus({
          kind: "warning",
          title: "Order created.",
          body: "Your order was created, but the payment prompt could not be started. Please try payment again or contact support.",
          orderId,
        });
        return;
      }

      setStatus({
        kind: "error",
        title: "Order request failed.",
        body: "Please review your checkout details and try again.",
      });
    } catch (error) {
      const body = error instanceof ApiRequestError
        ? error.message
        : "Please review your checkout details and try again.";

      setStatus({
        kind: "error",
        title: "Order request failed.",
        body,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#050505] text-white pt-28 md:pt-32">
      <div className="mx-auto w-full max-w-7xl px-5 md:px-10 pb-16">
        <div className="mb-10 flex items-center justify-between gap-6">
          <Link
            href="/pages/gallery"
            className="inline-flex items-center gap-3 text-[9px] uppercase tracking-[0.45em] text-white/35 hover:text-white transition-colors"
          >
            <ChevronLeft size={16} strokeWidth={1.4} />
            Gallery
          </Link>
          <span className="text-[8px] uppercase tracking-[0.55em] text-white/15 font-bold">
            Print  Acquisition
          </span>
        </div>

        {loading ? (
          <div className="flex min-h-[55vh] items-center justify-center">
            <Loader2 className="animate-spin text-white/30" size={28} />
          </div>
        ) : !photo ? (
          <section className="min-h-[55vh] flex flex-col items-center justify-center text-center space-y-5">
            <AlertCircle size={34} strokeWidth={1.2} className="text-white/25" />
            <h1 className="font-serif text-4xl italic">Photo unavailable</h1>
            <p className="max-w-md text-sm leading-6 text-white/45">
              The selected work could not be loaded for checkout.
            </p>
          </section>
        ) : (
          <form onSubmit={handleConfirmOrder} className="grid gap-10 lg:grid-cols-[minmax(0,0.92fr)_minmax(420px,0.72fr)]">
            <section className="space-y-8">
              <div className="relative aspect-[16/11] overflow-hidden bg-[#0b0b0b]">
                {imageUrl && (
                  <Image
                    src={imageUrl}
                    alt={photo.title}
                    fill
                    priority
                    unoptimized
                    sizes="(max-width: 1023px) 100vw, 58vw"
                    className="object-contain p-4"
                  />
                )}
              </div>

              <div className="grid gap-6 md:grid-cols-[1fr_auto] md:items-end">
                <div className="space-y-4">
                  <p className="text-[9px] uppercase tracking-[0.55em] text-white/25 font-black">
                    {photo.category || "Collection"}
                  </p>
                  <h1 className="font-serif text-5xl md:text-7xl italic leading-none tracking-tight">
                    {photo.title}
                  </h1>
                </div>
                <div className="border border-white/10 px-5 py-4 text-right">
                  <p className="text-[8px] uppercase tracking-[0.45em] text-white/25 font-black">Status</p>
                  <p className="mt-2 text-sm text-white/70">{isForSale ? "Available" : "Not for sale"}</p>
                </div>
              </div>
            </section>

            <aside className="space-y-8 lg:sticky lg:top-28 lg:self-start">
              <section className="space-y-5">
                <div className="flex items-end justify-between gap-6 border-b border-white/10 pb-4">
                  <div>
                    <p className="text-[8px] uppercase tracking-[0.55em] text-white/25 font-black">Step 1</p>
                    <h2 className="mt-2 font-serif text-3xl italic">Print type</h2>
                  </div>
                  <span className="text-[8px] uppercase tracking-[0.35em] text-white/25">Choose one</span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {([
                    ["canvas", canvasExtra, "Canvas"],
                    ["frame", frameExtra, "Frame"],
                  ] as const).map(([type, extra, label]) => (
                    <button
                      key={type}
                      type="button"
                      aria-pressed={selectedPrintType === type}
                      onClick={() => setSelectedPrintType(type)}
                      className={`min-h-28 border p-5 text-left transition-colors ${
                        selectedPrintType === type
                          ? "border-white bg-white text-black"
                          : "border-white/10 bg-white/[0.025] text-white hover:border-white/40"
                      }`}
                    >
                      <span className="block text-[9px] uppercase tracking-[0.4em] font-black">{label}</span>
                      <span className={`mt-5 block font-serif text-2xl ${selectedPrintType === type ? "text-black" : "text-white"}`}>
                        + {formatMoney(extra, currency)}
                      </span>
                    </button>
                  ))}
                </div>
              </section>

              <section className="border border-white/10 bg-white/[0.025] p-6 space-y-4">
                <div className="flex justify-between gap-6 text-sm">
                  <span className="text-white/45">Base photo price</span>
                  <span>{formatMoney(baseAmount, currency)}</span>
                </div>
                <div className="flex justify-between gap-6 text-sm">
                  <span className="text-white/45">{selectedPrintType === "canvas" ? "Canvas" : "Frame"} option</span>
                  <span>{formatMoney(printOptionPrice, currency)}</span>
                </div>
                <div className="flex justify-between gap-6 border-t border-white/10 pt-5">
                  <span className="text-[9px] uppercase tracking-[0.45em] text-white/35 font-black">Total</span>
                  <span className="font-serif text-4xl">{formatMoney(total, currency)}</span>
                </div>
              </section>

              <section className="space-y-5">
                <div className="flex items-end justify-between gap-6 border-b border-white/10 pb-4">
                  <div>
                    <p className="text-[8px] uppercase tracking-[0.55em] text-white/25 font-black">Step 2</p>
                    <h2 className="mt-2 font-serif text-3xl italic">Customer</h2>
                  </div>
                </div>

                <div className="grid grid-cols-2 border border-white/10">
                  <button
                    type="button"
                    onClick={() => setCheckoutMode("guest")}
                    className={`py-4 text-[9px] uppercase tracking-[0.35em] font-black transition-colors ${
                      checkoutMode === "guest" ? "bg-white text-black" : "text-white/45 hover:text-white"
                    }`}
                  >
                    Guest
                  </button>
                  <button
                    type="button"
                    onClick={() => setCheckoutMode("account")}
                    className={`py-4 text-[9px] uppercase tracking-[0.35em] font-black transition-colors ${
                      checkoutMode === "account" ? "bg-white text-black" : "text-white/45 hover:text-white"
                    }`}
                  >
                    Account
                  </button>
                </div>

                {checkoutMode === "account" && (
                  <div className="border border-amber-300/20 bg-amber-300/[0.04] p-4 text-sm leading-6 text-white/55">
                    Sign in and account creation can be connected here for saved orders and order history. Guest checkout remains available now.
                  </div>
                )}

                <div className="grid gap-4">
                  <label className="space-y-2">
                    <span className="text-[8px] uppercase tracking-[0.45em] text-white/30 font-black">Email</span>
                    <input
                      required
                      type="email"
                      value={customerEmail}
                      onChange={(event) => setCustomerEmail(event.target.value)}
                      placeholder="buyer@example.com"
                      autoComplete="email"
                      className="w-full border border-white/10 bg-white/[0.025] px-5 py-4 text-sm outline-none transition-colors placeholder:text-white/15 focus:border-white/40"
                    />
                  </label>
                  <label className="space-y-2">
                    <span className="text-[8px] uppercase tracking-[0.45em] text-white/30 font-black">Phone</span>
                    <input
                      required
                      type="tel"
                      value={customerPhone}
                      onChange={(event) => setCustomerPhone(event.target.value)}
                      placeholder="2547XXXXXXXX"
                      inputMode="tel"
                      autoComplete="tel"
                      className="w-full border border-white/10 bg-white/[0.025] px-5 py-4 text-sm outline-none transition-colors placeholder:text-white/15 focus:border-white/40"
                    />
                  </label>
                </div>
              </section>

              <section className="space-y-5">
                <div className="flex items-end justify-between gap-6 border-b border-white/10 pb-4">
                  <div>
                    <p className="text-[8px] uppercase tracking-[0.55em] text-white/25 font-black">Step 3</p>
                    <h2 className="mt-2 font-serif text-3xl italic">Payment</h2>
                  </div>
                </div>

                <div className="grid gap-3">
                  {([
                    ["daraja", "Daraja / M-Pesa", "Enabled", Smartphone],
                    ["card", "Card", "Coming soon", CreditCard],
                    ["paypal", "PayPal", "Coming soon", WalletCards],
                  ] as const).map(([method, label, availability, Icon]) => {
                    const enabled = method === "daraja";
                    return (
                      <button
                        key={method}
                        type="button"
                        disabled={!enabled}
                        onClick={() => enabled && setPaymentMethod(method)}
                        className={`flex items-center justify-between gap-5 border p-4 text-left transition-colors ${
                          paymentMethod === method
                            ? "border-white bg-white text-black"
                            : "border-white/10 bg-white/[0.025] text-white hover:border-white/40 disabled:cursor-not-allowed disabled:opacity-35"
                        }`}
                      >
                        <span className="flex items-center gap-4">
                          <Icon size={18} strokeWidth={1.4} />
                          <span className="text-sm font-medium">{label}</span>
                        </span>
                        <span className="text-[8px] uppercase tracking-[0.35em] font-black">{availability}</span>
                      </button>
                    );
                  })}
                </div>
              </section>

              {status && (
                <section
                  role="status"
                  className={`border p-5 ${
                    status.kind === "success"
                      ? "border-emerald-300/25 bg-emerald-300/[0.04]"
                      : status.kind === "warning"
                        ? "border-amber-300/25 bg-amber-300/[0.04]"
                        : "border-red-300/25 bg-red-300/[0.04]"
                  }`}
                >
                  <div className="flex gap-4">
                    {status.kind === "success" ? (
                      <Check size={18} strokeWidth={1.4} className="mt-0.5 text-emerald-200" />
                    ) : (
                      <AlertCircle size={18} strokeWidth={1.4} className="mt-0.5 text-amber-100" />
                    )}
                    <div className="space-y-2">
                      <p className="text-[10px] uppercase tracking-[0.45em] text-white/85 font-black">{status.title}</p>
                      <p className="text-sm leading-6 text-white/55">{status.body}</p>
                      {status.orderId && (
                        <p className="text-[8px] uppercase tracking-[0.35em] text-white/35">Order #{status.orderId}</p>
                      )}
                    </div>
                  </div>
                </section>
              )}

              <button
                type="submit"
                disabled={!canSubmit || submitting}
                className="w-full min-h-16 border border-white bg-white text-black transition-opacity disabled:cursor-not-allowed disabled:opacity-35"
              >
                <span className="inline-flex items-center justify-center gap-4 text-[10px] uppercase tracking-[0.45em] font-black">
                  {submitting && <Loader2 size={16} className="animate-spin" />}
                  Confirm Order
                </span>
              </button>
            </aside>
          </form>
        )}
      </div>
    </main>
  );
};

const CheckoutPage = () => (
  <>
    <Navbar />
    <Suspense fallback={<div className="min-h-screen bg-[#050505]" />}>
      <CheckoutContent />
    </Suspense>
  </>
);

export default CheckoutPage;
