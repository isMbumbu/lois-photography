import { NextRequest, NextResponse } from "next/server";

const API_BASE =
  process.env.API_URL ??
  process.env.NEXT_PUBLIC_API_URL ??
  "https://api.isoi-photography.co.ke";

export async function GET(request: NextRequest) {
  const authorization = request.headers.get("authorization");

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (authorization) headers.Authorization = authorization;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  try {
    const response = await fetch(`${API_BASE}/photos`, {
      headers,
      signal: controller.signal,
      cache: "no-store",
    });

    clearTimeout(timeout);

    const data = await response.json().catch(() => null);

    if (!response.ok) {
      console.error(`[/api/photos] upstream ${response.status}`, data);
      return NextResponse.json(
        data || { error: `API responded with status: ${response.status}` },
        { status: response.status },
      );
    }

    return NextResponse.json(data);
  } catch (error: unknown) {
    clearTimeout(timeout);

    const isAbort =
      error instanceof Error &&
      (error.name === "AbortError" || error.message.includes("aborted"));

    console.error("[/api/photos] fetch failed:", error);

    return NextResponse.json(
      { error: isAbort ? "API request timed out" : "Failed to fetch photos" },
      { status: 503 },
    );
  }
}