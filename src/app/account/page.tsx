"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Image as ImageIcon, LogOut, Mail, MapPin, Package, Phone, User } from "lucide-react";
import SmartImage from "@/components/SmartImage";
import OrderDetailModal from "@/components/OrderDetailModal";
import { ApiRequestError, fetchPhotos } from "@/services/api";
import { clearAuthToken, fetchCurrentCustomer, fetchCustomerOrders } from "@/services/customers";

type Customer = { id?: number | string; name?: string; email?: string; phone?: string; created_at?: string };

interface Order {
  id: number | string;
  photoId?: string;
  title: string;
  status: string;
  amount: number;
  currency: string;
  createdAt?: string;
  size?: string;
  finish?: string;
  delivery: string;
  stage?: string;
}

/* Fulfilment steps a paid order moves through (stages set by the shop in admin) */
const STAGES = [
  { id: "payment_confirmed", label: "Confirmed" },
  { id: "processing", label: "Preparing" },
  { id: "print_shop", label: "At print shop" },
  { id: "in_transit", label: "On its way" },
  { id: "delivered", label: "Delivered" },
] as const;

const OrderProgress = ({ stage, pickup }: { stage?: string; pickup: boolean }) => {
  const index = Math.max(0, STAGES.findIndex((step) => step.id === stage));
  const current = STAGES[index];
  const label = pickup && current.id === "in_transit" ? "Ready for pickup" : pickup && current.id === "delivered" ? "Collected" : current.label;
  return (
    <div className="mt-3" aria-label={`Order progress: ${label}`}>
      <div className="flex gap-1" aria-hidden="true">
        {STAGES.map((step, i) => (
          <span key={step.id} className={`h-1.5 flex-1 rounded-full ${i <= index ? "bg-[#c9a96e]" : "bg-white/10 light:bg-black/10"}`} />
        ))}
      </div>
      <p className="mt-1.5 text-xs text-white/60 light:text-black/60">
        <span className="font-semibold text-[#c9a96e] light:text-[#8a6a35]">{label}</span>
        {current.id !== "delivered" && ` · step ${index + 1} of ${STAGES.length}`}
      </p>
    </div>
  );
};

type Filter = "all" | "active" | "unpaid" | "closed";

/* Customer-facing wording for each order status */
const STATUS: Record<string, { label: string; tone: "gold" | "green" | "amber" | "red" | "grey"; bucket: Exclude<Filter, "all"> }> = {
  pending: { label: "Awaiting payment", tone: "amber", bucket: "unpaid" },
  failed: { label: "Payment didn’t go through", tone: "red", bucket: "unpaid" },
  paid: { label: "Paid", tone: "green", bucket: "active" },
  refunded: { label: "Refunded", tone: "grey", bucket: "closed" },
  cancelled: { label: "Cancelled", tone: "grey", bucket: "closed" },
};
const statusOf = (status: string) => STATUS[status] ?? { label: status || "Processing", tone: "gold" as const, bucket: "active" as const };

// Delivered orders are finished, so they belong with the closed ones
const bucketOf = (order: { status: string; stage?: string }): Exclude<Filter, "all"> =>
  order.status === "paid" && order.stage === "delivered" ? "closed" : statusOf(order.status).bucket;

const TONE_CLASS = {
  gold: "bg-[#c9a96e]/15 text-[#c9a96e] light:text-[#8a6a35]",
  green: "bg-emerald-500/15 text-emerald-300 light:text-emerald-700",
  amber: "bg-amber-500/15 text-amber-300 light:text-amber-700",
  red: "bg-rose-500/15 text-rose-300 light:text-rose-700",
  grey: "bg-white/10 text-white/60 light:bg-black/5 light:text-black/55",
};

const money = (amount: number, currency: string) =>
  new Intl.NumberFormat("en-KE", { style: "currency", currency: currency || "KES", maximumFractionDigits: 0 }).format(amount);

const niceDate = (value?: string) => {
  if (!value) return "";
  const date = new Date(value.replace(" ", "T"));
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
};

const normalizeOrder = (raw: Record<string, unknown>): Order => {
  const record = raw.order && typeof raw.order === "object" ? { ...raw, ...(raw.order as Record<string, unknown>) } : raw;
  const details = (record.details && typeof record.details === "object" ? record.details : {}) as Record<string, unknown>;
  const text = (value: unknown) => (typeof value === "string" || typeof value === "number" ? String(value) : undefined);
  const pickup = record.delivery_type === "pickup";
  return {
    id: (record.id ?? record.order_id) as number | string,
    photoId: text(record.photo_id),
    title: text(record.photo_title) || "Fine art print",
    status: String(record.status || "pending").toLowerCase(),
    amount: Number(record.amount) || 0,
    currency: text(record.currency) || "KES",
    createdAt: text(record.created_at),
    size: text(details.size),
    finish: details.finish === "frame" ? "Framed" : details.finish === "canvas" ? "Canvas" : undefined,
    delivery: pickup
      ? `Pickup${record.pickup_location_name ? ` · ${String(record.pickup_location_name)}` : ""}`
      : `Delivery${record.delivery_city ? ` to ${String(record.delivery_city)}` : ""}`,
    stage: text(record.stage),
  };
};

const AccountPage = () => {
  const router = useRouter();
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [photoUrls, setPhotoUrls] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>("all");
  const [confirmingCancel, setConfirmingCancel] = useState<Order["id"] | null>(null);
  const [cancelling, setCancelling] = useState<Order["id"] | null>(null);
  const [detailId, setDetailId] = useState<Order["id"] | null>(null);

  useEffect(() => {
    if (!window.localStorage.getItem("authToken")) {
      router.replace("/login?next=/account");
      return;
    }
    let alive = true;
    (async () => {
      try {
        const [customerResult, orderResult] = await Promise.all([fetchCurrentCustomer(), fetchCustomerOrders()]);
        if (!alive) return;
        setCustomer((customerResult.customer || null) as Customer | null);
        setOrders((orderResult.orders || []).map(normalizeOrder));
      } catch (err) {
        if (err instanceof ApiRequestError && err.status === 401) {
          clearAuthToken();
          router.replace("/login?next=/account");
          return;
        }
        if (alive) setError("We couldn’t load your account. Please refresh the page.");
      } finally {
        if (alive) setLoading(false);
      }
      // One cached request for all photos (shared with the gallery) gives every thumbnail
      try {
        const photos = await fetchPhotos() as Array<{ id: string | number; url?: string }>;
        if (alive) setPhotoUrls(Object.fromEntries(photos.filter((p) => p.url).map((p) => [String(p.id), p.url as string])));
      } catch {
        // thumbnails are optional
      }
    })();
    return () => { alive = false; };
  }, [router]);

  const counts = useMemo(() => {
    const result = { all: orders.length, active: 0, unpaid: 0, closed: 0 };
    orders.forEach((order) => { result[bucketOf(order)] += 1; });
    return result;
  }, [orders]);

  const visible = filter === "all" ? orders : orders.filter((order) => bucketOf(order) === filter);
  const firstName = (customer?.name || "").trim().split(/\s+/)[0];

  const signOut = () => {
    clearAuthToken();
    window.dispatchEvent(new StorageEvent("storage", { key: "authToken" }));
    router.replace("/login");
  };

  const cancelOrder = async (id: Order["id"]) => {
    setCancelling(id);
    setNotice(null);
    try {
      const token = window.localStorage.getItem("authToken");
      const response = await fetch(`/api/orders/${encodeURIComponent(String(id))}/cancel`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        body: JSON.stringify({ order_id: id }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) throw new Error(data?.error || data?.message || "This order couldn’t be cancelled.");
      setOrders((current) => current.map((order) => (order.id === id ? { ...order, status: "cancelled" } : order)));
      setNotice(`Order #${id} was cancelled.`);
    } catch (err) {
      setNotice(err instanceof Error ? err.message : "This order couldn’t be cancelled.");
    } finally {
      setCancelling(null);
      setConfirmingCancel(null);
    }
  };

  return (
    <main className="min-h-[100svh] bg-[#070708] px-5 pb-20 pt-28 text-white light:bg-[#F9F8F3] light:text-[#1A1A1A] sm:px-8 md:pt-36">
      <div className="mx-auto max-w-5xl">
        {loading ? (
          <AccountSkeleton />
        ) : error ? (
          <div className="rounded-xl border border-rose-400/30 bg-rose-500/10 p-6 text-rose-200 light:text-rose-800" role="alert">{error}</div>
        ) : (
          <>
            {/* Header */}
            <header className="flex flex-col gap-5 border-b border-white/10 pb-8 light:border-black/10 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#c9a96e] light:text-[#8a6a35]">Your account</p>
                <h1 className="mt-2 font-serif text-4xl tracking-tight sm:text-5xl">
                  {firstName ? `Welcome back, ${firstName}` : "Welcome back"}
                </h1>
                <p className="mt-2 text-white/55 light:text-black/55">
                  {orders.length
                    ? `${orders.length} order${orders.length === 1 ? "" : "s"}${counts.active ? ` · ${counts.active} in progress` : ""}`
                    : "Your orders and details, all in one place."}
                </p>
              </div>
              <div className="flex gap-3">
                <Link href="/pages/gallery" className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#c9a96e] px-5 text-sm font-semibold text-[#070708] transition hover:brightness-110 light:bg-[#1A1A1A] light:text-white">
                  Browse prints <ArrowRight size={15} aria-hidden="true" />
                </Link>
                <button type="button" onClick={signOut} className="inline-flex h-11 items-center gap-2 rounded-lg border border-white/15 px-4 text-sm font-medium text-white/80 transition hover:border-white/40 hover:text-white light:border-black/15 light:text-black/70 light:hover:border-black/40 light:hover:text-black">
                  <LogOut size={15} aria-hidden="true" /> Sign out
                </button>
              </div>
            </header>

            <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_300px]">
              {/* Orders */}
              <section aria-labelledby="orders-heading">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <h2 id="orders-heading" className="text-lg font-semibold">Orders</h2>
                  {orders.length > 0 && (
                    <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter orders">
                      {([
                        ["all", "All"],
                        ["active", "In progress"],
                        ["unpaid", "Unpaid"],
                        ["closed", "Closed"],
                      ] as const).map(([id, label]) => (
                        <button
                          key={id}
                          type="button"
                          role="tab"
                          aria-selected={filter === id}
                          onClick={() => setFilter(id)}
                          className={`rounded-full border px-3.5 py-1.5 text-sm transition ${
                            filter === id
                              ? "border-[#c9a96e] bg-[#c9a96e]/15 text-[#c9a96e] light:text-[#8a6a35]"
                              : "border-white/15 text-white/65 hover:border-white/35 light:border-black/15 light:text-black/60 light:hover:border-black/35"
                          }`}
                        >
                          {label} <span className="tabular-nums opacity-60">{counts[id]}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {notice && (
                  <p className="mb-4 rounded-lg border border-white/10 bg-white/[0.04] px-4 py-3 text-sm light:border-black/10 light:bg-black/[0.03]" role="status">{notice}</p>
                )}

                {orders.length === 0 ? (
                  <div className="flex flex-col items-center rounded-xl border border-dashed border-white/15 px-6 py-14 text-center light:border-black/15">
                    <Package size={30} strokeWidth={1.3} className="text-[#c9a96e]" aria-hidden="true" />
                    <p className="mt-4 text-lg font-semibold">No orders yet</p>
                    <p className="mt-1 max-w-sm text-sm text-white/55 light:text-black/55">When you buy a print, you’ll be able to follow it here from payment to delivery.</p>
                    <Link href="/pages/gallery" className="mt-6 inline-flex h-11 items-center gap-2 rounded-lg bg-[#c9a96e] px-5 text-sm font-semibold text-[#070708] light:bg-[#1A1A1A] light:text-white">
                      Explore the gallery <ArrowRight size={15} aria-hidden="true" />
                    </Link>
                  </div>
                ) : visible.length === 0 ? (
                  <p className="rounded-xl border border-white/10 px-5 py-8 text-center text-sm text-white/55 light:border-black/10 light:text-black/55">No orders in this list.</p>
                ) : (
                  <ul className="space-y-3">
                    {visible.map((order) => {
                      const status = statusOf(order.status);
                      const thumb = order.photoId ? photoUrls[order.photoId] : undefined;
                      const spec = [order.size, order.finish].filter(Boolean).join(" · ");
                      const canPay = order.status === "pending" || order.status === "failed";
                      return (
                        <li key={String(order.id)} className="rounded-xl border border-white/10 bg-white/[0.025] p-4 transition hover:border-white/20 light:border-black/10 light:bg-white light:hover:border-black/20">
                          <div className="flex gap-4">
                            <button
                              type="button"
                              onClick={() => setDetailId(order.id)}
                              className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-white/5 light:bg-black/5 sm:h-24 sm:w-24"
                              aria-label={`View details of order ${order.id}`}
                            >
                              {thumb ? (
                                <SmartImage src={thumb} alt="" fill sizes="96px" className="object-cover" />
                              ) : (
                                <ImageIcon size={20} className="absolute inset-0 m-auto text-white/25 light:text-black/25" aria-hidden="true" />
                              )}
                            </button>
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
                                <button type="button" onClick={() => setDetailId(order.id)} className="min-w-0 text-left">
                                  <p className="truncate font-semibold hover:underline">{order.title}</p>
                                </button>
                                <p className="font-semibold tabular-nums">{money(order.amount, order.currency)}</p>
                              </div>
                              <p className="mt-0.5 text-sm text-white/55 light:text-black/55">
                                #{String(order.id)} · {niceDate(order.createdAt)}{spec ? ` · ${spec}` : ""}
                              </p>
                              <p className="mt-0.5 flex items-center gap-1.5 text-sm text-white/45 light:text-black/50">
                                <MapPin size={13} aria-hidden="true" /> {order.delivery}
                              </p>
                              {order.status === "paid" && order.stage && (
                                <OrderProgress stage={order.stage} pickup={order.delivery.startsWith("Pickup")} />
                              )}
                              <div className="mt-3 flex flex-wrap items-center gap-2">
                                {!(order.status === "paid" && order.stage) && (
                                  <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${TONE_CLASS[status.tone]}`}>{status.label}</span>
                                )}
                                <span className="flex-1" />
                                {canPay && (
                                  <Link href={`/checkout?order_id=${encodeURIComponent(String(order.id))}`} className="rounded-lg bg-[#c9a96e] px-3.5 py-2 text-sm font-semibold text-[#070708] light:bg-[#1A1A1A] light:text-white">
                                    Complete payment
                                  </Link>
                                )}
                                {order.status === "paid" && (
                                  <Link href={`/checkout/tracker?order_id=${encodeURIComponent(String(order.id))}`} className="rounded-lg border border-white/15 px-3.5 py-2 text-sm font-medium transition hover:border-white/40 light:border-black/15 light:hover:border-black/40">
                                    Track order
                                  </Link>
                                )}
                                {canPay && (
                                  confirmingCancel === order.id ? (
                                    <span className="flex items-center gap-2 text-sm">
                                      Cancel this order?
                                      <button type="button" onClick={() => cancelOrder(order.id)} disabled={cancelling === order.id} className="font-semibold text-rose-300 underline underline-offset-4 disabled:opacity-50 light:text-rose-700">
                                        {cancelling === order.id ? "Cancelling…" : "Yes, cancel"}
                                      </button>
                                      <button type="button" onClick={() => setConfirmingCancel(null)} className="underline underline-offset-4 opacity-70">Keep</button>
                                    </span>
                                  ) : (
                                    <button type="button" onClick={() => setConfirmingCancel(order.id)} className="px-2 py-2 text-sm text-white/55 underline-offset-4 hover:underline light:text-black/55">
                                      Cancel
                                    </button>
                                  )
                                )}
                              </div>
                            </div>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </section>

              {/* Profile */}
              <aside className="h-fit rounded-xl border border-white/10 bg-white/[0.025] p-5 light:border-black/10 light:bg-white lg:sticky lg:top-36" aria-labelledby="details-heading">
                <h2 id="details-heading" className="text-lg font-semibold">Your details</h2>
                <dl className="mt-4 space-y-3 text-sm">
                  {[
                    { Icon: User, label: "Name", value: customer?.name },
                    { Icon: Mail, label: "Email", value: customer?.email },
                    { Icon: Phone, label: "Phone", value: customer?.phone || "Not added" },
                  ].map(({ Icon, label, value }) => (
                    <div key={label} className="flex gap-3">
                      <Icon size={16} className="mt-0.5 shrink-0 text-[#c9a96e]" aria-hidden="true" />
                      <div className="min-w-0">
                        <dt className="text-white/45 light:text-black/50">{label}</dt>
                        <dd className="break-words">{value || "—"}</dd>
                      </div>
                    </div>
                  ))}
                </dl>
                {customer?.created_at && (
                  <p className="mt-4 border-t border-white/10 pt-4 text-xs text-white/45 light:border-black/10 light:text-black/50">
                    Member since {niceDate(customer.created_at)}
                  </p>
                )}
                <p className="mt-4 text-xs leading-relaxed text-white/45 light:text-black/50">
                  Need to change your details or have a question about an order? <Link href="/contact" className="underline underline-offset-4">Contact us</Link>.
                </p>
              </aside>
            </div>
          </>
        )}
      </div>

      {detailId !== null && <OrderDetailModal orderId={detailId} onClose={() => setDetailId(null)} />}
    </main>
  );
};

const AccountSkeleton = () => (
  <div className="animate-pulse" aria-label="Loading your account" role="status">
    <div className="h-4 w-28 rounded bg-white/10 light:bg-black/10" />
    <div className="mt-3 h-10 w-72 max-w-full rounded bg-white/10 light:bg-black/10" />
    <div className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,1fr)_300px]">
      <div className="space-y-3">
        {[0, 1, 2].map((i) => <div key={i} className="h-28 rounded-xl bg-white/[0.05] light:bg-black/[0.05]" />)}
      </div>
      <div className="h-56 rounded-xl bg-white/[0.05] light:bg-black/[0.05]" />
    </div>
  </div>
);

export default AccountPage;
