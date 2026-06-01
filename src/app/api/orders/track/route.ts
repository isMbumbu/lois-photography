import { NextRequest, NextResponse } from "next/server";

// Customer-facing tracking proxy endpoint.
// Reads `order_id` from querystring and proxies to your PHP backend.
// NOTE: Update BASE paths if your PHP backend differs.
export async function GET(request: NextRequest) {
  try {
    const url = new URL(request.url);
    const orderId = url.searchParams.get("order_id");

    if (!orderId) {
      return NextResponse.json({ message: "Missing order_id" }, { status: 400 });
    }

    const API_BASE = process.env.NEXT_PUBLIC_API_URL || "https://api.isoi-photography.co.ke";

    // Expectation: PHP backend implements GET /orders/track/:id (public)
    // returning { order: {...}, payment_transactions: [...], tracking: {...} }
    const upstream = await fetch(`${API_BASE}/orders/track/${encodeURIComponent(orderId)}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });

    const data = await upstream.json().catch(() => null);

    return NextResponse.json(data, { status: upstream.status });
  } catch (_e) {
    return NextResponse.json(
      { message: "Failed to load tracking" },
      { status: 500 },
    );
  }
}

