"use client";

import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  Check,
  ChevronLeft,
  CreditCard,
  Loader2,
  MapPin,
  Smartphone,
  User,
  WalletCards,
} from "lucide-react";
import {
  ApiRequestError,
  CreateOrderPayload,
  createOrder,
  fetchPhoto,
  fetchPhotos,
  fetchPickupLocations,
  getImageUrl,
} from "@/services/api";
import { fetchCurrentCustomer } from "@/services/customers";
import ScrollSignal from "@/components/ScrollSignal";

type FinishType = "canvas" | "frame";
type CheckoutMode = "guest" | "account";
type PaymentMethod = "mpesa" | "stripe" | "paypal" | "debit";
type DeliveryType = "delivery" | "pickup";

interface PhotoSize {
  key: string;
  label: string;
  description?: string;
  price?: string | number | null;
  recommended?: boolean;
}

interface CheckoutPhoto {
  id: string | number;
  title: string;
  description?: string;
  category?: string;
  url?: string;
  src?: string;
  image_url?: string;
  price?: string | number;
  amount?: string | number;
  currency?: string;
  canvas_price?: string | number;
  frame_price?: string | number;
  sizes?: PhotoSize[];
  is_for_sale?: boolean | number;
  quantity_available?: number;
}

interface CheckoutStatus {
  kind: "success" | "warning" | "error";
  title: string;
  body: string;
  orderId?: string;
}

interface PickupLocation {
  id: string | number;
  name: string;
  address?: string;
  city?: string;
  postal_code?: string;
  country?: string;
}

interface PayPalConfig {
  client_id?: string;
  mode?: string;
}

type PayPalButtonCallbacks = {
  createOrder: () => Promise<string>;
  onApprove: (data: { orderID?: string }) => Promise<void>;
  onCancel: () => void;
  onError: (error: unknown) => void;
  style?: {
    layout?: "vertical" | "horizontal";
    color?: "gold" | "blue" | "silver" | "white" | "black";
    shape?: "rect" | "pill";
    label?: "paypal" | "checkout" | "buynow" | "pay" | "installment";
  };
};

type PayPalButtonsInstance = {
  render: (container: HTMLElement) => Promise<void>;
  close?: () => void;
};

type PayPalSdk = {
  Buttons: (callbacks: PayPalButtonCallbacks) => PayPalButtonsInstance;
};

declare global {
  interface Window {
    paypal?: PayPalSdk;
  }
}

const getRecordCandidates = (payload: unknown): Array<Record<string, unknown>> => {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) return [];
  const record = payload as Record<string, unknown>;
  const candidates: Array<Record<string, unknown>> = [record];

  for (const key of ["order", "data"]) {
    const nested = record[key];
    if (nested && typeof nested === "object" && !Array.isArray(nested)) {
      candidates.push(nested as Record<string, unknown>);
    }
  }

  return candidates;
};

const getStringField = (payload: unknown, keys: string[]) => {
  for (const record of getRecordCandidates(payload)) {
    for (const key of keys) {
      const value = record[key];
      if (typeof value === "string" && value.trim()) return value;
    }
  }
  return undefined;
};

const getNestedStringField = (payload: unknown, path: string[]) => {
  for (const record of getRecordCandidates(payload)) {
    let current: unknown = record;
    let isValid = true;

    for (const key of path) {
      if (!current || typeof current !== "object") {
        isValid = false;
        break;
      }
      current = (current as Record<string, unknown>)[key];
    }

    if (isValid && typeof current === "string" && current.trim()) {
      return current;
    }
  }

  return undefined;
};

const getStripeRedirectUrl = (payload: unknown) => (
  getStringField(payload, [
    "stripe_url",
    "stripeUrl",
    "checkout_url",
    "checkoutUrl",
    "payment_url",
    "paymentUrl",
  ]) ||
  getNestedStringField(payload, ["stripe_session", "url"])
);

const getPayPalOrderId = (payload: unknown) => (
  getStringField(payload, ["paypal_order_id", "paypalOrderId"]) ||
  getNestedStringField(payload, ["paypal", "order_id"]) ||
  getNestedStringField(payload, ["paypal", "id"]) ||
  getNestedStringField(payload, ["payment", "order_id"]) ||
  getNestedStringField(payload, ["payment", "id"])
);

const getOrderId = (payload: unknown): string | number | undefined => {
  for (const record of getRecordCandidates(payload)) {
    const direct = record.order_id ?? record.orderId ?? record.id;
    if (typeof direct === "string" || typeof direct === "number") return direct;
  }
  return undefined;
};

const parseMoney = (value: string | number | null | undefined) => {
  const amount = Number(value);
  return Number.isFinite(amount) && amount > 0 ? amount : 0;
};

const hasSizePrice = (size: PhotoSize) => (
  size.price !== null && size.price !== undefined && Number.isFinite(Number(size.price))
);

const getDefaultSize = (sizes: PhotoSize[] | undefined) => {
  const pricedSizes = (sizes || []).filter(hasSizePrice);
  return pricedSizes.find((size) => size.recommended) || pricedSizes[0] || null;
};

const getOrderField = (order: Record<string, unknown> | null, keys: string[]) => {
  if (!order) return undefined;
  for (const key of keys) {
    const value = order[key];
    if (value !== null && value !== undefined && value !== "") return value;
  }
  return undefined;
};

const getOrderAddressValue = (order: Record<string, unknown> | null, keys: string[]) => {
  const value = getOrderField(order, keys);
  if (typeof value === "string") return value;
  if (value && typeof value === "object" && !Array.isArray(value)) {
    const record = value as Record<string, unknown>;
    return String(getOrderField(record, ["address_line_1", "line1", "street", "address"]) ?? "");
  }
  return undefined;
};

const formatMoney = (amount: number, currency: string) => (
  `${currency} ${amount.toLocaleString(undefined, {
    maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
  })}`
);

const formatUsdAmount = (amount: number) => (
  `USD ${amount.toLocaleString(undefined, {
    maximumFractionDigits: 2,
    minimumFractionDigits: 2,
  })}`
);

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

const getPhotoUrl = (photo: CheckoutPhoto) => (
  photo.url || photo.src || getImageUrl(photo.image_url || "")
);

const normalizePhotoResponse = (payload: unknown): CheckoutPhoto | null => {
  if (!payload || typeof payload !== "object") return null;

  const record = payload as Record<string, unknown>;
  const nested = record.photo || record.data;

  if (nested && typeof nested === "object" && !Array.isArray(nested)) {
    return nested as CheckoutPhoto;
  }

  return record as unknown as CheckoutPhoto;
};

/* ─── Image Protection Overlay ────────────────────────────────────────────── */
const ProtectedImage = ({
  src,
  alt,
}: {
  src: string;
  alt: string;
}) => (
  <div className="protected-image-wrapper">
    <Image
      src={src}
      alt={alt}
      fill
      priority
      unoptimized
      draggable={false}
      sizes="(max-width: 1023px) 100vw, 58vw"
      className="object-contain p-6"
      onContextMenu={(e) => e.preventDefault()}
    />
    {/* Invisible interaction-blocking overlay */}
    <div
      aria-hidden="true"
      className="image-shield"
      onContextMenu={(e) => e.preventDefault()}
      onDragStart={(e) => e.preventDefault()}
    />
  </div>
);

/* ─── Step Label ───────────────────────────────────────────────────────────── */
const StepLabel = ({ n, title }: { n: string; title: string }) => (
  <div className="step-header">
    <span className="step-number">{n}</span>
    <h2 className="step-title">{title}</h2>
  </div>
);

/* ─── Main Content ─────────────────────────────────────────────────────────── */
const CheckoutContent = () => {
  const searchParams = useSearchParams();
  const photoId = searchParams.get("photo_id");
  const orderIdToRetry = searchParams.get("order_id");

  const [photo, setPhoto] = useState<CheckoutPhoto | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedSize, setSelectedSize] = useState<PhotoSize | null>(null);
  const [selectedFinish, setSelectedFinish] = useState<FinishType>("canvas");
  const [checkoutMode, setCheckoutMode] = useState<CheckoutMode>("guest");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("paypal");
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [deliveryType, setDeliveryType] = useState<DeliveryType>("delivery");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [deliveryCity, setDeliveryCity] = useState("");
  const [deliveryPostalCode, setDeliveryPostalCode] = useState("");
  const [deliveryCountry, setDeliveryCountry] = useState("Kenya");
  const [pickupLocations, setPickupLocations] = useState<PickupLocation[]>([]);
  const [pickupLocationId, setPickupLocationId] = useState<string>("");
  const [accountCustomer, setAccountCustomer] = useState<Record<string, unknown> | null>(null);
  const [retryOrder, setRetryOrder] = useState<Record<string, unknown> | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<CheckoutStatus | null>(null);
  const [liveUsdRate, setLiveUsdRate] = useState<number | null>(null);
  const [paypalConfig, setPaypalConfig] = useState<PayPalConfig | null>(null);
  const [paypalReady, setPaypalReady] = useState(false);
  const [paypalMessage, setPaypalMessage] = useState<string | null>(null);
  const paypalButtonsRef = useRef<HTMLDivElement | null>(null);
  const paypalOrderRef = useRef<{ orderId: string; paypalOrderId: string } | null>(null);
  const router = useRouter();

  useEffect(() => {
    const loadPhoto = async () => {
      try {
        const lookupPhotoId = retryOrder
          ? getOrderField(retryOrder, ["photo_id", "photoId", "image_id"])
          : photoId;

        if (!lookupPhotoId) {
          setPhoto(null);
          setSelectedSize(null);
          return;
        }

        const resolvedPhotoId = String(lookupPhotoId);
        let selected: CheckoutPhoto | null = null;

        try {
          selected = normalizePhotoResponse(await fetchPhoto(resolvedPhotoId));
        } catch (singlePhotoError) {
          console.warn("Single photo fetch failed, falling back to gallery list:", singlePhotoError);
        }

        if (!selected) {
          const photos = await fetchPhotos() as CheckoutPhoto[];
          selected = photos.find((item) => String(item.id) === String(resolvedPhotoId)) || null;
        }

        setPhoto(selected || null);

        const orderSizeRaw = getOrderField(retryOrder, ["size", "photo_size", "photoSize", "selected_size", "print_size"]);
        const orderSize = typeof orderSizeRaw === "string" ? orderSizeRaw.toLowerCase() : String(orderSizeRaw ?? "");
        const sizeMatch = selected?.sizes?.find((size) =>
          String(size.key).toLowerCase() === orderSize || String(size.label).toLowerCase() === orderSize
        ) || null;

        setSelectedSize(sizeMatch || getDefaultSize(selected?.sizes));
      } catch (error) {
        console.error("Checkout photo fetch error:", error);
      } finally {
        setLoading(false);
      }
    };
    loadPhoto();
  }, [photoId, retryOrder]);


  useEffect(() => {
    if (typeof window === "undefined") return;
    const token = window.localStorage.getItem("authToken");
    const authenticated = Boolean(token);
    setIsLoggedIn(authenticated);

    if (!authenticated) return;

    const loadAccountCustomer = async () => {
      try {
        const result = await fetchCurrentCustomer();
        const customer = result.customer || null;
        setAccountCustomer(customer);

        if (customer?.email) {
          setCustomerEmail(String(customer.email ?? ""));
        }
        if (customer?.phone) {
          setCustomerPhone(String(customer.phone ?? ""));
        }
        if (customer?.name) {
          setCustomerName(String(customer.name ?? ""));
        }

        setCheckoutMode("account");
      } catch (error) {
        console.warn("Unable to load checkout account customer:", error);
        window.localStorage.removeItem("authToken");
        setIsLoggedIn(false);
        setAccountCustomer(null);
      }
    };

    loadAccountCustomer();
  }, []);

  useEffect(() => {
    if (!orderIdToRetry) {
      setRetryOrder(null);
      return;
    }

    let active = true;
    const loadRetryOrder = async () => {
      try {
        const token = typeof window !== "undefined" ? window.localStorage.getItem("authToken") : null;
        const headers: Record<string, string> = {};
        if (token) headers.Authorization = `Bearer ${token}`;

        const response = await fetch(`/api/orders/${encodeURIComponent(String(orderIdToRetry))}`, {
          method: "GET",
          headers,
        });

        if (!response.ok) {
          throw new Error(`Failed to load order ${orderIdToRetry}`);
        }

        const data = await response.json().catch(() => null);
        if (!active) return;

        setRetryOrder(data?.order ?? data ?? null);
      } catch (error) {
        console.warn("Unable to load retry order:", error);
        setRetryOrder(null);
      }
    };

    loadRetryOrder();
    return () => {
      active = false;
    };
  }, [orderIdToRetry]);

  useEffect(() => {
    if (!retryOrder) return;

    const customerEmailValue = getOrderField(retryOrder, ["customer_email", "customerEmail", "email", "payer_email"]);
    const customerPhoneValue = getOrderField(retryOrder, ["customer_phone", "customerPhone", "phone", "payer_phone"]);
    const customerNameValue = getOrderField(retryOrder, ["customer_name", "customerName", "name"]);
    const paymentMethodValue = String(getOrderField(retryOrder, ["payment_method", "paymentMethod", "method"]) ?? "").toLowerCase();
    const deliveryTypeValue = String(getOrderField(retryOrder, ["delivery_type", "deliveryType"]) ?? "").toLowerCase();
    const deliveryAddressValue = getOrderAddressValue(retryOrder, ["delivery_address", "deliveryAddress", "address", "shipping_address"]);
    const deliveryCityValue = getOrderField(retryOrder, ["delivery_city", "deliveryCity", "city"]);
    const deliveryPostalValue = getOrderField(retryOrder, ["delivery_postal_code", "deliveryPostalCode", "postal_code", "zip", "postcode"]);
    const deliveryCountryValue = getOrderField(retryOrder, ["delivery_country", "deliveryCountry", "country"]);
    const pickupLocationValue = getOrderField(retryOrder, ["pickup_location_id", "pickupLocationId", "pickup_location", "pickupLocation"]);
    const finishValue = String(getOrderField(retryOrder, ["finish", "format"]) ?? "").toLowerCase();

    if (typeof customerEmailValue === "string") setCustomerEmail(customerEmailValue);
    if (typeof customerPhoneValue === "string") setCustomerPhone(customerPhoneValue);
    if (typeof customerNameValue === "string") setCustomerName(customerNameValue);

    if (["mpesa", "stripe", "paypal"].includes(paymentMethodValue)) {
      setPaymentMethod(paymentMethodValue as PaymentMethod);
    }

    if (deliveryTypeValue === "pickup" || deliveryTypeValue === "delivery") {
      setDeliveryType(deliveryTypeValue as DeliveryType);
    }

    if (deliveryAddressValue) setDeliveryAddress(deliveryAddressValue);
    if (typeof deliveryCityValue === "string") setDeliveryCity(deliveryCityValue);
    if (typeof deliveryPostalValue === "string") setDeliveryPostalCode(deliveryPostalValue);
    if (typeof deliveryCountryValue === "string") setDeliveryCountry(deliveryCountryValue);
    if (pickupLocationValue !== undefined && pickupLocationValue !== null) {
      setPickupLocationId(String(pickupLocationValue));
    }

    if (finishValue === "frame" || finishValue === "canvas") {
      setSelectedFinish(finishValue as FinishType);
    }
  }, [retryOrder]);

  useEffect(() => {
    if (checkoutMode !== "account" || !isLoggedIn || accountCustomer) return;

    const loadAccountCustomer = async () => {
      try {
        const result = await fetchCurrentCustomer();
        const customer = result.customer || null;
        setAccountCustomer(customer);

        if (customer?.email) {
          setCustomerEmail(String(customer.email ?? ""));
        }
        if (customer?.phone) {
          setCustomerPhone(String(customer.phone ?? ""));
        }
        if (customer?.name) {
          setCustomerName(String(customer.name ?? ""));
        }
      } catch (error) {
        console.warn("Unable to load account customer on checkout mode switch:", error);
      }
    };

    loadAccountCustomer();
  }, [checkoutMode, isLoggedIn, accountCustomer]);

  useEffect(() => {
    const loadPickupLocations = async () => {
      try {
        const locations = await fetchPickupLocations() as PickupLocation[];
        const activeLocations = locations.filter((location) => location && location.id !== undefined && location.name);
        setPickupLocations(activeLocations);
        setPickupLocationId((current) => current || (activeLocations[0] ? String(activeLocations[0].id) : ""));
      } catch (error) {
        console.warn("Unable to load pickup locations:", error);
      }
    };

    loadPickupLocations();
  }, []);

  useEffect(() => {
    if (paymentMethod !== "paypal") return;
    let alive = true;

    const loadPayPalConfig = async () => {
      try {
        const response = await fetch("/paypal/config", {
          method: "GET",
          headers: { "Content-Type": "application/json" },
        });
        const data = await response.json().catch(() => null) as PayPalConfig | null;

        if (!response.ok) {
          throw new Error(
            data && typeof data === "object" && "error" in data && typeof data.error === "string"
              ? data.error
              : `PayPal config request failed: ${response.status}`,
          );
        }

        if (!data?.client_id) {
          throw new Error("PayPal client ID is missing.");
        }

        if (alive) {
          setPaypalConfig(data);
          setPaypalMessage(null);
        }
      } catch (error) {
        if (!alive) return;
        setPaypalConfig(null);
        setPaypalReady(false);
        setPaypalMessage(error instanceof Error ? error.message : "Unable to load PayPal.");
      }
    };

    loadPayPalConfig();

    return () => {
      alive = false;
    };
  }, [paymentMethod]);

  useEffect(() => {
    if (paymentMethod !== "paypal" || !paypalConfig?.client_id) return;

    const sdkUrl = `https://www.paypal.com/sdk/js?client-id=${encodeURIComponent(paypalConfig.client_id)}&currency=USD&intent=capture`;
    const existingScript = document.querySelector<HTMLScriptElement>(`script[src="${sdkUrl}"]`);

    if (window.paypal) {
      setPaypalReady(true);
      return;
    }

    let alive = true;
    const script = existingScript || document.createElement("script");
    script.src = sdkUrl;
    script.async = true;

    const handleLoad = () => {
      if (!alive) return;
      setPaypalReady(Boolean(window.paypal));
      setPaypalMessage(window.paypal ? null : "PayPal SDK loaded without buttons.");
    };

    const handleError = () => {
      if (!alive) return;
      setPaypalReady(false);
      setPaypalMessage("Unable to load PayPal checkout.");
    };

    script.addEventListener("load", handleLoad);
    script.addEventListener("error", handleError);

    if (!existingScript) {
      document.head.appendChild(script);
    }

    return () => {
      alive = false;
      script.removeEventListener("load", handleLoad);
      script.removeEventListener("error", handleError);
    };
  }, [paymentMethod, paypalConfig]);

  const currency = photo?.currency || "KES";
  const paypalCurrency = (process.env.NEXT_PUBLIC_PAYPAL_CURRENCY || "USD").toUpperCase();
  const paypalNeedsConversion = paymentMethod === "paypal" && !PAYPAL_SUPPORTED_CURRENCIES.has(currency.toUpperCase());

  useEffect(() => {
    if (currency.toUpperCase() !== "KES" || (paymentMethod !== "paypal" && paymentMethod !== "stripe")) {
      setLiveUsdRate(null);
      return;
    }

    const controller = new AbortController();
    const loadUsdRate = async () => {
      try {
        const response = await fetch(
          "https://open.er-api.com/v6/latest/KES",
          { signal: controller.signal },
        );

        if (!response.ok) {
          throw new Error(`Failed to fetch live USD rate: ${response.status}`);
        }

        const data = await response.json();
        const rate = Number(data?.rates?.USD);

        if (!Number.isFinite(rate) || rate <= 0) {
          throw new Error("Live USD rate response is invalid.");
        }

        setLiveUsdRate(rate);
      } catch (error) {
        console.warn("Unable to load live KES → USD rate:", error);
        const fallbackRate = Number(process.env.NEXT_PUBLIC_KES_TO_USD_RATE || process.env.NEXT_PUBLIC_PAYPAL_KES_TO_USD_RATE || "");
        if (Number.isFinite(fallbackRate) && fallbackRate > 0) {
          setLiveUsdRate(fallbackRate);
        } else {
          setLiveUsdRate(null);
        }
      }
    };

    loadUsdRate();

    return () => controller.abort();
  }, [currency, paymentMethod]);

  const baseAmount = parseMoney(photo?.price ?? photo?.amount);
  const sizes = useMemo(() => photo?.sizes || [], [photo?.sizes]);
  const hasSizes = sizes.length > 0;
  const selectedSizePrice = hasSizePrice(selectedSize || {} as PhotoSize)
    ? Number(selectedSize?.price || 0)
    : 0;
  const canvasExtra = parseMoney(photo?.canvas_price);
  const frameExtra = parseMoney(photo?.frame_price);
  const finishPrice = selectedFinish === "canvas" ? canvasExtra : frameExtra;
  const total = baseAmount + selectedSizePrice + finishPrice;
  const shouldShowConvertedTotal = currency.toUpperCase() === "KES" && (paymentMethod === "paypal" || paymentMethod === "stripe");
  const convertedTotalUsd = shouldShowConvertedTotal && liveUsdRate !== null
    ? Number((total * liveUsdRate).toFixed(2))
    : null;
  const imageUrl = useMemo(() => photo ? getPhotoUrl(photo) : "", [photo]);
  const isForSale = photo ? photo.is_for_sale !== false && photo.is_for_sale !== 0 : false;
  const hasCheckoutSize = !hasSizes || Boolean(selectedSize && hasSizePrice(selectedSize));
  const selectedPickupLocation = pickupLocations.find((location) => String(location.id) === pickupLocationId) || null;
  const hasFulfillment = deliveryType === "delivery"
    ? Boolean(deliveryAddress.trim() && deliveryCity.trim() && deliveryCountry.trim())
    : Boolean(pickupLocationId && selectedPickupLocation);
  const checkoutBlocker = (() => {
    if (!isForSale) return "This work is not currently available for checkout.";
    if (!hasCheckoutSize) return "Select an available print size.";
    if (!customerName.trim()) return "Enter the buyer name.";
    if (!customerEmail.trim()) return "Enter the buyer email.";
    if (!customerPhone.trim()) return "Enter the buyer phone number.";
    if (!hasFulfillment) {
      return deliveryType === "delivery"
        ? "Enter the delivery address, city, and country."
        : "Select a pickup location.";
    }
    if (checkoutMode === "account" && !isLoggedIn) return "Sign in to use account checkout.";
    return "";
  })();
  const canSubmit = Boolean(
    photo && isForSale && total > 0 &&
    hasCheckoutSize &&
    customerName.trim() && customerEmail.trim() && customerPhone.trim() &&
    hasFulfillment &&
    (checkoutMode !== "account" || isLoggedIn)
  );

  const getAccountCustomerId = useCallback(() => (
    accountCustomer && (typeof accountCustomer.id === "string" || typeof accountCustomer.id === "number")
      ? accountCustomer.id
      : undefined
  ), [accountCustomer]);

  const buildOrderPayload = useCallback((method: PaymentMethod): CreateOrderPayload => ({
    photo_id: Number(photo?.id),
    customer_email: customerEmail.trim(),
    customer_phone: customerPhone.trim(),
    amount: total,
    delivery_type: deliveryType,
    delivery_address: deliveryType === "delivery" ? deliveryAddress.trim() : undefined,
    delivery_city: deliveryType === "delivery" ? deliveryCity.trim() : undefined,
    delivery_postal_code: deliveryType === "delivery" ? deliveryPostalCode.trim() || undefined : undefined,
    delivery_country: deliveryType === "delivery" ? deliveryCountry.trim() : undefined,
    pickup_location_id: deliveryType === "pickup" ? selectedPickupLocation?.id : undefined,
    pickup_location_name: deliveryType === "pickup" ? selectedPickupLocation?.name : undefined,
    payment_method: method,
    customer_id: getAccountCustomerId(),
    customer_name: customerName.trim(),
    size: selectedSize?.label ?? undefined,
    finish: selectedFinish,
    currency,
    photo_title: String(photo?.title ?? ""),
    photo_category: String(photo?.category ?? ""),
    account_checkout: checkoutMode === "account",
  }), [
    checkoutMode,
    currency,
    customerEmail,
    customerName,
    customerPhone,
    deliveryAddress,
    deliveryCity,
    deliveryCountry,
    deliveryPostalCode,
    deliveryType,
    getAccountCustomerId,
    photo,
    selectedFinish,
    selectedPickupLocation,
    selectedSize,
    total,
  ]);

  const rememberOrderContact = useCallback((orderId: string) => {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(
      `order:${orderId}:contact`,
      JSON.stringify({
        email: customerEmail.trim(),
        phone: customerPhone.trim(),
        name: customerName.trim(),
        paymentMethod,
        deliveryType,
        savedAt: new Date().toISOString(),
      }),
    );
  }, [customerEmail, customerName, customerPhone, deliveryType, paymentMethod]);

  const handleConfirmOrder = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!photo || !canSubmit) {
      if (checkoutMode === "account" && !isLoggedIn) {
        setStatus({ kind: "error", title: "Login required.", body: "Please sign in to use your account details for checkout." });
      }
      return;
    }

    setSubmitting(true);
    setStatus(null);

    try {
      if (paymentMethod === "paypal") {
        setStatus({
          kind: "warning",
          title: "Use PayPal checkout.",
          body: "Click the PayPal button to approve payment, then the site will capture it securely.",
        });
        return;
      }

      const result = await createOrder(buildOrderPayload(paymentMethod));

      const orderId = getOrderId(result);
      const orderIdText = orderId === undefined ? undefined : String(orderId);
      const orderCreated = result.order_http === 201 || result.message === "Order created" || Boolean(orderId);
      const stkResponse = result.stk_response;

      if (orderIdText) {
        rememberOrderContact(orderIdText);
      }

      const stripeRedirectUrl = getStripeRedirectUrl(result);

      if (paymentMethod === "stripe" && stripeRedirectUrl) {
        window.location.assign(stripeRedirectUrl);
        return;
      }

      if (paymentMethod === "stripe" && orderCreated) {
        setStatus({
          kind: "warning",
          title: "Order created.",
          body: "Your order was created, but the backend did not return a Stripe checkout URL. Please try again or contact support.",
          orderId: orderIdText,
        });
        return;
      }

      if (orderCreated && stkResponse?.ResponseCode === "0") {
        // Redirect customers to the tracker page which polls the backend for payment status
        if (orderId) {
          router.push(`/checkout/tracker?order_id=${encodeURIComponent(String(orderId))}`);
          return;
        }
        setStatus({ kind: "success", title: "Order created.", body: "Check your phone to complete payment.", orderId: orderIdText });
        return;
      }
      if (paymentMethod === "mpesa" && orderCreated) {
        setStatus({ kind: "warning", title: "Order created.", body: "Your order was created, but the M-Pesa prompt could not be started. Please try payment again or contact support.", orderId: orderIdText });
        return;
      }
      if (orderCreated) {
        setStatus({ kind: "warning", title: "Order created.", body: "Your order was created, but payment could not be started. Please try again or contact support.", orderId: orderIdText });
        return;
      }
      setStatus({ kind: "error", title: "Order request failed.", body: "Please review your checkout details and try again." });
    } catch (error) {
      const body = error instanceof ApiRequestError
        ? error.message
        : "Please review your checkout details and try again.";
      setStatus({ kind: "error", title: "Order request failed.", body });
    } finally {
      setSubmitting(false);
    }
  };

  const handlePayPalCreateOrder = useCallback(async () => {
    if (!photo || !canSubmit) {
      throw new Error(checkoutBlocker || "Complete checkout details before using PayPal.");
    }

    setSubmitting(true);
    setStatus(null);

    try {
      const result = await createOrder(buildOrderPayload("paypal"));
      const orderId = getOrderId(result);
      const paypalOrderId = getPayPalOrderId(result);

      if (orderId === undefined || !paypalOrderId) {
        throw new Error("The backend did not return a PayPal order ID.");
      }

      const orderIdText = String(orderId);
      paypalOrderRef.current = { orderId: orderIdText, paypalOrderId };
      rememberOrderContact(orderIdText);
      return paypalOrderId;
    } catch (error) {
      const body = error instanceof ApiRequestError
        ? error.message
        : error instanceof Error
          ? error.message
          : "Unable to create PayPal checkout.";
      setStatus({ kind: "error", title: "PayPal checkout failed.", body });
      throw error;
    } finally {
      setSubmitting(false);
    }
  }, [
    buildOrderPayload,
    canSubmit,
    checkoutBlocker,
    photo,
    rememberOrderContact,
  ]);

  const handlePayPalApprove = useCallback(async (data: { orderID?: string }) => {
    const localOrder = paypalOrderRef.current;
    const paypalOrderId = localOrder?.paypalOrderId || data.orderID;

    if (!localOrder?.orderId || !paypalOrderId) {
      setStatus({
        kind: "error",
        title: "PayPal approval failed.",
        body: "PayPal approved the payment, but the local order reference is missing.",
      });
      return;
    }

    setSubmitting(true);
    setStatus(null);

    try {
      const response = await fetch("/paypal/capture", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          order_id: Number.isNaN(Number(localOrder.orderId)) ? localOrder.orderId : Number(localOrder.orderId),
          paypal_order_id: paypalOrderId,
        }),
      });
      const result = await response.json().catch(() => null) as { success?: boolean; error?: string; message?: string } | null;

      if (!response.ok || result?.success !== true) {
        throw new Error(result?.error || result?.message || "The backend could not capture the PayPal payment.");
      }

      window.location.assign(`/payments/paypal-success?order_id=${encodeURIComponent(localOrder.orderId)}`);
    } catch (error) {
      const body = error instanceof Error ? error.message : "Unable to capture PayPal payment.";
      setStatus({ kind: "error", title: "PayPal capture failed.", body });
    } finally {
      setSubmitting(false);
    }
  }, []);

  useEffect(() => {
    if (paymentMethod !== "paypal" || !paypalReady || !canSubmit) return;
    if (!paypalButtonsRef.current || !window.paypal) return;

    const container = paypalButtonsRef.current;
    container.innerHTML = "";

    const buttons = window.paypal.Buttons({
      style: {
        layout: "vertical",
        color: "gold",
        shape: "rect",
        label: "paypal",
      },
      createOrder: handlePayPalCreateOrder,
      onApprove: handlePayPalApprove,
      onCancel: () => {
        const orderId = paypalOrderRef.current?.orderId;
        window.location.assign(`/payments/paypal-cancel${orderId ? `?order_id=${encodeURIComponent(orderId)}` : ""}`);
      },
      onError: (error) => {
        console.error("PayPal button error:", error);
        setStatus({
          kind: "error",
          title: "PayPal checkout failed.",
          body: "PayPal could not start checkout. Please try again or choose another payment method.",
        });
      },
    });

    void buttons.render(container).catch((error) => {
      console.error("PayPal render error:", error);
      setPaypalMessage("Unable to render PayPal checkout.");
    });

    return () => {
      buttons.close?.();
      container.innerHTML = "";
    };
  }, [canSubmit, handlePayPalApprove, handlePayPalCreateOrder, paymentMethod, paypalReady]);

  return (
    <>
      {/* ── Scoped styles ───────────────────────────────────────────────── */}
      <style>{`
        /* ── Tokens ─────────────────────────────────────────────────── */
        :root {
          --bg:        #060608;
          --surface:   #0d0d10;
          --surface2:  #13131a;
          --border:    rgba(255,255,255,0.08);
          --border-hi: rgba(255,255,255,0.22);
          --text:      #f0f0f4;
          --muted:     rgba(240,240,244,0.38);
          --dim:       rgba(240,240,244,0.18);
          --gold:      #c9a96e;
          --gold-dim:  rgba(201,169,110,0.12);
          --gold-line: rgba(201,169,110,0.25);
          --success:   rgba(52,211,153,0.08);
          --success-b: rgba(52,211,153,0.22);
          --warn:      rgba(251,191,36,0.07);
          --warn-b:    rgba(251,191,36,0.22);
          --err:       rgba(248,113,113,0.07);
          --err-b:     rgba(248,113,113,0.22);
          --radius:    2px;
        }

        /* ── Image protection ───────────────────────────────────────── */
        .protected-image-wrapper {
          position: relative;
          width: 100%;
          height: 100%;
        }
        .image-shield {
          position: absolute;
          inset: 0;
          z-index: 10;
          user-select: none;
          -webkit-user-select: none;
          pointer-events: all;
          background: transparent;
        }

        /* ── Checkout page ──────────────────────────────────────────── */
        .co-page {
          min-height: 100svh;
          background: radial-gradient(circle at top left, rgba(201,169,110,0.16), transparent 24%),
                      radial-gradient(circle at bottom right, rgba(255,255,255,0.08), transparent 26%),
                      var(--bg);
          color: var(--text);
          padding-top: 6rem;
          font-family: 'DM Sans', system-ui, sans-serif;
        }

        .co-inner {
          margin: 0 auto;
          width: 100%;
          max-width: 1380px;
          padding: 0 1.5rem 5rem;
        }

        /* ── Topbar ─────────────────────────────────────────────────── */
        .co-topbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 3.25rem;
          gap: 1rem;
          padding-bottom: 1rem;
          border-bottom: 1px solid rgba(255,255,255,0.08);
        }
        .co-back {
          display: inline-flex;
          align-items: center;
          gap: 0.75rem;
          font-size: 0.65rem;
          font-weight: 700;
          letter-spacing: 0.46em;
          text-transform: uppercase;
          color: var(--muted);
          text-decoration: none;
          transition: color 0.2s, transform 0.2s;
        }
        .co-back:hover { color: var(--text); transform: translateX(-2px); }
        .co-back:hover { color: var(--text); }
        .co-label {
          font-size: 0.55rem;
          font-weight: 800;
          letter-spacing: 0.55em;
          text-transform: uppercase;
          color: var(--gold);
          opacity: 0.7;
        }

        /* ── Layout grid ────────────────────────────────────────────── */
        .co-grid {
          display: grid;
          gap: 3rem;
        }
        @media (min-width: 1024px) {
          .co-grid { grid-template-columns: minmax(0, 1fr) 420px; gap: 4rem; }
        }

        /* ── Left: image + meta ─────────────────────────────────────── */
        .co-left { display: flex; flex-direction: column; gap: 2rem; }

        .co-img-frame {
          position: relative;
          aspect-ratio: 4/3;
          background: linear-gradient(180deg, #121217, #09090c);
          overflow: hidden;
          border-radius: 20px;
          box-shadow: 0 30px 80px -50px rgba(0,0,0,0.8), inset 0 0 0 1px rgba(255,255,255,0.08);
        }
        /* Decorative corner accents */
        .co-img-frame::before,
        .co-img-frame::after {
          content: '';
          position: absolute;
          width: 28px;
          height: 28px;
          border-color: var(--gold);
          border-style: solid;
          z-index: 20;
          opacity: 0.45;
        }
        .co-img-frame::before { top: 14px; left: 14px; border-width: 1px 0 0 1px; }
        .co-img-frame::after  { bottom: 14px; right: 14px; border-width: 0 1px 1px 0; }

        .co-meta {
          display: grid;
          gap: 1.5rem;
        }
        @media (min-width: 640px) {
          .co-meta { grid-template-columns: 1fr auto; align-items: end; }
        }

        .co-category {
          font-size: 0.6rem;
          font-weight: 800;
          letter-spacing: 0.5em;
          text-transform: uppercase;
          color: var(--gold);
          margin-bottom: 0.75rem;
        }
        .co-title {
          font-family: 'Playfair Display', Georgia, serif;
          font-size: clamp(2.6rem, 6vw, 5rem);
          font-style: italic;
          font-weight: 700;
          line-height: 0.95;
          letter-spacing: -0.02em;
          color: var(--text);
        }

        .co-status-pill {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 0.5rem;
          padding: 1rem 1.25rem;
          border: 1px solid var(--border);
          background: var(--surface);
          white-space: nowrap;
        }
        .co-status-label {
          font-size: 0.55rem;
          font-weight: 800;
          letter-spacing: 0.45em;
          text-transform: uppercase;
          color: var(--dim);
        }
        .co-status-value {
          font-size: 0.78rem;
          color: var(--muted);
        }
        .co-status-value.available { color: #6ee7b7; }

        /* ── Right: sidebar ─────────────────────────────────────────── */
        .co-aside {
          display: flex;
          flex-direction: column;
          gap: 2.25rem;
        }
        @media (min-width: 1024px) {
          .co-aside { position: sticky; top: 6.5rem; align-self: start; }
        }

        /* ── Section ────────────────────────────────────────────────── */
        .co-section { display: flex; flex-direction: column; gap: 1.25rem; }

        .step-header {
          display: flex;
          align-items: center;
          gap: 1rem;
          padding-bottom: 1rem;
          border-bottom: 1px solid var(--border);
        }
        .step-number {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 26px;
          height: 26px;
          border: 1px solid var(--gold-line);
          border-radius: 50%;
          font-size: 0.6rem;
          font-weight: 800;
          letter-spacing: 0.05em;
          color: var(--gold);
          flex-shrink: 0;
        }
        .step-title {
          font-family: 'Playfair Display', Georgia, serif;
          font-size: 1.65rem;
          font-style: italic;
          font-weight: 600;
          color: var(--text);
          line-height: 1;
        }

        /* ── Size cards ─────────────────────────────────────────────── */
        .size-grid { display: grid; gap: 0.75rem; }
        .size-card {
          display: grid;
          grid-template-columns: 1fr auto;
          gap: 0.7rem 1rem;
          padding: 1rem 1.1rem;
          border: 1px solid var(--border);
          background: linear-gradient(180deg, rgba(255,255,255,0.03), rgba(255,255,255,0.01));
          cursor: pointer;
          text-align: left;
          transition: border-color 0.18s, background 0.18s, transform 0.18s, opacity 0.18s;
          border-radius: 16px;
          box-shadow: 0 18px 40px -30px rgba(0,0,0,0.45);
        }
        .size-card:hover:not(:disabled):not(.active) {
          border-color: var(--border-hi);
          background: var(--surface2);
          transform: translateY(-1px);
        }
        .size-card.active {
          border-color: var(--gold);
          background: var(--gold-dim);
        }
        .size-card:disabled {
          cursor: not-allowed;
          opacity: 0.4;
        }
        .size-card-main { display: flex; flex-direction: column; gap: 0.45rem; }
        .size-card-title {
          display: flex;
          align-items: center;
          gap: 0.65rem;
          flex-wrap: wrap;
          font-size: 0.88rem;
          font-weight: 700;
          color: var(--text);
        }
        .size-card.active .size-card-title { color: var(--gold); }
        .size-card-desc {
          font-size: 0.76rem;
          line-height: 1.5;
          color: var(--muted);
        }
        .size-card-price {
          font-family: 'Playfair Display', Georgia, serif;
          font-size: 1.15rem;
          font-style: italic;
          color: var(--text);
          white-space: nowrap;
        }
        .size-card.active .size-card-price { color: var(--gold); }
        .size-badge {
          border: 1px solid var(--gold-line);
          color: var(--gold);
          padding: 0.15rem 0.35rem;
          font-size: 0.5rem;
          font-weight: 800;
          letter-spacing: 0.25em;
          text-transform: uppercase;
        }

        /* ── Print finish cards ─────────────────────────────────────── */
        .print-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem; }

        .print-card {
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          min-height: 108px;
          padding: 1.15rem 1.3rem;
          border: 1px solid var(--border);
          background: linear-gradient(180deg, rgba(255,255,255,0.03), rgba(255,255,255,0.01));
          cursor: pointer;
          transition: border-color 0.18s, background 0.18s, transform 0.18s, color 0.18s;
          text-align: left;
          border-radius: 16px;
          box-shadow: 0 20px 50px -35px rgba(0,0,0,0.5);
        }
        .print-card:hover:not(.active) {
          border-color: var(--border-hi);
          background: var(--surface2);
        }
        .print-card.active {
          border-color: var(--gold);
          background: var(--gold-dim);
        }
        .print-card-label {
          font-size: 0.6rem;
          font-weight: 800;
          letter-spacing: 0.42em;
          text-transform: uppercase;
          color: var(--muted);
        }
        .print-card.active .print-card-label { color: var(--gold); }
        .print-card-price {
          font-family: 'Playfair Display', Georgia, serif;
          font-size: 1.45rem;
          font-style: italic;
          color: var(--text);
          margin-top: 1rem;
        }
        .print-card.active .print-card-price { color: var(--gold); }

        /* ── Price summary ──────────────────────────────────────────── */
        .price-box {
          background: linear-gradient(180deg, rgba(255,255,255,0.04), rgba(255,255,255,0.01));
          border: 1px solid rgba(255,255,255,0.08);
          padding: 1.6rem 1.7rem;
          display: flex;
          flex-direction: column;
          gap: 0.95rem;
          border-radius: 24px;
          box-shadow: 0 30px 80px -50px rgba(0,0,0,0.75);
        }
        .price-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 0.8rem;
          color: var(--muted);
        }
        .price-row span:last-child { color: var(--text); }
        .price-total {
          display: flex;
          justify-content: space-between;
          align-items: baseline;
          padding-top: 1rem;
          border-top: 1px solid var(--border);
        }
        .price-total-label {
          font-size: 0.6rem;
          font-weight: 800;
          letter-spacing: 0.45em;
          text-transform: uppercase;
          color: var(--dim);
        }
        .price-total-amount {
          font-family: 'Playfair Display', Georgia, serif;
          font-size: 2.25rem;
          font-style: italic;
          color: var(--gold);
          letter-spacing: -0.01em;
        }

        /* ── Mode toggle ────────────────────────────────────────────── */
        .mode-toggle {
          display: grid;
          grid-template-columns: 1fr 1fr;
          border: 1px solid rgba(255,255,255,0.08);
          overflow: hidden;
          border-radius: 18px;
          background: rgba(255,255,255,0.03);
        }
        .mode-btn {
          padding: 0.8rem;
          font-size: 0.6rem;
          font-weight: 800;
          letter-spacing: 0.38em;
          text-transform: uppercase;
          color: var(--muted);
          background: transparent;
          border: none;
          cursor: pointer;
          transition: background 0.18s, color 0.18s;
        }
        .mode-btn:hover { color: var(--text); }
        .mode-btn.active { background: var(--gold); color: #060608; }

        /* ── Inputs ─────────────────────────────────────────────────── */
        .field { display: flex; flex-direction: column; gap: 0.5rem; }
        .field-label {
          font-size: 0.55rem;
          font-weight: 800;
          letter-spacing: 0.45em;
          text-transform: uppercase;
          color: var(--dim);
        }
        .field-input {
          width: 100%;
          background: rgba(255,255,255,0.03);
          border: 1px solid rgba(255,255,255,0.08);
          color: var(--text);
          padding: 1rem 1.1rem;
          font-size: 0.9rem;
          font-family: inherit;
          outline: none;
          transition: border-color 0.18s, transform 0.18s;
          border-radius: 16px;
          box-shadow: inset 0 2px 8px rgba(0,0,0,0.14);
        }
        .field-input:focus { border-color: rgba(201,169,110,0.28); transform: translateY(-1px); }
        .field-input::placeholder { color: var(--dim); }
        .field-input:focus { border-color: var(--gold-line); }

        /* ── Payment options ────────────────────────────────────────── */
        .pay-option {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 1rem;
          padding: 1rem 1.1rem;
          border: 1px solid rgba(255,255,255,0.08);
          background: rgba(255,255,255,0.03);
          cursor: pointer;
          transition: border-color 0.18s, background 0.18s, transform 0.18s;
          text-align: left;
          border-radius: 16px;
          box-shadow: 0 20px 45px -35px rgba(0,0,0,0.5);
        }
        .pay-option:hover:not(:disabled):not(.active) {
          border-color: rgba(255,255,255,0.16);
          background: rgba(255,255,255,0.06);
          transform: translateY(-1px);
        }
        .pay-option:hover:not(:disabled):not(.active) {
          border-color: var(--border-hi);
        }
        .pay-option.active {
          border-color: var(--gold);
          background: var(--gold-dim);
        }
        .pay-option:disabled { cursor: not-allowed; opacity: 0.3; }
        .pay-option-left {
          display: flex;
          align-items: center;
          gap: 0.85rem;
          color: var(--muted);
        }
        .pay-option.active .pay-option-left { color: var(--gold); }
        .pay-option-name {
          font-size: 0.82rem;
          font-weight: 500;
          color: var(--text);
        }
        .pay-option.active .pay-option-name { color: var(--gold); }
        .pay-badge {
          font-size: 0.55rem;
          font-weight: 800;
          letter-spacing: 0.35em;
          text-transform: uppercase;
          color: var(--dim);
        }
        .pay-option.active .pay-badge { color: var(--gold); opacity: 0.7; }
        .paypal-checkout {
          display: grid;
          gap: 0.8rem;
          padding-top: 0.25rem;
        }

        /* ── Fulfillment options ───────────────────────────────────── */
        .fulfillment-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 0.75rem;
        }
        .fulfillment-card {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 0.85rem;
          min-height: 74px;
          padding: 1rem;
          border: 1px solid rgba(255,255,255,0.08);
          background: rgba(255,255,255,0.03);
          color: var(--muted);
          text-align: left;
          cursor: pointer;
          transition: border-color 0.18s, background 0.18s, color 0.18s, transform 0.18s;
          border-radius: 16px;
        }
        .fulfillment-card:hover:not(.active) {
          border-color: rgba(255,255,255,0.16);
          background: rgba(255,255,255,0.06);
          transform: translateY(-1px);
        }
        .fulfillment-card.active {
          border-color: var(--gold);
          background: var(--gold-dim);
          color: var(--gold);
        }
        .fulfillment-card-main {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }
        .fulfillment-title {
          display: block;
          font-size: 0.78rem;
          font-weight: 800;
          color: var(--text);
        }
        .fulfillment-card.active .fulfillment-title { color: var(--gold); }
        .fulfillment-note {
          display: block;
          margin-top: 0.25rem;
          font-size: 0.62rem;
          color: var(--muted);
        }
        .field-grid {
          display: grid;
          gap: 0.85rem;
        }
        @media (min-width: 640px) {
          .field-grid.two { grid-template-columns: 1fr 1fr; }
        }

        /* ── Status banner ──────────────────────────────────────────── */
        .status-banner {
          padding: 1.1rem 1.25rem;
          border: 1px solid;
          border-radius: var(--radius);
        }
        .status-banner.success { border-color: var(--success-b); background: var(--success); }
        .status-banner.warning { border-color: var(--warn-b); background: var(--warn); }
        .status-banner.error   { border-color: var(--err-b); background: var(--err); }
        .status-inner { display: flex; gap: 0.85rem; }
        .status-icon-success { color: #6ee7b7; margin-top: 2px; flex-shrink: 0; }
        .status-icon-other   { color: #fbbf24; margin-top: 2px; flex-shrink: 0; }
        .status-title {
          font-size: 0.6rem;
          font-weight: 800;
          letter-spacing: 0.45em;
          text-transform: uppercase;
          color: rgba(240,240,244,0.85);
          margin-bottom: 0.4rem;
        }
        .status-body { font-size: 0.82rem; line-height: 1.65; color: var(--muted); }
        .status-order {
          margin-top: 0.4rem;
          font-size: 0.55rem;
          font-weight: 800;
          letter-spacing: 0.35em;
          text-transform: uppercase;
          color: var(--dim);
        }

        /* ── Warn note ──────────────────────────────────────────────── */
        .warn-note {
          border: 1px solid var(--warn-b);
          background: var(--warn);
          padding: 0.9rem 1.1rem;
          font-size: 0.8rem;
          line-height: 1.65;
          color: var(--muted);
          border-radius: var(--radius);
        }

        /* ── Submit button ──────────────────────────────────────────── */
        .submit-btn {
          width: 100%;
          min-height: 3.75rem;
          background: linear-gradient(135deg, #c9a96e, #f9e9b6);
          color: #060608;
          border: none;
          cursor: pointer;
          font-family: inherit;
          font-size: 0.75rem;
          font-weight: 900;
          letter-spacing: 0.52em;
          text-transform: uppercase;
          transition: opacity 0.18s, transform 0.12s, box-shadow 0.18s;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.75rem;
          border-radius: 9999px;
          box-shadow: 0 24px 60px -28px rgba(201,169,110,0.7);
        }
        .submit-btn:hover:not(:disabled) { opacity: 0.95; transform: translateY(-1px); box-shadow: 0 30px 70px -30px rgba(201,169,110,0.75); }
        .submit-btn:hover:not(:disabled) { opacity: 0.9; transform: translateY(-1px); }
        .submit-btn:active:not(:disabled) { transform: translateY(0); }
        .submit-btn:disabled { opacity: 0.3; cursor: not-allowed; }

        /* ── Empty / loading states ─────────────────────────────────── */
        .co-empty {
          min-height: 55vh;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          gap: 1.25rem;
        }
        .co-empty-icon { color: var(--dim); }
        .co-empty-title {
          font-family: 'Playfair Display', Georgia, serif;
          font-size: 2.4rem;
          font-style: italic;
          color: var(--text);
        }
        .co-empty-body { font-size: 0.85rem; line-height: 1.7; color: var(--muted); max-width: 30rem; }

        .co-loading {
          min-height: 55vh;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        /* ── Google Fonts ───────────────────────────────────────────── */
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400;0,9..40,500;0,9..40,700;0,9..40,800;1,9..40,400&family=Playfair+Display:ital,wght@0,600;0,700;1,500;1,600;1,700&display=swap');
      `}</style>

      <main className="co-page">
        <ScrollSignal label="Checkout" />
        <div className="co-inner">

          {/* Topbar */}
          <div className="co-topbar">
            <Link href="/pages/gallery" className="co-back">
              <ChevronLeft size={15} strokeWidth={1.6} />
              Gallery
            </Link>
            <span className="co-label">Print Acquisition</span>
          </div>

          {/* States */}
          {loading ? (
            <div className="co-loading">
              <Loader2 className="animate-spin" size={28} style={{ color: "var(--dim)" }} />
            </div>
          ) : !photo ? (
            <section className="co-empty">
              <AlertCircle size={36} strokeWidth={1.2} className="co-empty-icon" />
              <h1 className="co-empty-title">Photo unavailable</h1>
              <p className="co-empty-body">The selected work could not be loaded for checkout.</p>
            </section>
          ) : (
            <form onSubmit={handleConfirmOrder} className="co-grid">

              {/* ── Left column ── */}
              <section className="co-left">
                <div className="co-img-frame">
                  {imageUrl && <ProtectedImage src={imageUrl} alt={photo.title} />}
                </div>

                <div className="co-meta">
                  <div>
                    <p className="co-category">{photo.category || "Collection"}</p>
                    <h1 className="co-title">{photo.title}</h1>
                  </div>
                  <div className="co-status-pill">
                    <span className="co-status-label">Status</span>
                    <span className={`co-status-value ${isForSale ? "available" : ""}`}>
                      {isForSale ? "Available" : "Not for sale"}
                    </span>
                  </div>
                </div>
              </section>

              {/* ── Right sidebar ── */}
              <aside className="co-aside">

                {/* Step 1 — Size */}
                <section className="co-section">
                  <StepLabel n="01" title="Size" />
                  {hasSizes ? (
                    <div className="size-grid">
                      {sizes.map((size) => {
                        const priced = hasSizePrice(size);
                        const active = selectedSize?.key === size.key;

                        return (
                          <button
                            key={size.key}
                            type="button"
                            disabled={!priced}
                            aria-pressed={active}
                            onClick={() => priced && setSelectedSize(size)}
                            className={`size-card ${active ? "active" : ""}`}
                          >
                            <span className="size-card-main">
                              <span className="size-card-title">
                                {size.label}
                                {size.recommended && <span className="size-badge">Recommended</span>}
                              </span>
                              {size.description && (
                                <span className="size-card-desc">{size.description}</span>
                              )}
                            </span>
                            <span className="size-card-price">
                              {priced ? formatMoney(Number(size.price || 0), currency) : "Price on request"}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="warn-note">
                      No size options are listed for this work yet. Checkout will use the base photo price plus the selected finish.
                    </p>
                  )}
                </section>

                {/* Step 2 — Print finish */}
                <section className="co-section">
                  <StepLabel n="02" title="Finish" />
                  <div className="print-grid">
                    {([
                      ["canvas", canvasExtra, "Canvas"],
                      ["frame", frameExtra, "Frame"],
                    ] as const).map(([type, extra, label]) => (
                      <button
                        key={type}
                        type="button"
                        aria-pressed={selectedFinish === type}
                        onClick={() => setSelectedFinish(type)}
                        className={`print-card ${selectedFinish === type ? "active" : ""}`}
                      >
                        <span className="print-card-label">{label}</span>
                        <span className="print-card-price">+ {formatMoney(extra, currency)}</span>
                      </button>
                    ))}
                  </div>
                </section>

                {/* Price summary */}
                <div className="price-box">
                  <div className="price-row">
                    <span>Base photo price</span>
                    <span>{formatMoney(baseAmount, currency)}</span>
                  </div>
                  {hasSizes && (
                    <div className="price-row">
                      <span>{selectedSize ? `${selectedSize.label} size` : "Size"}</span>
                      <span>{selectedSize ? formatMoney(selectedSizePrice, currency) : "Select a size"}</span>
                    </div>
                  )}
                  <div className="price-row">
                    <span>{selectedFinish === "canvas" ? "Canvas" : "Frame"} finish</span>
                    <span>{formatMoney(finishPrice, currency)}</span>
                  </div>
                  <div className="price-total">
                    <span className="price-total-label">Total</span>
                    <span className="price-total-amount">{formatMoney(total, currency)}</span>
                  </div>
                  {shouldShowConvertedTotal && convertedTotalUsd !== null && (
                    <div className="price-row" style={{ justifyContent: "space-between", color: "var(--muted)", fontSize: "0.78rem" }}>
                      <span>USD (live rate)</span>
                      <span>{formatUsdAmount(convertedTotalUsd)}</span>
                    </div>
                  )}
                </div>

                {/* Step 3 — Customer */}
                <section className="co-section">
                  <StepLabel n="03" title="Customer" />

                  <div className="mode-toggle">
                    <button
                      type="button"
                      onClick={() => setCheckoutMode("guest")}
                      className={`mode-btn ${checkoutMode === "guest" ? "active" : ""}`}
                    >
                      Guest
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (isLoggedIn) {
                          setCheckoutMode("account");
                        } else {
                          router.push("/login");
                        }
                      }}
                      className={`mode-btn ${checkoutMode === "account" ? "active" : ""}`}
                    >
                      Account
                    </button>
                  </div>

                  {checkoutMode === "account" && (
                    <>
                      <p className="warn-note">
                        {isLoggedIn
                          ? "Using your saved account email and phone for checkout."
                          : "Please sign in to use account checkout. Guest checkout remains available."}
                      </p>
                      {!isLoggedIn && (
                        <p className="warn-note">
                          <Link href="/login" className="underline">
                            Sign in to continue with account checkout.
                          </Link>
                        </p>
                      )}
                    </>
                  )}

                  <div style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}>
                    <label className="field">
                      <span className="field-label">Name</span>
                      <input
                        required
                        type="text"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="Full name"
                        autoComplete="name"
                        className="field-input"
                        readOnly={checkoutMode === "account" && isLoggedIn}
                      />
                    </label>
                    <label className="field">
                      <span className="field-label">Email</span>
                      <input
                        required
                        type="email"
                        value={customerEmail}
                        onChange={(e) => setCustomerEmail(e.target.value)}
                        placeholder="buyer@example.com"
                        autoComplete="email"
                        className="field-input"
                        readOnly={checkoutMode === "account" && isLoggedIn}
                      />
                    </label>
                    <label className="field">
                      <span className="field-label">Phone</span>
                      <input
                        required
                        type="tel"
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        placeholder="2547XXXXXXXX"
                        inputMode="tel"
                        autoComplete="tel"
                        className="field-input"
                        readOnly={checkoutMode === "account" && isLoggedIn}
                      />
                    </label>
                  </div>
                </section>

                {/* Step 4 — Fulfillment */}
                <section className="co-section">
                  <StepLabel n="04" title="Delivery" />

                  <div className="fulfillment-grid">
                    {([
                      ["delivery", "Delivery", "Ship to address", MapPin],
                      ["pickup", "Pickup", "Collect in person", User],
                    ] as const).map(([type, label, note, Icon]) => (
                      <button
                        key={type}
                        type="button"
                        aria-pressed={deliveryType === type}
                        onClick={() => setDeliveryType(type)}
                        className={`fulfillment-card ${deliveryType === type ? "active" : ""}`}
                      >
                        <span className="fulfillment-card-main">
                          <Icon size={17} strokeWidth={1.5} />
                          <span>
                            <span className="fulfillment-title">{label}</span>
                            <span className="fulfillment-note">{note}</span>
                          </span>
                        </span>
                        {deliveryType === type && <Check size={16} strokeWidth={1.6} />}
                      </button>
                    ))}
                  </div>

                  {deliveryType === "delivery" ? (
                    <div className="field-grid">
                      <label className="field">
                        <span className="field-label">Address</span>
                        <input
                          required
                          type="text"
                          value={deliveryAddress}
                          onChange={(e) => setDeliveryAddress(e.target.value)}
                          placeholder="Street, building, or landmark"
                          autoComplete="shipping street-address"
                          className="field-input"
                        />
                      </label>
                      <div className="field-grid two">
                        <label className="field">
                          <span className="field-label">{deliveryCountry === "USA" ? "State" : "City"}</span>
                          <input
                            required
                            type="text"
                            value={deliveryCity}
                            onChange={(e) => setDeliveryCity(e.target.value)}
                            placeholder={deliveryCountry === "USA" ? "CA, NY, TX, etc." : "Nairobi"}
                            autoComplete={deliveryCountry === "USA" ? "shipping address-level1" : "shipping address-level2"}
                            className="field-input"
                          />
                        </label>
                        <label className="field">
                          <span className="field-label">Postal Code</span>
                          <input
                            type="text"
                            value={deliveryPostalCode}
                            onChange={(e) => setDeliveryPostalCode(e.target.value)}
                            placeholder="Optional"
                            autoComplete="shipping postal-code"
                            className="field-input"
                          />
                        </label>
                      </div>
                      <label className="field">
                        <span className="field-label">Country</span>
                        <input
                          required
                          type="text"
                          value={deliveryCountry}
                          onChange={(e) => setDeliveryCountry(e.target.value)}
                          placeholder="Kenya"
                          autoComplete="shipping country-name"
                          className="field-input"
                        />
                      </label>
                    </div>
                  ) : (
                    <div className="field-grid">
                      <label className="field">
                        <span className="field-label">Pickup Location</span>
                        <select
                          required
                          value={pickupLocationId}
                          onChange={(e) => setPickupLocationId(e.target.value)}
                          className="field-input"
                        >
                          {!pickupLocations.length && (
                            <option value="">No pickup locations available</option>
                          )}
                          {pickupLocations.map((location) => (
                            <option key={String(location.id)} value={String(location.id)}>
                              {location.name}
                            </option>
                          ))}
                        </select>
                      </label>
                      {selectedPickupLocation && (
                        <p className="warn-note">
                          {[selectedPickupLocation.address, selectedPickupLocation.city, selectedPickupLocation.country]
                            .filter(Boolean)
                            .join(", ") || "Pickup details will be confirmed after payment."}
                        </p>
                      )}
                    </div>
                  )}
                </section>

                {/* Step 5 — Payment */}
                <section className="co-section">
                  <StepLabel n="05" title="Payment" />

                  <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem" }}>
                    {([
                      ["paypal", "PayPal", paypalNeedsConversion ? paypalCurrency : "PayPal approval", WalletCards],
                      ["mpesa", "M-Pesa", "STK prompt", Smartphone],
                      ["stripe", "Stripe", "Card checkout", CreditCard],
                      ["debit", "Debit", "Debit card", CreditCard],
                    ] as const).map(([method, label, badge, Icon]) => {
                      const enabled = true;
                      return (
                        <button
                          key={method}
                          type="button"
                          disabled={!enabled}
                          onClick={() => enabled && setPaymentMethod(method)}
                          className={`pay-option ${paymentMethod === method ? "active" : ""}`}
                        >
                          <span className="pay-option-left">
                            <Icon size={17} strokeWidth={1.4} />
                            <span className="pay-option-name">{label}</span>
                          </span>
                          <span className="pay-badge">{badge}</span>
                        </button>
                      );
                    })}
                  </div>
                  {paypalNeedsConversion && (
                    <p className="warn-note">
                      PayPal checkout will be created in {paypalCurrency}; your order summary remains priced in {currency}.
                      {currency.toUpperCase() === "KES" && convertedTotalUsd !== null ? (
                        <> Live PayPal total: {formatUsdAmount(convertedTotalUsd)}.</>
                      ) : null}
                    </p>
                  )}
                  {paymentMethod === "paypal" && (
                    <div className="paypal-checkout">
                      {paypalMessage && (
                        <p className="warn-note">{paypalMessage}</p>
                      )}
                      {canSubmit ? (
                        paypalReady ? (
                          <div ref={paypalButtonsRef} />
                        ) : (
                          <p className="warn-note">Loading PayPal checkout...</p>
                        )
                      ) : (
                        <p className="warn-note">{checkoutBlocker || "Complete checkout details to continue with PayPal."}</p>
                      )}
                    </div>
                  )}
                </section>

                {/* Status */}
                {status && (
                  <section role="status" className={`status-banner ${status.kind}`}>
                    <div className="status-inner">
                      {status.kind === "success" ? (
                        <Check size={17} strokeWidth={1.5} className="status-icon-success" />
                      ) : (
                        <AlertCircle size={17} strokeWidth={1.5} className="status-icon-other" />
                      )}
                      <div>
                        <p className="status-title">{status.title}</p>
                        <p className="status-body">{status.body}</p>
                        {status.orderId && (
                          <p className="status-order">Order #{status.orderId}</p>
                        )}
                      </div>
                    </div>
                  </section>
                )}

                {/* Submit */}
                {!canSubmit && !loading && photo && (
                  <p className="warn-note">{checkoutBlocker || "Complete checkout details to continue."}</p>
                )}

                <button
                  type="submit"
                  disabled={!canSubmit || submitting || paymentMethod === "paypal"}
                  className="submit-btn"
                >
                  {submitting && <Loader2 size={15} className="animate-spin" />}
                  {paymentMethod === "paypal" ? "Use PayPal Button" : "Confirm Order"}
                </button>

              </aside>
            </form>
          )}
        </div>
      </main>
    </>
  );
};

const CheckoutPage = () => (
  <>
    <Suspense fallback={<div style={{ minHeight: "100svh", background: "#060608" }} />}>
      <CheckoutContent />
    </Suspense>
  </>
);

export default CheckoutPage;
