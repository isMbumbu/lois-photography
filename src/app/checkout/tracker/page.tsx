"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";

import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Check, Loader2, Truck, RefreshCw, AlertTriangle } from "lucide-react";

import { ApiRequestError } from "@/services/api";

type TrackerStatus = "pending" | "paid" | "failed" | "unknown";

type PaymentTx = {
  id?: number | string;
  order_id?: number | string;
  receipt_number?: string;
  result_code?: string | number;
  raw_response?: any;
  created_at?: string;
};

type TrackResponse = {
  order?: {
    id?: number | string;
    status?: TrackerStatus | string;
    created_at?: string;
    updated_at?: string;
    photo_id?: number | string;
    amount?: number;
    customer_email?: string;
    customer_phone?: string;
    delivery_address?: {
      address_line_1?: string;
      city?: string;
      country?: string;
    };
  };
  payment_transactions?: PaymentTx[];
  tracking?: {
    tracking_code?: string;
    courier?: string;
    timeline?: Array<{ label: string; at?: string; detail?: string }>;
  };
};

const statusToUI = (s?: string | null): { label: string; kind: "success" | "warning" | "error" | "neutral" } => {
  switch (String(s || "").toLowerCase()) {
    case "paid":
      return { label: "Paid", kind: "success" };
    case "pending":
      return { label: "Pending", kind: "warning" };
    case "failed":
      return { label: "Failed", kind: "error" };
    default:
      return { label: "Processing", kind: "neutral" };
  }
};

export default function CheckoutTrackerPage() {
  return <CheckoutTrackerInner />;
}

const CheckoutTrackerInner = () => {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("order_id");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<TrackResponse | null>(null);
  const [tick, setTick] = useState(0);

  const ui = useMemo(() => statusToUI(data?.order?.status), [data]);

  useEffect(() => {
    let alive = true;
    const run = async () => {
      if (!orderId) {
        setError("Missing order_id");
        setLoading(false);
        return;
      }

      try {
        setError(null);
        const res = await fetch(`/api/orders/track?order_id=${encodeURIComponent(orderId)}`);
        if (!res.ok) {
          const body = await res.json().catch(() => null);
          throw new ApiRequestError(body?.message || "Failed to load tracking", res.status, body);
        }
        const json = (await res.json()) as TrackResponse;
        if (!alive) return;
        setData(json);
      } catch (e: any) {
        if (!alive) return;
        const msg = e instanceof Error ? e.message : "Failed to load tracking";
        setError(msg);
        setData(null);
      } finally {
        if (alive) setLoading(false);
      }
    };

    run();

    // Poll until we reach a terminal state (or for a limited time)
    const interval = window.setInterval(() => {
      setTick((t) => t + 1);
    }, 10000);

    return () => {
      alive = false;
      window.clearInterval(interval);
    };
  }, [orderId]);

  useEffect(() => {
    if (loading) return;
    if (!orderId) return;

    const terminal = ["paid", "failed"].includes(String(data?.order?.status || "").toLowerCase());
    if (terminal) return;

    let alive = true;
    const run = async () => {
      try {
        const res = await fetch(`/api/orders/track?order_id=${encodeURIComponent(orderId)}`);
        if (!res.ok) return;
        const json = (await res.json()) as TrackResponse;
        if (!alive) return;
        setData(json);
      } catch {
        // ignore polling errors
      }
    };
    run();
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tick]);

  const timeline = data?.tracking?.timeline ?? [];
  const createdAt = data?.order?.created_at;
  const updatedAt = data?.order?.updated_at;

  return (
    <div className="min-h-[100svh] bg-[#060608] text-[#f0f0f4]">
      <style jsx>{`
        .wrap { padding: 7rem 1.5rem 5rem; max-width: 980px; margin: 0 auto; }
        .card { border: 1px solid rgba(255,255,255,0.08); background: rgba(13,13,16,0.88); border-radius: 2px; }
        .top { display:flex; align-items:center; justify-content:space-between; gap:1rem; margin-bottom: 2.5rem; }
        .back { color: rgba(240,240,244,0.38); text-decoration:none; font-weight:800; letter-spacing:0.42em; text-transform:uppercase; font-size:0.6rem; display:flex; align-items:center; gap:0.5rem; }
        .back:hover { color: rgba(240,240,244,0.85); }
        .title { font-family: 'Playfair Display', Georgia, serif; font-size: clamp(2.4rem, 5vw, 4.2rem); font-style: italic; letter-spacing:-0.02em; margin: 0.25rem 0 0; }
        .status { display:flex; flex-wrap:wrap; align-items:center; gap:1rem; margin-top:1rem; }
        .pill { padding: 0.9rem 1.1rem; border-radius: 2px; border: 1px solid rgba(255,255,255,0.08); }
        .pill.success { border-color: rgba(52,211,153,0.22); background: rgba(52,211,153,0.08); }
        .pill.warning { border-color: rgba(251,191,36,0.22); background: rgba(251,191,36,0.07); }
        .pill.error { border-color: rgba(248,113,113,0.22); background: rgba(248,113,113,0.07); }
        .pill.neutral { border-color: rgba(255,255,255,0.10); background: rgba(255,255,255,0.04); }
        .label { font-size:0.55rem; font-weight:900; letter-spacing:0.45em; text-transform:uppercase; color: rgba(240,240,244,0.38); }
        .value { font-family: 'Playfair Display', Georgia, serif; font-size: 1.9rem; font-style: italic; margin-top: 0.4rem; color: rgba(240,240,244,0.95); }
        .grid { display:grid; grid-template-columns: 1fr; gap: 1.2rem; }
        @media(min-width: 900px){ .grid { grid-template-columns: 1fr 360px; } }
        .section { padding: 1.4rem 1.5rem; }
        .row { display:flex; justify-content:space-between; gap:1rem; align-items:flex-start; padding: 0.7rem 0; border-bottom: 1px solid rgba(255,255,255,0.06); }
        .row:last-child { border-bottom:none; }
        .k { font-size:0.6rem; letter-spacing:0.4em; text-transform:uppercase; font-weight:900; color: rgba(240,240,244,0.30); }
        .v { font-size:0.9rem; color: rgba(240,240,244,0.78); }
        .timelineItem { padding: 0.85rem 0; border-bottom: 1px solid rgba(255,255,255,0.06); }
        .timelineItem:last-child { border-bottom:none; }
        .tlTop { display:flex; justify-content:space-between; gap:1rem; }
        .tlLabel { font-weight:900; letter-spacing:0.25em; text-transform:uppercase; font-size:0.65rem; color: rgba(240,240,244,0.72); }
        .tlAt { color: rgba(240,240,244,0.32); font-size:0.7rem; font-weight:700; }
        .muted { color: rgba(240,240,244,0.38); }
        .errorBox { border-color: rgba(248,113,113,0.22); background: rgba(248,113,113,0.07); padding: 1.1rem 1.25rem; border-radius: 2px; display:flex; gap:0.8rem; align-items:flex-start; }
      `}</style>

      <div className="wrap">
        <div className="top">
          <Link className="back" href="/pages/gallery">
            Back
          </Link>
          <div style={{ textAlign: "right" }}>
            <div className="label">Order Tracking</div>
            <div className="muted" style={{ fontWeight: 700 }}>
              {orderId ? `#${orderId}` : "—"}
            </div>
          </div>
        </div>

        <h1 className="title">Your delivery is being archived.</h1>

        <div className="status">
          <div className={`pill ${ui.kind}`}>
            <div className="label">Status</div>
            <div className="value">
              {loading ? "Checking…" : ui.label}
            </div>
          </div>

          <div className="pill neutral" style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
            {loading ? (
              <Loader2 className="animate-spin" size={18} />
            ) : (
              <RefreshCw size={18} />
            )}
            <div>
              <div className="label">Updates</div>
              <div className="muted" style={{ fontWeight: 800, marginTop: 4 }}>
                Polling every 10s
              </div>
            </div>
          </div>
        </div>

        <div className="grid" style={{ marginTop: "1.5rem" }}>
          <div className="card section">
            <div className="row" style={{ borderBottom: "none", paddingBottom: 0 }}>
              <div>
                <div className="k">Timeline</div>
                <div className="v muted" style={{ marginTop: 6 }}>
                  {timeline.length ? "" : "No timeline yet. We'll update as soon as payment changes."}
                </div>
              </div>
              <div style={{ display: "flex", gap: "0.6rem", alignItems: "center" }}>
                <Truck size={18} className="muted" />
              </div>
            </div>

            <div style={{ marginTop: "0.6rem" }}>
              {timeline.length ? (
                timeline.map((t, idx) => (
                  <div key={idx} className="timelineItem">
                    <div className="tlTop">
                      <div className="tlLabel">{t.label}</div>
                      <div className="tlAt">{t.at ? new Date(t.at).toLocaleString() : "—"}</div>
                    </div>
                    {t.detail && <div className="muted" style={{ marginTop: 8, lineHeight: 1.6 }}>{t.detail}</div>}
                  </div>
                ))
              ) : (
                <div className="timelineItem">
                  <div className="tlTop">
                    <div className="tlLabel">Waiting</div>
                    <div className="tlAt">{updatedAt ? new Date(updatedAt).toLocaleString() : "—"}</div>
                  </div>
                  <div className="muted" style={{ marginTop: 8, lineHeight: 1.6 }}>
                    Once payment confirms, we'll publish the next stage.
                  </div>
                </div>
              )}
            </div>

            <div style={{ marginTop: "1.2rem" }} className="muted">
              Created: {createdAt ? new Date(createdAt).toLocaleString() : "—"}
              <br />
              Updated: {updatedAt ? new Date(updatedAt).toLocaleString() : "—"}
            </div>
          </div>

          <div className="card section">
            {error ? (
              <div className="errorBox">
                <AlertTriangle size={18} />
                <div>
                  <div style={{ fontWeight: 900, letterSpacing: "0.25em", textTransform: "uppercase", fontSize: "0.7rem" }}>Tracking error</div>
                  <div className="muted" style={{ marginTop: 6, lineHeight: 1.6 }}>{error}</div>
                </div>
              </div>
            ) : null}

            <div className="row">
              <div className="k">Payment</div>
              <div className="v">
                {data?.order?.status ? (
                  <span style={{ display: "inline-flex", gap: 8, alignItems: "center" }}>
                    {String(data.order.status).toLowerCase() === "paid" ? <Check size={16} style={{ color: "#6ee7b7" }} /> : null}
                    {ui.label}
                  </span>
                ) : (
                  <span className="muted">—</span>
                )}
              </div>
            </div>

            <div className="row">
              <div className="k">Delivery address</div>
              <div className="v">
                {data?.order?.delivery_address ? (
                  <>
                    <div>{data.order.delivery_address.address_line_1 || ""}</div>
                    <div className="muted" style={{ marginTop: 4 }}>{data.order.delivery_address.city || ""}</div>
                  </>
                ) : (
                  <span className="muted">Not provided</span>
                )}
              </div>
            </div>

            <div className="row">
              <div className="k">Courier</div>
              <div className="v">{data?.tracking?.courier || <span className="muted">—</span>}</div>
            </div>

            <div className="row">
              <div className="k">Tracking code</div>
              <div className="v">{data?.tracking?.tracking_code || <span className="muted">—</span>}</div>
            </div>

            <div className="row">
              <div className="k">Latest receipt</div>
              <div className="v">
                {data?.payment_transactions?.[0]?.receipt_number ? data.payment_transactions[0].receipt_number : <span className="muted">—</span>}
              </div>
            </div>

            <div style={{ marginTop: 16, paddingTop: 16, borderTop: "1px solid rgba(255,255,255,0.06)" }} className="muted">
              Tip: keep this page open during confirmation.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

