import { NextRequest, NextResponse } from "next/server";

const toRecord = (value: unknown): Record<string, unknown> | null => (
  value && typeof value === "object" && !Array.isArray(value)
    ? value as Record<string, unknown>
    : null
);

const getStringValue = (record: Record<string, unknown>, keys: string[]) => {
  for (const key of keys) {
    const value = record[key];
    if (typeof value === "string" && value.trim()) return value.trim();
    if (typeof value === "number" && Number.isFinite(value)) return String(value);
  }
  return "";
};

const hasPayPalCheckoutReference = (payload: unknown) => {
  const records = [toRecord(payload), toRecord(toRecord(payload)?.order), toRecord(toRecord(payload)?.data)].filter(Boolean) as Array<Record<string, unknown>>;

  for (const record of records) {
    const value = getStringValue(record, [
      "paypal_approval_url",
      "paypal_url",
      "approval_url",
      "approvalUrl",
      "redirect_url",
      "redirectUrl",
      "paypal_order_id",
      "paypalOrderId",
    ]);

    if (value) return true;

    for (const key of ["paypal", "payment"]) {
      const nested = toRecord(record[key]);
      if (!nested) continue;
      if (getStringValue(nested, ["approval_url", "redirect_url", "order_id", "id"])) return true;
    }
  }

  return false;
};

// The backend prices every order from the photo record and converts KES to USD for PayPal
// itself, so the browser's amount and currency are not forwarded.
const prepareOrderPayload = (body: Record<string, unknown>) => {
  const payload = { ...body };
  delete payload.amount;
  delete payload.currency;
  return payload;
};

export async function POST(request: NextRequest) {
  try {
    const API_BASE = process.env.NEXT_PUBLIC_API_URL || "https://api.isoi-photography.co.ke";
    const API_TOKEN = process.env.NEXT_PUBLIC_API_TOKEN;
    const body = await request.json().catch(() => null);
    const authorization = request.headers.get("authorization") || (API_TOKEN ? `Bearer ${API_TOKEN}` : null);

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { error: "Invalid order payload" },
        { status: 400 },
      );
    }

    const payload = prepareOrderPayload(body as Record<string, unknown>);

    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };

    if (authorization) {
      headers.Authorization = authorization;
    }

    const response = await fetch(`${API_BASE}/orders`, {
      method: "POST",
      headers,
      body: JSON.stringify(payload),
      cache: "no-store",
    });

    const responseText = await response.text().catch(() => "");
    let data: unknown = null;

    try {
      data = responseText ? JSON.parse(responseText) : null;
    } catch {
      data = { message: responseText };
    }

    const paymentMethod = typeof payload.payment_method === "string"
      ? payload.payment_method.toLowerCase()
      : "";
    if (response.ok && paymentMethod === "paypal" && !hasPayPalCheckoutReference(data)) {
      return NextResponse.json(
        {
          error: "PayPal checkout could not be created.",
          message: "The order API returned success without a PayPal approval URL or PayPal order ID.",
          order: data,
        },
        { status: 502 },
      );
    }

    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error("Error creating order:", error);
    return NextResponse.json(
      { error: "Failed to create order" },
      { status: 500 },
    );
  }
}
