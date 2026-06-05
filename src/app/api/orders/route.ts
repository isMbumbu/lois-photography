import { NextRequest, NextResponse } from "next/server";

const PAYPAL_SUPPORTED_CURRENCIES = new Set([
  "AUD",
  "BRL",
  "CAD",
  "CHF",
  "CZK",
  "DKK",
  "EUR",
  "GBP",
  "HKD",
  "HUF",
  "ILS",
  "JPY",
  "MXN",
  "MYR",
  "NOK",
  "NZD",
  "PHP",
  "PLN",
  "SEK",
  "SGD",
  "THB",
  "TWD",
  "USD",
]);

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

const getOnlinePayPalConversionRate = async (sourceCurrency: string, targetCurrency: string) => {
  if (sourceCurrency !== "KES" || targetCurrency !== "USD") return null;

  const response = await fetch(
    `https://api.exchangerate.host/latest?base=${encodeURIComponent(sourceCurrency)}&symbols=${encodeURIComponent(targetCurrency)}`,
  );

  if (!response.ok) {
    throw new Error(`Failed to fetch live conversion rate: ${response.status}`);
  }

  const data = await response.json();
  const rate = Number(data?.rates?.[targetCurrency]);

  if (!Number.isFinite(rate) || rate <= 0) {
    throw new Error("Invalid live conversion rate response.");
  }

  return rate;
};

const getPayPalCurrencyConversion = async (currency: string) => {
  const targetCurrency = (process.env.PAYPAL_CURRENCY || process.env.NEXT_PUBLIC_PAYPAL_CURRENCY || "USD").toUpperCase();
  const sourceCurrency = currency.toUpperCase();
  const rateKey = `PAYPAL_${sourceCurrency}_TO_${targetCurrency}_RATE`;
  const fallbackRate = Number(process.env[rateKey] || process.env.PAYPAL_CURRENCY_CONVERSION_RATE || "");

  if (!PAYPAL_SUPPORTED_CURRENCIES.has(targetCurrency)) {
    return { error: `Configured PayPal currency ${targetCurrency} is not supported.` };
  }

  let rate: number | null = null;
  try {
    rate = await getOnlinePayPalConversionRate(sourceCurrency, targetCurrency);
  } catch (error) {
    console.warn("Live PayPal conversion fetch failed:", error);
    if (Number.isFinite(fallbackRate) && fallbackRate > 0) {
      rate = fallbackRate;
    }
  }

  if (!Number.isFinite(rate) || rate === null || rate <= 0) {
    return { error: `PayPal does not support ${sourceCurrency}. Configure ${rateKey} to convert checkout totals to ${targetCurrency}.` };
  }

  return { rate, targetCurrency };
};

const prepareOrderPayload = async (body: Record<string, unknown>) => {
  const paymentMethod = typeof body.payment_method === "string" ? body.payment_method.toLowerCase() : "";
  const currency = typeof body.currency === "string" && body.currency.trim() ? body.currency.trim().toUpperCase() : "KES";

  if (paymentMethod !== "paypal" || PAYPAL_SUPPORTED_CURRENCIES.has(currency)) {
    return { payload: body };
  }

  const conversion = await getPayPalCurrencyConversion(currency);
  if ("error" in conversion) return { error: conversion.error };

  const amount = Number(body.amount);
  if (!Number.isFinite(amount) || amount <= 0) {
    return { error: "Invalid PayPal checkout amount." };
  }

  const convertedAmount = Number((amount * conversion.rate).toFixed(2));

  return {
    payload: {
      ...body,
      amount: convertedAmount,
      currency: conversion.targetCurrency,
      original_amount: amount,
      original_currency: currency,
      currency_conversion_rate: conversion.rate,
    },
  };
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

    const prepared = await prepareOrderPayload(body as Record<string, unknown>);
    if ("error" in prepared) {
      return NextResponse.json(
        { error: prepared.error },
        { status: 400 },
      );
    }

    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };

    if (authorization) {
      headers.Authorization = authorization;
    }

    const response = await fetch(`${API_BASE}/orders`, {
      method: "POST",
      headers,
      body: JSON.stringify(prepared.payload),
      cache: "no-store",
    });

    const responseText = await response.text().catch(() => "");
    let data: unknown = null;

    try {
      data = responseText ? JSON.parse(responseText) : null;
    } catch {
      data = { message: responseText };
    }

    const paymentMethod = typeof prepared.payload.payment_method === "string"
      ? prepared.payload.payment_method.toLowerCase()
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
