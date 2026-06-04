import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    const API_BASE = process.env.NEXT_PUBLIC_API_URL || "https://api.isoi-photography.co.ke";
    const API_TOKEN = process.env.NEXT_PUBLIC_API_TOKEN;
    const authorization = request.headers.get("authorization") || (API_TOKEN ? `Bearer ${API_TOKEN}` : null);

    const response = await fetch(`${API_BASE}/pickup-locations`, {
      method: "GET",
      cache: "no-store",
      headers: {
        "Content-Type": "application/json",
        ...(authorization ? { Authorization: authorization } : {}),
      },
    });

    const responseText = await response.text().catch(() => "");
    let data: unknown = null;
    try {
      data = responseText ? JSON.parse(responseText) : null;
    } catch {
      data = { message: responseText };
    }

    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error("Error fetching pickup locations:", error);
    return NextResponse.json(
      { error: "Failed to fetch pickup locations" },
      { status: 500 },
    );
  }
}
