"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";

type TrackingEntry = {
  stage: string;
  timestamp?: string;
  time?: string;
  notes?: string;
};

export default function OrderDetailModal({
  orderId,
  onClose,
  isAdmin = false,
}: {
  orderId: string | number;
  onClose: () => void;
  isAdmin?: boolean;
}) {
  const [loading, setLoading] = useState(true);
  const [order, setOrder] = useState<Record<string, any> | null>(null);
  const [tracking, setTracking] = useState<TrackingEntry[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [stage, setStage] = useState<string>("");
  const [notes, setNotes] = useState<string>("");
  const [updating, setUpdating] = useState(false);
  const router = useRouter();

  const paymentStatus = String(order?.payment_status ?? order?.status ?? order?.paymentStatus ?? order?.state ?? "unknown").toLowerCase();
  const paymentMethod = String(order?.payment_method ?? order?.paymentMethod ?? order?.method ?? "—");
  const canRetryPayment = ["failed", "cancelled", "payment_failed"].includes(paymentStatus);

  const handleRetryPayment = () => {
    if (!orderId) return;
    router.push(`/checkout?order_id=${encodeURIComponent(String(orderId))}`);
  };

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const token = typeof window !== "undefined" ? window.localStorage.getItem("authToken") : null;
        const res = await fetch(`/api/orders/${encodeURIComponent(String(orderId))}/tracking`, {
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
        });
        const data = await res.json().catch(() => null);
        if (!res.ok) throw new Error(data?.message || `Tracking load failed: ${res.status}`);
        if (!mounted) return;
        setOrder(data?.order ?? data ?? null);
        const timeline = data?.tracking ?? data?.tracking_timeline ?? data?.fulfillment ?? [];
        setTracking(Array.isArray(timeline) ? timeline : []);
      } catch (err) {
        setError(err instanceof Error ? err.message : String(err));
      } finally {
        setLoading(false);
      }
    };

    load();
    return () => { mounted = false; };
  }, [orderId]);

  const handleUpdateStage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stage) return;
    setUpdating(true);
    try {
      const token = typeof window !== "undefined" ? window.localStorage.getItem("authToken") : null;
      const res = await fetch(`/api/orders/${encodeURIComponent(String(orderId))}/stage`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ stage, notes }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error(data?.message || `Update failed: ${res.status}`);
      // refresh tracking
      const refreshToken = typeof window !== "undefined" ? window.localStorage.getItem("authToken") : null;
      const trackingRes = await fetch(`/api/orders/${encodeURIComponent(String(orderId))}/tracking`, {
        headers: {
          "Content-Type": "application/json",
          ...(refreshToken ? { Authorization: `Bearer ${refreshToken}` } : {}),
        },
      });
      const trackingData = await trackingRes.json().catch(() => null);
      setTracking(Array.isArray(trackingData?.tracking) ? trackingData.tracking : trackingData?.tracking ?? []);
      setNotes("");
      setStage("");
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
      <div className="absolute inset-0 bg-black/70 light:bg-[#1A1A1A]/40" onClick={onClose} />
      <div className="relative max-w-3xl w-full bg-slate-900 border border-white/10 light:border-black/10 rounded-2xl p-6 z-10">
        <div className="flex items-start justify-between gap-4 mb-4">
          <h3 className="text-lg font-bold">Order #{String(orderId)}</h3>
          <button onClick={onClose} className="p-1 rounded hover:bg-white/5 light:hover:bg-black/5">
            <X />
          </button>
        </div>

        {loading ? (
          <p className="text-sm text-white/60 light:text-black/60">Loading…</p>
        ) : error ? (
          <div className="text-sm text-rose-400">{error}</div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <p className="text-[10px] uppercase text-white/40 light:text-black/40">Customer</p>
                <p className="font-serif italic">{String(order?.customer_name ?? order?.name ?? order?.customer?.name ?? "—")}</p>
                <p className="text-sm text-white/60 light:text-black/60">{String(order?.customer_email ?? order?.email ?? order?.customer?.email ?? "—")}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase text-white/40 light:text-black/40">Total</p>
                <p className="font-serif italic">{String(order?.currency ?? "KES")} {String(order?.amount ?? order?.total ?? "—")}</p>
                <p className="text-sm text-white/60 light:text-black/60">Created: {String(order?.created_at ?? order?.createdAt ?? "—")}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <p className="text-[10px] uppercase text-white/40 light:text-black/40">Payment Status</p>
                <p className="font-serif italic capitalize">{paymentStatus === "unknown" ? "—" : paymentStatus}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase text-white/40 light:text-black/40">Payment Method</p>
                <p className="font-serif italic capitalize">{paymentMethod ?? "—"}</p>
              </div>
            </div>

            <div>
              <p className="text-[10px] uppercase text-white/40 light:text-black/40">Fulfillment Timeline</p>
              <div className="mt-3 space-y-2 max-h-60 overflow-auto pr-2">
                {tracking.length ? tracking.map((t, i) => (
                  <div key={i} className="p-3 bg-black/30 border border-white/5 light:border-black/5 rounded">
                    <div className="flex items-center justify-between">
                      <div className="font-semibold capitalize">{t.stage}</div>
                      <div className="text-xs text-white/50 light:text-black/50">{t.timestamp ?? t.time ?? "—"}</div>
                    </div>
                    {t.notes ? <div className="text-sm text-white/60 light:text-black/60 mt-1">{t.notes}</div> : null}
                  </div>
                )) : <p className="text-sm text-white/60 light:text-black/60">No tracking information available.</p>}
              </div>
            </div>

            {canRetryPayment ? (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleRetryPayment}
                  className="px-4 py-2 bg-amber-500 text-slate-950 rounded hover:bg-amber-400 transition"
                >
                  Retry payment
                </button>
              </div>
            ) : null}

            {isAdmin ? (
              <form onSubmit={handleUpdateStage} className="space-y-3">
                <p className="text-[10px] uppercase text-white/40 light:text-black/40">Update Stage</p>
                <div className="flex gap-2">
                  <select className="flex-1 bg-black/30 border border-white/5 light:border-black/5 p-2 rounded" value={stage} onChange={(e) => setStage(e.target.value)}>
                    <option value="">Select stage…</option>
                    <option value="pending">pending</option>
                    <option value="payment_confirmed">payment_confirmed</option>
                    <option value="processing">processing</option>
                    <option value="print_shop">print_shop</option>
                    <option value="in_transit">in_transit</option>
                    <option value="delivered">delivered</option>
                    <option value="cancelled">cancelled</option>
                  </select>
                </div>
                <textarea className="w-full bg-black/30 border border-white/5 light:border-black/5 p-2 rounded" placeholder="Optional notes" value={notes} onChange={(e) => setNotes(e.target.value)} />
                <div className="flex justify-end">
                  <button type="submit" disabled={updating || !stage} className="px-4 py-2 bg-emerald-600 rounded disabled:opacity-50">{updating ? "Updating…" : "Update stage"}</button>
                </div>
              </form>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
}
