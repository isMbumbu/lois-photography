import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const API_BASE = process.env.NEXT_PUBLIC_API_URL || "https://api.isoi-photography.co.ke";
    const body = await request.json();

    const response = await fetch(`${API_BASE}/customers/register-request`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    const data = await response.json().catch(() => null);
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error("Error proxying register request:", error);
    return NextResponse.json({ error: "Failed to create registration request" }, { status: 500 });
  }
}
