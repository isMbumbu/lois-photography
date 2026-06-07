import { NextResponse } from "next/server";

const parseUpstreamResponse = async (response: Response) => {
  const text = await response.text().catch(() => "");
  try {
    return text ? JSON.parse(text) : null;
  } catch {
    return text ? { message: text } : null;
  }
};

export async function GET() {
  try {
    const API_BASE = process.env.NEXT_PUBLIC_API_URL || "https://api.isoi-photography.co.ke";
    const upstream = await fetch(`${API_BASE}/paypal/config`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
    });

    const data = await parseUpstreamResponse(upstream);
    return NextResponse.json(data, { status: upstream.status });
  } catch (error) {
    console.error("Error fetching PayPal config:", error);
    return NextResponse.json(
      { error: "Failed to fetch PayPal config" },
      { status: 500 },
    );
  }
}
