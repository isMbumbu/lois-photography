"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";

const PaymentsCancelClient = () => {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("order_id");

  return (
    <div className="payment-page">
      <style>{`
        .payment-page {
          min-height: 100svh;
          background: #060608;
          color: #f0f0f4;
          font-family: 'Inter', ui-sans-serif, system-ui, sans-serif;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 3rem 1.5rem;
        }
        [data-theme="light"] .payment-page { background: #F9F8F3; color: #1A1A1A; }
        [data-theme="light"] .payment-card {
          background: #FFFFFF;
          border-color: rgba(26,26,26,0.10);
          box-shadow: 0 28px 80px rgba(0,0,0,0.08);
        }
        [data-theme="light"] .payment-card p { color: rgba(26,26,26,0.68); }
        [data-theme="light"] .payment-card .meta strong { color: #9A7A45; }
        .payment-card {
          width: min(620px, 100%);
          background: #0d0d10;
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 18px;
          padding: 2.25rem;
          box-shadow: 0 28px 80px rgba(0,0,0,0.35);
        }
        .payment-card h1 {
          margin: 0 0 1rem;
          font-family: 'Playfair Display', Georgia, serif;
          font-size: clamp(2.2rem, 4vw, 3rem);
          font-style: italic;
          letter-spacing: -0.03em;
        }
        .payment-card p {
          margin: 0 0 1.5rem;
          color: rgba(240,240,244,0.72);
          line-height: 1.8;
        }
        .payment-card .meta {
          display: grid;
          gap: 0.5rem;
          margin-bottom: 1.75rem;
        }
        .payment-card .meta strong {
          display: block;
          color: #c9a96e;
          font-size: 0.95rem;
        }
        .payment-card a {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.95rem 1.2rem;
          background: #c9a96e;
          color: #060608;
          text-decoration: none;
          font-weight: 700;
          border-radius: 999px;
        }
      `}</style>
      <div className="payment-card">
        <h1>Payment cancelled</h1>
        <p>
          Your payment was not completed. If this was accidental, you can retry the checkout process.
          Otherwise, contact support for help with your order.
        </p>
        {orderId && (
          <div className="meta">
            <strong>Order ID</strong>
            <span>#{orderId}</span>
          </div>
        )}
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          {orderId ? (
            <Link href={`/checkout/tracker?order_id=${encodeURIComponent(String(orderId))}`}>View order status</Link>
          ) : null}
          <Link href="/pages/gallery">Back to gallery</Link>
        </div>
      </div>
    </div>
  );
};

export default PaymentsCancelClient;
