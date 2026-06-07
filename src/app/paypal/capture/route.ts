import { NextRequest, NextResponse } from "next/server";

const parseUpstreamResponse = async (response: Response) => {
  const text = await response.text().catch(() => "");
  try {
    return text ? JSON.parse(text) : null;
  } catch {
    return text ? { message: text } : null;
  }
};

export async function POST(request: NextRequest) {
  try {
    const API_BASE = process.env.NEXT_PUBLIC_API_URL || "https://api.isoi-photography.co.ke";
    const API_TOKEN = process.env.NEXT_PUBLIC_API_TOKEN;
    const authorization = request.headers.get("authorization") || (API_TOKEN ? `Bearer ${API_TOKEN}` : null);
    const body = await request.json().catch(() => null);

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { error: "Invalid PayPal capture payload" },
        { status: 400 },
      );
    }

    const upstream = await fetch(`${API_BASE}/paypal/capture`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(authorization ? { Authorization: authorization } : {}),
      },
      body: JSON.stringify(body),
      cache: "no-store",
    });

    const data = await parseUpstreamResponse(upstream);
    return NextResponse.json(data, { status: upstream.status });
  } catch (error) {
    console.error("Error capturing PayPal order:", error);
    return NextResponse.json(
      { error: "Failed to capture PayPal order" },
      { status: 500 },
    );
  }
}
