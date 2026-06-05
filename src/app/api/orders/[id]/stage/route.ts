import { NextRequest, NextResponse } from "next/server";

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const params = await context.params;
    const orderId = params?.id;
    if (!orderId) return NextResponse.json({ message: "Missing order ID" }, { status: 400 });

    const API_BASE = process.env.NEXT_PUBLIC_API_URL || "https://api.isoi-photography.co.ke";
    const authorization = request.headers.get("authorization");
    const body = await request.text();

    const upstream = await fetch(`${API_BASE}/orders/${encodeURIComponent(orderId)}/stage`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        ...(authorization ? { Authorization: authorization } : {}),
      },
      body,
    });

    const data = await upstream.json().catch(() => null);
    return NextResponse.json(data, { status: upstream.status });
  } catch (error) {
    console.error("Error proxying stage update:", error);
    return NextResponse.json({ error: "Failed to update stage" }, { status: 500 });
  }
}
