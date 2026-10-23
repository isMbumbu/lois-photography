"use client";

import React, { useEffect, useState } from "react";
import SmartImage from "@/components/SmartImage";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { fetchCurrentCustomer, fetchCustomerOrders, clearAuthToken } from "@/services/customers";
import { fetchPhoto, getImageUrl, ApiRequestError } from "@/services/api";
import { ArrowUpRight, LogOut, Trash2 } from "lucide-react";
import ScrollSignal from "@/components/ScrollSignal";
import OrderDetailModal from "@/components/OrderDetailModal";

const getOrderRecord = (order: Record<string, unknown>) => (
  order.order && typeof order.order === "object"
    ? { ...order, ...(order.order as Record<string, unknown>) }
    : order
);

const getOrderValue = (order: Record<string, unknown>, keys: string[]) => {
  const record = getOrderRecord(order);
  for (const key of keys) {
    const value = record[key];
    if (value !== null && value !== undefined && value !== "") return value;
  }
  return undefined;
};

const formatOrderDate = (value: unknown) => {
  if (typeof value !== "string" && typeof value !== "number") return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleString();
};

const AccountPage = () => {
  const router = useRouter();
  const [customer, setCustomer] = useState<Record<string, unknown> | null>(null);
  const [orders, setOrders] = useState<Array<Record<string, unknown>>>([]);
  const [orderImages, setOrderImages] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<{ kind: "success" | "error" | "info"; message: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [loggedOut, setLoggedOut] = useState(false);
  const [cancelingOrderId, setCancelingOrderId] = useState<string | number | null>(null);
  const [selectedOrderId, setSelectedOrderId] = useState<string | number | null>(null);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setStatus(null);
      try {
        const customerResult = await fetchCurrentCustomer();
        setCustomer(customerResult.customer || null);
        const orderResult = await fetchCustomerOrders();
        const fetchedOrders = Array.isArray(orderResult.orders) ? orderResult.orders : [];
        setOrders(fetchedOrders);

        const missingPhotoIds = Array.from(new Set(
          fetchedOrders
            .map((order) => getOrderValue(order, ["photo_id", "photoId"]))
            .filter(Boolean)
            .filter((id) => {
              if (!id) return false;
              const key = String(id);
              return !(
                fetchedOrders.some((order) =>
                  String(getOrderValue(order, ["photo_id", "photoId"])) === key &&
                  getOrderValue(order, ["photo_url", "image_url", "photo_image_url", "imageUrl"])
                )
              );
            })
            .map((id) => String(id)),
        ));

        if (missingPhotoIds.length) {
          const images: Record<string, string> = {};
          await Promise.all(missingPhotoIds.map(async (photoId) => {
            try {
              const photoPayload = await fetchPhoto(photoId) as Record<string, unknown>;
              const photo = getOrderRecord(photoPayload);
              const rawImage =
                typeof photo?.url === "string" ? photo.url :
                typeof photo?.src === "string" ? photo.src :
                typeof photo?.image_url === "string" ? photo.image_url :
                "";
              if (rawImage) {
                images[photoId] = rawImage.startsWith("http")
                  ? rawImage
                  : getImageUrl(rawImage);
              }
            } catch {
              // ignore fetch failures for missing photo images
            }
          }));
          setOrderImages(images);
        }
      } catch (error) {
        const message = error instanceof ApiRequestError
          ? error.message
          : "Unable to load account information.";

        if (error instanceof ApiRequestError && error.status === 401) {
          clearAuthToken();
          router.push("/login");
          return;
        }

        setStatus({ kind: "error", message });
      } finally {
        setLoading(false);
      }
    };

    const token = typeof window !== "undefined" ? window.localStorage.getItem("authToken") : null;
    if (!token) {
      router.push("/login");
      return;
    }

    load();
  }, [router]);

  const resolveOrderId = (order: Record<string, unknown>): string | number | undefined => {
    const record = getOrderRecord(order);

    const maybeId = record.id;
    if (typeof maybeId === "string" || typeof maybeId === "number") return maybeId;

    const maybeOrderId = record.order_id;
    if (typeof maybeOrderId === "string" || typeof maybeOrderId === "number") return maybeOrderId;

    const maybeOrderIdAlt = record.orderId;
    if (typeof maybeOrderIdAlt === "string" || typeof maybeOrderIdAlt === "number") return maybeOrderIdAlt;

    return undefined;
  };

  const handleLogout = () => {
    clearAuthToken();
    setCustomer(null);
    setOrders([]);
    setLoggedOut(true);
  };

  const handleCancelOrder = async (orderId: string | number | undefined) => {
    if (!orderId) return;
    setCancelingOrderId(orderId);
    setStatus(null);

    try {
      const token = typeof window !== "undefined" ? window.localStorage.getItem("authToken") : null;
      const response = await fetch(`/api/orders/${encodeURIComponent(String(orderId))}/cancel`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ order_id: orderId }),
      });

      const data = await response.json().catch(() => null);
      if (!response.ok) {
        const message = data?.message || data?.error || `Cancel failed: ${response.status}`;
        throw new Error(message);
      }

      setOrders((currentOrders) =>
        currentOrders.map((order) => {
          const currentOrderId = resolveOrderId(order);
          return String(currentOrderId) === String(orderId)
            ? {
                ...order,
                status: "cancelled",
                ...(data?.order && typeof data.order === "object" ? data.order : {}),
              }
            : order;
        }),
      );

      setStatus({ kind: "success", message: `Order ${orderId} cancelled successfully.` });
    } catch (error) {
      setStatus({ kind: "error", message: error instanceof Error ? error.message : "Unable to cancel order." });
    } finally {
      setCancelingOrderId(null);
    }
  };

  return (
    <main className="min-h-screen bg-[#050505] light:bg-[#F9F8F3] text-white light:text-[#1A1A1A] selection:bg-white light:selection:bg-[#1A1A1A] selection:text-black light:selection:text-white flex flex-col justify-between relative overflow-hidden">
      <ScrollSignal label="Account" />
      <div className="h-24 md:h-32 w-full shrink-0" />

      <div className="max-w-6xl w-full mx-auto px-6 md:px-12 z-10 flex-grow flex flex-col justify-center">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 lg:gap-4">
          <div className="lg:col-span-4 space-y-8 border border-white/10 light:border-black/10 bg-slate-950/70 p-10 shadow-[0_40px_120px_-70px_rgba(0,0,0,0.8)]">
            <div className="space-y-4">
              <span className="text-[10px] font-black tracking-[0.6em] text-white/40 light:text-black/40 uppercase block">Account // Profile</span>
              <h1 className="font-serif text-6xl md:text-7xl italic tracking-tight leading-[0.88] block">My Account</h1>
            </div>
            <div className="h-px w-16 bg-white/10 light:bg-black/10" />
            <p className="text-[10px] leading-relaxed uppercase tracking-[0.35em] text-white/50 light:text-black/50 max-w-[260px]">Manage your customer profile and view your order collection history.</p>
          </div>

          <div className="lg:col-span-8 space-y-12 lg:pl-20">
            {status ? (
              <div className={`rounded-2xl p-6 ${status.kind === "success" ? "bg-emerald-500/10 border border-emerald-400/20" : "bg-rose-500/10 border border-rose-400/20"}`}>
                <p className="text-[9px] uppercase tracking-[0.3em] font-bold text-white/80 light:text-black/80 mb-2">{status.kind === "success" ? "✓ Success" : "✕ Error"}</p>
                <p className="text-sm text-white/70 light:text-black/70">{status.message}</p>
              </div>
            ) : null}

            {loggedOut ? (
              <div className="rounded-2xl p-6 bg-white/5 light:bg-black/5 border border-white/10 light:border-black/10">
                <p className="text-sm text-white/70 light:text-black/70 mb-4">You have been logged out successfully.</p>
                <Link href="/login" className="inline-block text-[10px] uppercase tracking-[0.4em] border border-white/10 light:border-black/10 rounded-full px-8 py-3 hover:border-white/40 light:hover:border-black/40 transition-all">
                  Sign in again
                </Link>
              </div>
            ) : null}

            {loading ? (
              <div className="flex items-center gap-4 py-12">
                <div className="w-3 h-3 rounded-full bg-white light:bg-[#1A1A1A] animate-pulse" />
                <p className="text-[11px] uppercase tracking-[0.3em] text-white/60 light:text-black/60">Loading account…</p>
              </div>
            ) : customer ? (
              <div className="space-y-16">
                {/* Profile Section */}
                <div className="space-y-6">
                  <div>
                    <h2 className="text-[9px] uppercase tracking-[0.4em] text-white/20 light:text-black/20 font-bold mb-2">Profile Information</h2>
                    <div className="h-px w-8 bg-white/20 light:bg-black/20 mb-8" />
                  </div>
                  <div className="space-y-6">
                    <div className="group">
                      <label className="text-[9px] uppercase tracking-[0.4em] text-white/20 light:text-black/20 font-bold">Name</label>
                      <p className="font-serif text-2xl md:text-3xl italic py-4 border-b border-white/10 light:border-black/10">{String(customer.name ?? "—")}</p>
                    </div>
                    <div className="group">
                      <label className="text-[9px] uppercase tracking-[0.4em] text-white/20 light:text-black/20 font-bold">Email</label>
                      <p className="font-serif text-2xl md:text-3xl italic py-4 border-b border-white/10 light:border-black/10">{String(customer.email ?? "—")}</p>
                    </div>
                    <div className="group">
                      <label className="text-[9px] uppercase tracking-[0.4em] text-white/20 light:text-black/20 font-bold">Phone</label>
                      <p className="font-serif text-2xl md:text-3xl italic py-4 border-b border-white/10 light:border-black/10">{String(customer.phone ?? "—") || "Not provided"}</p>
                    </div>
                    <div className="group">
                      <label className="text-[9px] uppercase tracking-[0.4em] text-white/20 light:text-black/20 font-bold">Status</label>
                      <p className="font-serif text-2xl md:text-3xl italic py-4 border-b border-white/10 light:border-black/10">
                        <span className="inline-flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-emerald-400" />
                          {String(customer.status ?? "Active")}
                        </span>
                      </p>
                    </div>
                  </div>
                </div>

                {/* Orders Section */}
                <div className="space-y-6">
                  <div>
                    <h2 className="text-[9px] uppercase tracking-[0.4em] text-white/20 light:text-black/20 font-bold mb-2">Recent Orders</h2>
                    <div className="h-px w-8 bg-white/20 light:bg-black/20 mb-8" />
                  </div>
                  {orders.length ? (
                    <div className="space-y-4">
                      {orders.map((order, index) => {
                        const record = getOrderRecord(order);
                        const photoId = getOrderValue(record, ["photo_id", "photoId"]);
                        const orderId = resolveOrderId(order);
                        const photoTitle = String(getOrderValue(record, ["photo_title", "title", "photoTitle"]) ?? photoId ?? "Untitled work");
                        const photoImageRaw = String(
                          getOrderValue(record, ["photo_url", "image_url", "photo_image_url", "imageUrl"]) || orderImages[String(photoId)] || ""
                        );
                        const photoImage = photoImageRaw
                          ? photoImageRaw.startsWith("http")
                            ? photoImageRaw
                            : getImageUrl(photoImageRaw)
                          : null;
                        const href = orderId
                          ? `/checkout/tracker?order_id=${encodeURIComponent(String(orderId))}`
                          : "/account";

                        const orderStatus = String(getOrderValue(record, ["status", "payment_status"]) ?? "pending").toLowerCase();
                        const cancelable = ["pending", "failed", "created"].includes(orderStatus);
                        return (
                          <div
                            key={String(orderId ?? index)}
                            className="group block border border-white/10 light:border-black/10 bg-slate-950/70 p-0 shadow-[0_30px_80px_-45px_rgba(0,0,0,0.7)] transition-transform duration-200 hover:-translate-y-0.5 hover:border-white/20 light:hover:border-black/20 hover:bg-slate-900/95"
                            onClick={() => {
                              if (orderId) {
                                setSelectedOrderId(orderId);
                              }
                            }}
                          >
                            <div className="flex items-start justify-between gap-4 border-b border-white/10 light:border-black/10 p-5">
                              <div className="text-sm uppercase tracking-[0.35em] text-white/50 light:text-black/50">Order #{String(orderId ?? index)}</div>
                              <span className="inline-flex items-center gap-2 border border-white/10 light:border-black/10 bg-black/40 px-3 py-2 text-[11px] uppercase tracking-[0.35em] text-white/70 light:text-black/70">
                                <ArrowUpRight size={14} />
                                Track
                              </span>
                            </div>
                            <div className="flex flex-col md:flex-row gap-4 p-6">
                              <div className="relative h-44 w-full overflow-hidden bg-slate-900/90 md:h-40 md:w-40">
                                {photoImage ? (
                                  <SmartImage
                                    src={photoImage}
                                    alt={photoTitle}
                                    fill
                                    sizes="(max-width: 768px) 100vw, 160px"
                                    className="object-cover transition duration-300 group-hover:scale-[1.02]"
                                  />
                                ) : (
                                  <div className="flex h-full w-full items-center justify-center bg-white/5 light:bg-black/5 text-[11px] uppercase tracking-[0.4em] text-white/40 light:text-black/40">
                                    No image
                                  </div>
                                )}
                              </div>

                              <div className="flex-1 space-y-4">
                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                  <div>
                                    <p className="text-[9px] uppercase tracking-[0.4em] text-white/40 light:text-black/40 font-bold mb-2">Photo</p>
                                    <p className="text-lg font-serif italic">{photoTitle}</p>
                                  </div>
                                  <div>
                                    <p className="text-[9px] uppercase tracking-[0.4em] text-white/40 light:text-black/40 font-bold mb-2">Order ID</p>
                                    <p className="text-lg font-serif italic">{String(orderId ?? index)}</p>
                                  </div>
                                </div>

                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                  <div>
                                    <p className="text-[9px] uppercase tracking-[0.4em] text-white/40 light:text-black/40 font-bold mb-2">Amount</p>
                                    <p className="text-lg font-serif italic">{String(getOrderValue(record, ["currency"]) ?? "KES")} {String(getOrderValue(record, ["amount", "total"]) ?? "—")}</p>
                                  </div>
                                  <div>
                                    <p className="text-[9px] uppercase tracking-[0.4em] text-white/40 light:text-black/40 font-bold mb-2">Status</p>
                                    <p className="text-lg font-serif italic capitalize">{orderStatus}</p>
                                  </div>
                                </div>

                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                  <div>
                                    <p className="text-[9px] uppercase tracking-[0.4em] text-white/40 light:text-black/40 font-bold mb-2">Original price</p>
                                    <p className="text-sm text-white/60 light:text-black/60">{getOrderValue(record, ["photo_price"]) ? `${String(getOrderValue(record, ["currency"]) ?? "KES")} ${String(getOrderValue(record, ["photo_price"]))}` : "—"}</p>
                                  </div>
                                  <div>
                                    <p className="text-[9px] uppercase tracking-[0.4em] text-white/40 light:text-black/40 font-bold mb-2">Created</p>
                                    <p className="text-sm text-white/60 light:text-black/60">{formatOrderDate(getOrderValue(record, ["created_at", "createdAt"]))}</p>
                                  </div>
                                </div>
                                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                  <div className="text-[10px] uppercase tracking-[0.35em] font-bold text-white/50 light:text-black/50">
                                    View order status →
                                  </div>
                                  {cancelable && (
                                    <button
                                      type="button"
                                      onClick={(event) => {
                                        event.stopPropagation();
                                        handleCancelOrder(orderId as string | number | undefined);
                                      }}
                                      disabled={Boolean(cancelingOrderId === orderId)}
                                      className="inline-flex items-center gap-2 border border-white/10 light:border-black/10 bg-black/30 px-3 py-2 text-[11px] uppercase tracking-[0.35em] text-white/75 light:text-black/75 transition hover:bg-white/10 light:hover:bg-black/10 disabled:cursor-not-allowed disabled:opacity-40"
                                    >
                                      <Trash2 size={14} />
                                      Cancel order
                                    </button>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-sm text-white/60 light:text-black/60">No orders found yet. Create your first order and return here to track progress.</p>
                  )}
                </div>

                {selectedOrderId ? (
                  <OrderDetailModal
                    orderId={selectedOrderId}
                    onClose={() => setSelectedOrderId(null)}
                    isAdmin={Boolean(customer?.is_admin || customer?.role === "admin")}
                  />
                ) : null}

                {/* Session Actions */}
                <div className="space-y-6 pt-8 border-t border-white/10 light:border-black/10">
                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-3 px-8 py-4 border border-white/10 light:border-black/10 rounded-full hover:border-white/40 light:hover:border-black/40 hover:bg-white/5 light:hover:bg-black/5 transition-all group"
                  >
                    <LogOut size={16} className="group-hover:translate-x-1 transition-transform" />
                    <span className="text-[10px] uppercase tracking-[0.4em] font-black">Logout</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                <p className="text-sm text-white/60 light:text-black/60">Not signed in. Access your customer account to view details and order history.</p>
                <div className="flex gap-4">
                  <Link href="/login" className="inline-block text-[10px] uppercase tracking-[0.4em] border border-white/10 light:border-black/10 rounded-full px-8 py-3 hover:border-white/40 light:hover:border-black/40 transition-all">
                    Sign in
                  </Link>
                  <Link href="/register" className="inline-block text-[10px] uppercase tracking-[0.4em] border border-white/10 light:border-black/10 rounded-full px-8 py-3 hover:border-white/40 light:hover:border-black/40 transition-all">
                    Create account
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <footer className="w-full py-10 px-6 md:px-12 flex justify-between items-end">
        <div className="space-y-2">
          <div className="flex gap-4 items-center">
            <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
            <p className="text-[8px] uppercase tracking-[0.8em] font-bold">Account System Live</p>
          </div>
          <p className="text-[7px] uppercase tracking-[0.5em] text-white/20 light:text-black/20">ISOI LUSEKA © 2026</p>
        </div>
        <div className="text-right">
          <p className="text-[8px] uppercase tracking-[0.8em] font-bold">Nairobi // KE</p>
          <p className="text-[7px] uppercase tracking-[0.5em] text-white/20 light:text-black/20">36.8219° E, 1.2921° S</p>
        </div>
      </footer>
    </main>
  );
};

export default AccountPage;
