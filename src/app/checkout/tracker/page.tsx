"use client";

import { Suspense, useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertTriangle, Check, CircleSlash, Clock, Loader2, MapPin, MessageCircle, Package, RefreshCw, Smartphone, Store, Truck,
} from "lucide-react";
import SmartImage from "@/components/SmartImage";
import { fetchPhotos } from "@/services/api";
import { AuthField, AuthSubmit } from "@/components/auth/AuthUI";

/* Shape returned by GET /orders/:id/status once the visitor is verified */
interface OrderStatus {
  order_id: number;
  status: string;
  amount: string;
  currency: string;
  created_at?: string;
  customer_name?: string | null;
  photo?: { id?: number | string | null; title?: string | null };
  size?: string | null;
  finish?: string | null;
  fulfilment?: { type?: string; city?: string | null; country?: string | null; pickup_location?: string | null };
  payment_method?: string | null;
  current_stage?: string;
  timeline?: Array<{ stage: string; at: string; note?: string | null }>;
}

type LoadState =
  | { kind: "loading" }
  | { kind: "ready"; order: OrderStatus }
  | { kind: "verify"; message?: string }
  | { kind: "missing" }
  | { kind: "error"; message: string };

const STAGES = [
  { id: "payment_confirmed", label: "Payment confirmed", pickupLabel: "Payment confirmed", hint: "We’ve received your payment." },
  { id: "processing", label: "Preparing your print", pickupLabel: "Preparing your print", hint: "Your print is being prepared." },
  { id: "print_shop", label: "At the print shop", pickupLabel: "At the print shop", hint: "Your print is being produced and finished." },
  { id: "in_transit", label: "On its way", pickupLabel: "Ready for pickup", hint: "It has left us and is heading to you." },
  { id: "delivered", label: "Delivered", pickupLabel: "Collected", hint: "Enjoy your print!" },
] as const;

const PAYMENT_LABEL: Record<string, string> = { mpesa: "M-Pesa", paypal: "PayPal / card", stripe: "Card" };
const POLL_MS = 8000;

const money = (amount: string | number, currency: string) =>
  new Intl.NumberFormat("en-KE", { style: "currency", currency: currency || "KES", maximumFractionDigits: 0 }).format(Number(amount) || 0);

const when = (value?: string, withTime = false) => {
  if (!value) return "";
  const date = new Date(value.replace(" ", "T"));
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString(undefined, withTime
    ? { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }
    : { day: "numeric", month: "short", year: "numeric" });
};

const readStoredContact = (orderId: string) => {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(`order:${orderId}:contact`) || "{}");
    return { email: typeof parsed.email === "string" ? parsed.email : "", phone: typeof parsed.phone === "string" ? parsed.phone : "" };
  } catch {
    return { email: "", phone: "" };
  }
};

const fetchStatus = async (orderId: string, email: string, phone: string): Promise<LoadState> => {
  const params = new URLSearchParams();
  if (email) params.set("email", email);
  if (phone) params.set("phone", phone);
  const token = window.localStorage.getItem("authToken");
  const response = await fetch(`/api/orders/${encodeURIComponent(orderId)}/status?${params}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    cache: "no-store",
  });
  const data = await response.json().catch(() => null);
  if (response.ok && data?.order_id) return { kind: "ready", order: data as OrderStatus };
  if (response.status === 403) {
    return { kind: "verify", message: email || phone ? "Those details don’t match this order. Please check and try again." : undefined };
  }
  if (response.status === 404) return { kind: "error", message: `We couldn’t find order #${orderId}.` };
  return { kind: "error", message: "We couldn’t load this order right now. Please try again in a moment." };
};

/* ── Page ─────────────────────────────────────────────────────────────── */

const TrackerInner = () => {
  const router = useRouter();
  const params = useSearchParams();
  const orderId = params.get("order_id") || "";
  const queryEmail = params.get("email") || "";
  const queryPhone = params.get("phone") || "";

  const [state, setState] = useState<LoadState>(orderId ? { kind: "loading" } : { kind: "missing" });
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [checkedAt, setCheckedAt] = useState<Date | null>(null);

  const load = useCallback(async () => {
    if (!orderId) return;
    const stored = readStoredContact(orderId);
    const next = await fetchStatus(orderId, queryEmail || stored.email, queryPhone || stored.phone)
      .catch(() => ({ kind: "error", message: "We couldn’t reach the server. Check your connection and try again." }) as LoadState);
    setState((current) => (next.kind === "error" && current.kind === "ready" ? current : next)); // keep showing data on a failed poll
    setCheckedAt(new Date());
  }, [orderId, queryEmail, queryPhone]);

  useEffect(() => {
    if (!orderId) return;
    let alive = true;
    fetchStatus(orderId, queryEmail || readStoredContact(orderId).email, queryPhone || readStoredContact(orderId).phone)
      .catch(() => ({ kind: "error", message: "We couldn’t reach the server. Check your connection and try again." }) as LoadState)
      .then((next) => {
        if (!alive) return;
        setState(next);
        setCheckedAt(new Date());
      });
    return () => { alive = false; };
  }, [orderId, queryEmail, queryPhone]);

  // While waiting for payment, check again every few seconds (M-Pesa confirms in the background)
  const waitingForPayment = state.kind === "ready" && state.order.status === "pending";
  useEffect(() => {
    if (!waitingForPayment) return;
    const timer = window.setInterval(load, POLL_MS);
    return () => window.clearInterval(timer);
  }, [waitingForPayment, load]);

  // Thumbnail from the shared, cached photo list
  const photoId = state.kind === "ready" ? state.order.photo?.id : undefined;
  useEffect(() => {
    if (!photoId) return;
    let alive = true;
    (fetchPhotos() as Promise<Array<{ id: string | number; url?: string }>>)
      .then((photos) => {
        const match = photos.find((p) => String(p.id) === String(photoId));
        if (alive && match?.url) setPhotoUrl(match.url);
      })
      .catch(() => {});
    return () => { alive = false; };
  }, [photoId]);

  const refresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  return (
    <main className="min-h-[100svh] bg-[#070708] px-5 pb-20 pt-28 text-white light:bg-[#F9F8F3] light:text-[#1A1A1A] sm:px-8 md:pt-36">
      <div className="mx-auto max-w-4xl">
        {state.kind === "loading" && <TrackerSkeleton />}
        {state.kind === "missing" && <FindOrderForm onFind={(id, email) => router.replace(`/checkout/tracker?order_id=${encodeURIComponent(id)}&email=${encodeURIComponent(email)}`)} />}
        {state.kind === "verify" && (
          <VerifyForm
            orderId={orderId}
            message={state.message}
            onSubmit={(email) => router.replace(`/checkout/tracker?order_id=${encodeURIComponent(orderId)}&email=${encodeURIComponent(email)}`)}
          />
        )}
        {state.kind === "error" && (
          <div className="mx-auto max-w-md rounded-2xl border border-white/10 p-8 text-center light:border-black/10">
            <AlertTriangle size={30} className="mx-auto text-amber-400" aria-hidden="true" />
            <p className="mt-4 font-semibold">{state.message}</p>
            <div className="mt-6 flex justify-center gap-3">
              <button type="button" onClick={refresh} className="inline-flex h-11 items-center gap-2 rounded-lg border border-white/15 px-4 text-sm light:border-black/15">
                <RefreshCw size={15} className={refreshing ? "animate-spin" : ""} aria-hidden="true" /> Try again
              </button>
              <Link href="/contact?topic=order" className="inline-flex h-11 items-center rounded-lg bg-[#c9a96e] px-4 text-sm font-semibold text-[#070708] light:bg-[#1A1A1A] light:text-white">Contact us</Link>
            </div>
          </div>
        )}
        {state.kind === "ready" && (
          <OrderView
            order={state.order}
            photoUrl={photoUrl}
            checkedAt={checkedAt}
            refreshing={refreshing}
            onRefresh={refresh}
          />
        )}
      </div>
    </main>
  );
};

/* ── Order view ───────────────────────────────────────────────────────── */

const OrderView = ({ order, photoUrl, checkedAt, refreshing, onRefresh }: {
  order: OrderStatus; photoUrl: string | null; checkedAt: Date | null; refreshing: boolean; onRefresh: () => void;
}) => {
  const pickup = order.fulfilment?.type === "pickup";
  const firstName = (order.customer_name || "").trim().split(/\s+/)[0];
  const spec = [order.size, order.finish === "frame" ? "Framed" : order.finish === "canvas" ? "Canvas" : null].filter(Boolean).join(" · ");
  const where = pickup
    ? `Pickup${order.fulfilment?.pickup_location ? ` at ${order.fulfilment.pickup_location}` : ""}`
    : `Delivery${order.fulfilment?.city ? ` to ${[order.fulfilment.city, order.fulfilment.country].filter(Boolean).join(", ")}` : ""}`;

  return (
    <>
      <header className="flex flex-col gap-4 border-b border-white/10 pb-8 light:border-black/10 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#c9a96e] light:text-[#8a6a35]">
            Order #{order.order_id}{order.created_at ? ` · placed ${when(order.created_at)}` : ""}
          </p>
          <h1 className="mt-2 font-serif text-4xl tracking-tight sm:text-5xl">
            <Headline order={order} pickup={pickup} />
          </h1>
          {firstName && <p className="mt-2 text-white/55 light:text-black/55">Thanks for your order, {firstName}.</p>}
        </div>
        <button
          type="button"
          onClick={onRefresh}
          className="inline-flex items-center gap-2 self-start text-sm text-white/55 hover:text-white light:text-black/55 light:hover:text-black sm:self-auto"
        >
          <RefreshCw size={14} className={refreshing ? "animate-spin" : ""} aria-hidden="true" />
          {checkedAt ? `Updated ${checkedAt.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })}` : "Refresh"}
        </button>
      </header>

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        <section aria-label="Order status">
          <StatusPanel order={order} pickup={pickup} />
        </section>

        <aside className="h-fit space-y-4 lg:sticky lg:top-36">
          <div className="rounded-xl border border-white/10 bg-white/[0.025] p-4 light:border-black/10 light:bg-white">
            <div className="flex gap-4">
              <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-white/5 light:bg-black/5">
                {photoUrl && <SmartImage src={photoUrl} alt="" fill sizes="80px" className="object-cover" />}
              </div>
              <div className="min-w-0">
                <p className="truncate font-semibold">{order.photo?.title || "Fine art print"}</p>
                {spec && <p className="text-sm text-white/55 light:text-black/55">{spec}</p>}
                <p className="mt-1 font-semibold tabular-nums">{money(order.amount, order.currency)}</p>
              </div>
            </div>
            <dl className="mt-4 space-y-2 border-t border-white/10 pt-4 text-sm light:border-black/10">
              <div className="flex gap-2">
                <dt className="sr-only">Fulfilment</dt>
                {pickup ? <Store size={15} className="mt-0.5 shrink-0 text-[#c9a96e]" aria-hidden="true" /> : <MapPin size={15} className="mt-0.5 shrink-0 text-[#c9a96e]" aria-hidden="true" />}
                <dd>{where}</dd>
              </div>
              {order.payment_method && (
                <div className="flex gap-2">
                  <dt className="sr-only">Payment</dt>
                  <Smartphone size={15} className="mt-0.5 shrink-0 text-[#c9a96e]" aria-hidden="true" />
                  <dd>{PAYMENT_LABEL[order.payment_method] ?? order.payment_method}</dd>
                </div>
              )}
            </dl>
          </div>
          <Link
            href={`/contact?topic=order&order=${order.order_id}`}
            className="flex items-center gap-3 rounded-xl border border-white/10 p-4 text-sm transition hover:border-white/25 light:border-black/10 light:hover:border-black/25"
          >
            <MessageCircle size={18} className="shrink-0 text-[#c9a96e]" aria-hidden="true" />
            <span><span className="font-semibold">Question about this order?</span><br /><span className="text-white/55 light:text-black/55">Message us and we’ll reply within 48 hours.</span></span>
          </Link>
        </aside>
      </div>
    </>
  );
};

const Headline = ({ order, pickup }: { order: OrderStatus; pickup: boolean }) => {
  switch (order.status) {
    case "pending": return <>Waiting for payment</>;
    case "failed": return <>Payment didn’t go through</>;
    case "cancelled": return <>Order cancelled</>;
    case "refunded": return <>Order refunded</>;
    default: {
      const stage = STAGES.find((s) => s.id === order.current_stage) ?? STAGES[0];
      return <>{pickup ? stage.pickupLabel : stage.label}</>;
    }
  }
};

const StatusPanel = ({ order, pickup }: { order: OrderStatus; pickup: boolean }) => {
  const retry = `/checkout?order_id=${encodeURIComponent(String(order.order_id))}`;

  if (order.status === "pending") {
    const mpesa = order.payment_method === "mpesa";
    return (
      <div className="rounded-xl border border-amber-400/30 bg-amber-500/[0.07] p-6">
        <div className="flex gap-4">
          <Loader2 size={22} className="mt-0.5 shrink-0 animate-spin text-amber-300 light:text-amber-700" aria-hidden="true" />
          <div>
            <p className="font-semibold">{mpesa ? "Check your phone for the M-Pesa prompt" : "We haven’t received your payment yet"}</p>
            <p className="mt-1 text-sm leading-relaxed text-white/65 light:text-black/65">
              {mpesa
                ? "Enter your M-Pesa PIN to complete the payment. This page updates by itself as soon as it goes through."
                : "If you’ve just paid, this page will update by itself in a moment. Otherwise you can finish paying below."}
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Link href={retry} className="inline-flex h-11 items-center rounded-lg bg-[#c9a96e] px-5 text-sm font-semibold text-[#070708] light:bg-[#1A1A1A] light:text-white">
                {mpesa ? "Didn’t get a prompt? Pay again" : "Complete payment"}
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (order.status === "failed" || order.status === "cancelled" || order.status === "refunded") {
    const failed = order.status === "failed";
    return (
      <div className={`rounded-xl border p-6 ${failed ? "border-rose-400/30 bg-rose-500/[0.07]" : "border-white/10 light:border-black/10"}`}>
        <div className="flex gap-4">
          {failed
            ? <AlertTriangle size={22} className="mt-0.5 shrink-0 text-rose-300 light:text-rose-700" aria-hidden="true" />
            : <CircleSlash size={22} className="mt-0.5 shrink-0 text-white/50 light:text-black/50" aria-hidden="true" />}
          <div>
            <p className="font-semibold">
              {failed ? "Your payment wasn’t completed" : order.status === "refunded" ? "This order was refunded" : "This order was cancelled"}
            </p>
            <p className="mt-1 text-sm leading-relaxed text-white/65 light:text-black/65">
              {failed
                ? "No money was taken, or it has been reversed. You can try again with M-Pesa or a card."
                : "No further action is needed. If this wasn’t expected, please get in touch."}
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              {failed && (
                <Link href={retry} className="inline-flex h-11 items-center rounded-lg bg-[#c9a96e] px-5 text-sm font-semibold text-[#070708] light:bg-[#1A1A1A] light:text-white">Try payment again</Link>
              )}
              <Link href="/pages/gallery" className="inline-flex h-11 items-center rounded-lg border border-white/15 px-5 text-sm light:border-black/15">Browse prints</Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Paid: fulfilment timeline
  const timeline = order.timeline ?? [];
  const reachedAt = (id: string) => [...timeline].reverse().find((event) => event.stage === id)?.at;
  const noteFor = (id: string) => [...timeline].reverse().find((event) => event.stage === id && event.note)?.note;
  const currentIndex = Math.max(0, STAGES.findIndex((stage) => stage.id === order.current_stage));

  return (
    <ol className="relative" aria-label="Order progress">
      {STAGES.map((stage, index) => {
        const done = index < currentIndex;
        const current = index === currentIndex;
        const at = reachedAt(stage.id);
        const note = noteFor(stage.id);
        const Icon = index === 3 ? (pickup ? Store : Truck) : index === 4 ? Package : index === 0 ? Check : Clock;
        return (
          <li key={stage.id} className="relative flex gap-4 pb-8 last:pb-0" aria-current={current ? "step" : undefined}>
            {index < STAGES.length - 1 && (
              <span
                aria-hidden="true"
                className={`absolute left-[17px] top-10 h-[calc(100%-2.5rem)] w-0.5 ${index < currentIndex ? "bg-[#c9a96e]" : "bg-white/10 light:bg-black/10"}`}
              />
            )}
            <span
              className={`relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border ${
                done ? "border-[#c9a96e] bg-[#c9a96e] text-[#070708]"
                  : current ? "border-[#c9a96e] bg-[#c9a96e]/15 text-[#c9a96e] ring-4 ring-[#c9a96e]/15"
                  : "border-white/15 text-white/30 light:border-black/15 light:text-black/30"
              }`}
              aria-hidden="true"
            >
              {done ? <Check size={16} strokeWidth={2.5} /> : <Icon size={16} />}
            </span>
            <div className="pt-1.5">
              <p className={`font-semibold ${!done && !current ? "text-white/40 light:text-black/40" : ""}`}>
                {pickup ? stage.pickupLabel : stage.label}
              </p>
              {(done || current) && at && <p className="text-sm text-white/50 light:text-black/50">{when(at, true)}</p>}
              {current && <p className="mt-1 text-sm text-white/65 light:text-black/65">{pickup && index === 3 ? "Your print is ready. Bring your order number when you collect it." : stage.hint}</p>}
              {note && (done || current) && <p className="mt-2 rounded-lg bg-white/[0.04] px-3 py-2 text-sm light:bg-black/[0.04]">{note}</p>}
            </div>
          </li>
        );
      })}
    </ol>
  );
};

/* ── Access forms ─────────────────────────────────────────────────────── */

const VerifyForm = ({ orderId, message, onSubmit }: { orderId: string; message?: string; onSubmit: (email: string) => void }) => {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | undefined>(message);
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Enter the email you used for this order.");
      return;
    }
    onSubmit(email.trim());
  };
  return (
    <form onSubmit={submit} noValidate className="mx-auto max-w-md rounded-2xl border border-white/10 bg-white/[0.03] p-6 light:border-black/10 light:bg-white sm:p-8">
      <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#c9a96e] light:text-[#8a6a35]">Order #{orderId}</p>
      <h1 className="mt-2 font-serif text-3xl">Confirm it’s your order</h1>
      <p className="mt-2 text-sm text-white/60 light:text-black/60">Enter the email address you used at checkout to see this order. Or <Link href={`/login?next=${encodeURIComponent(`/checkout/tracker?order_id=${orderId}`)}`} className="underline underline-offset-4">sign in</Link>.</p>
      <div className="mt-6 space-y-4">
        <AuthField id="verify-email" label="Email" type="email" inputMode="email" value={email} onChange={(v) => { setEmail(v); setError(undefined); }} error={error} autoComplete="email" autoFocus />
        <AuthSubmit loading={false} loadingText="">View order</AuthSubmit>
      </div>
    </form>
  );
};

const FindOrderForm = ({ onFind }: { onFind: (orderId: string, email: string) => void }) => {
  const [orderId, setOrderId] = useState("");
  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState<{ orderId?: string; email?: string }>({});
  const submit = (event: FormEvent) => {
    event.preventDefault();
    const found: typeof errors = {};
    if (!/^\d+$/.test(orderId.replace(/^#/, "").trim())) found.orderId = "Enter your order number, e.g. 54.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) found.email = "Enter the email you used at checkout.";
    setErrors(found);
    if (!Object.keys(found).length) onFind(orderId.replace(/^#/, "").trim(), email.trim());
  };
  return (
    <form onSubmit={submit} noValidate className="mx-auto max-w-md rounded-2xl border border-white/10 bg-white/[0.03] p-6 light:border-black/10 light:bg-white sm:p-8">
      <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#c9a96e] light:text-[#8a6a35]">Order tracking</p>
      <h1 className="mt-2 font-serif text-3xl">Track your order</h1>
      <p className="mt-2 text-sm text-white/60 light:text-black/60">Your order number is in your confirmation email.</p>
      <div className="mt-6 space-y-4">
        <AuthField id="find-order" label="Order number" inputMode="numeric" value={orderId} onChange={(v) => { setOrderId(v); setErrors((e) => ({ ...e, orderId: undefined })); }} error={errors.orderId} placeholder="e.g. 54" />
        <AuthField id="find-email" label="Email" type="email" inputMode="email" value={email} onChange={(v) => { setEmail(v); setErrors((e) => ({ ...e, email: undefined })); }} error={errors.email} autoComplete="email" />
        <AuthSubmit loading={false} loadingText="">Find my order</AuthSubmit>
      </div>
    </form>
  );
};

const TrackerSkeleton = () => (
  <div className="animate-pulse" role="status" aria-label="Loading your order">
    <div className="h-4 w-40 rounded bg-white/10 light:bg-black/10" />
    <div className="mt-3 h-10 w-80 max-w-full rounded bg-white/10 light:bg-black/10" />
    <div className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="space-y-6">{[0, 1, 2, 3, 4].map((i) => <div key={i} className="h-12 rounded-lg bg-white/[0.05] light:bg-black/[0.05]" />)}</div>
      <div className="h-48 rounded-xl bg-white/[0.05] light:bg-black/[0.05]" />
    </div>
  </div>
);

export default function CheckoutTrackerPage() {
  return (
    <Suspense fallback={<div className="min-h-[100svh] bg-[#070708] light:bg-[#F9F8F3]" />}>
      <TrackerInner />
    </Suspense>
  );
}
