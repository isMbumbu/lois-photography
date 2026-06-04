import { NextRequest, NextResponse } from "next/server";

export async function GET(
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
    const url = new URL(request.url);
    const upstreamUrl = new URL(`${API_BASE}/orders/${encodeURIComponent(orderId)}/tracking`);
    const email = url.searchParams.get("email");
    const phone = url.searchParams.get("phone");
    if (email) upstreamUrl.searchParams.set("email", email);
    if (phone) upstreamUrl.searchParams.set("phone", phone);

    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };

    if (authorization) {
      headers.Authorization = authorization;
    }

    const upstream = await fetch(upstreamUrl.toString(), {
      method: "GET",
      headers,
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
    console.error("Error fetching order tracking:", error);
    return NextResponse.json(
      { error: "Failed to fetch tracking" },
      { status: 500 },
    );
  }
}
