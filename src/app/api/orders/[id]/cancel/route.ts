import { NextRequest, NextResponse } from "next/server";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const params = await context.params;
    const orderId = params?.id;

    if (!orderId) {
      return NextResponse.json(
        { message: "Missing order ID" },
        { status: 400 },
      );
    }

    const API_BASE = process.env.NEXT_PUBLIC_API_URL || "https://api.isoi-photography.co.ke";
    const authorization = request.headers.get("authorization");

    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };

    if (authorization) {
      headers.Authorization = authorization;
    }

    const requestBodyText = await request.text();
    let upstreamBody: string | undefined = requestBodyText;

    if (!requestBodyText) {
      upstreamBody = JSON.stringify({ order_id: orderId });
    } else {
      try {
        const parsed = JSON.parse(requestBodyText);
        if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
          parsed.order_id = parsed.order_id ?? orderId;
          upstreamBody = JSON.stringify(parsed);
        } else {
          upstreamBody = JSON.stringify({ order_id: orderId });
        }
      } catch {
        upstreamBody = JSON.stringify({ order_id: orderId });
      }
    }

    const upstreamUrl = `${API_BASE}/orders/${encodeURIComponent(orderId)}/cancel`;
    const upstream = await fetch(upstreamUrl, {
      method: "POST",
      headers,
      body: upstreamBody,
    });

    const upstreamText = await upstream.text().catch(() => "");
    let data: unknown = null;
    try {
      data = upstreamText ? JSON.parse(upstreamText) : null;
    } catch {
      data = upstreamText;
    }

    return NextResponse.json(data, { status: upstream.status });
  } catch (error) {
    console.error("Error cancelling order:", error);
    return NextResponse.json(
      { error: "Failed to cancel order" },
      { status: 500 },
    );
  }
}
