"use client";

import { Suspense, useCallback, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, CheckCircle2, ChevronLeft, Loader2 } from "lucide-react";
import { ApiRequestError, createOrder } from "@/services/api";
import CheckoutStep from "./_components/CheckoutStep";
import PrintOptions from "./_components/PrintOptions";
import DetailsForm from "./_components/DetailsForm";
import PaymentStep from "./_components/PaymentStep";
import OrderSummary from "./_components/OrderSummary";
import { useCheckoutData } from "./_components/useCheckoutData";
import {
  type CheckoutForm,
  type CheckoutStatus,
  type FieldErrors,
  type PaymentMethod,
  type StepId,
  computePrice,
  emptyForm,
  getOrderId,
  getPayPalOrderId,
  getPhotoUrl,
  isKenyanMobile,
  isPhotoForSale,
  validateDetails,
  validatePayment,
  validatePrint,
} from "./_components/checkout-lib";
import "./checkout.css";

const STEPS: StepId[] = ["print", "details", "payment"];

const CheckoutContent = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const photoId = searchParams.get("photo_id");
  const retryOrderId = searchParams.get("order_id");

  const [form, setForm] = useState<CheckoutForm>(emptyForm);
  const [step, setStep] = useState<StepId>("print");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<CheckoutStatus | null>(null);
  const paypalOrder = useRef<{ orderId: string; paypalOrderId: string } | null>(null);

  const { photo, loading, pickupLocations, account } = useCheckoutData({ photoId, retryOrderId, setForm });

  const currency = photo?.currency || "KES";
  const price = useMemo(() => computePrice(photo, form), [photo, form]);
  const imageUrl = useMemo(() => (photo ? getPhotoUrl(photo) : ""), [photo]);
  const forSale = isPhotoForSale(photo);
  const loginHref = `/login?next=${encodeURIComponent(`/checkout?${searchParams.toString()}`)}`;

  const update = useCallback((patch: Partial<CheckoutForm>) => {
    setForm((current) => ({ ...current, ...patch }));
    // Clear the error of a field as soon as the buyer edits it
    setErrors((current) => {
      const next = { ...current };
      (Object.keys(patch) as Array<keyof CheckoutForm>).forEach((key) => delete next[key]);
      return next;
    });
  }, []);

  const stepState = (id: StepId) => {
    const position = STEPS.indexOf(id);
    const current = STEPS.indexOf(step);
    return position < current ? "complete" : position === current ? "active" : "upcoming";
  };

  const goTo = (id: StepId) => {
    setStatus(null);
    setErrors({});
    setStep(id);
  };

  const continueFrom = (id: StepId) => {
    const found = id === "print" ? validatePrint(photo, form) : validateDetails(form, pickupLocations);
    setErrors(found);
    if (Object.keys(found).length) return;
    if (id === "details" && !form.paymentMethod) {
      // Sensible default: M-Pesa for Kenyan numbers, card/PayPal otherwise
      setForm((current) => ({
        ...current,
        paymentMethod: (isKenyanMobile(current.phone) ? "mpesa" : "paypal") as PaymentMethod,
      }));
    }
    setStep(id === "print" ? "details" : "payment");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const buildPayload = (method: PaymentMethod) => ({
    photo_id: Number(photo?.id),
    customer_name: form.name.trim(),
    customer_email: form.email.trim(),
    customer_phone: form.phone.trim(),
    amount: price.total, // display only: the API recalculates the price
    size: form.size?.label,
    finish: form.finish,
    delivery_type: form.deliveryType,
    ...(form.deliveryType === "delivery"
      ? {
          delivery_address: form.address.trim(),
          delivery_city: form.city.trim(),
          delivery_postal_code: form.postalCode.trim() || undefined,
          delivery_country: form.country.trim(),
        }
      : { pickup_location_id: form.pickupLocationId }),
    payment_method: method,
    customer_id: account?.id,
  });

  // The tracker page uses this to verify the buyer when they aren't signed in
  const rememberContact = (orderId: string) => {
    window.localStorage.setItem(`order:${orderId}:contact`, JSON.stringify({
      email: form.email.trim(),
      phone: form.phone.trim(),
      name: form.name.trim(),
      paymentMethod: form.paymentMethod,
      deliveryType: form.deliveryType,
      savedAt: new Date().toISOString(),
    }));
  };

  const showError = (title: string, error: unknown, fallback: string) => {
    const body = error instanceof ApiRequestError || error instanceof Error ? error.message : fallback;
    setStatus({ kind: "error", title, body });
  };

  const payWithMpesa = async () => {
    const found = validatePayment(form);
    setErrors(found);
    if (Object.keys(found).length || !photo) return;

    setSubmitting(true);
    setStatus(null);
    try {
      const result = await createOrder(buildPayload("mpesa"));
      const orderId = getOrderId(result);
      if (orderId) rememberContact(orderId);
      if (result.stk_response?.ResponseCode === "0" && orderId) {
        router.push(`/checkout/tracker?order_id=${encodeURIComponent(orderId)}`);
        return;
      }
      setStatus({
        kind: "warning",
        title: "We couldn’t send the M-Pesa prompt",
        body: result.stk_response?.errorMessage || result.stk_response?.CustomerMessage
          || "Check the phone number and try again, or pay by card instead.",
        orderId,
      });
    } catch (error) {
      showError("We couldn’t send the M-Pesa prompt", error, "Please check your details and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const paypal = {
    createOrder: async () => {
      setStatus(null);
      try {
        const result = await createOrder(buildPayload("paypal"));
        const orderId = getOrderId(result);
        const paypalOrderId = getPayPalOrderId(result);
        if (!orderId || !paypalOrderId) throw new Error("PayPal checkout could not be started.");
        rememberContact(orderId);
        paypalOrder.current = { orderId, paypalOrderId };
        return paypalOrderId;
      } catch (error) {
        showError("PayPal checkout couldn’t start", error, "Please try again or pay with M-Pesa.");
        throw error;
      }
    },
    onApprove: async (data: { orderID?: string }) => {
      const local = paypalOrder.current;
      const paypalOrderId = local?.paypalOrderId || data.orderID;
      if (!local?.orderId || !paypalOrderId) {
        setStatus({ kind: "error", title: "Payment approved, but we lost track of the order", body: "Please contact us. You have not been charged twice." });
        return;
      }
      setSubmitting(true);
      try {
        const response = await fetch("/paypal/capture", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ order_id: Number(local.orderId), paypal_order_id: paypalOrderId }),
        });
        const result = await response.json().catch(() => null) as { success?: boolean; error?: string } | null;
        if (!response.ok || result?.success !== true) {
          throw new Error(result?.error || "Your payment could not be completed.");
        }
        window.location.assign(`/payments/paypal-success?order_id=${encodeURIComponent(local.orderId)}`);
      } catch (error) {
        showError("Payment not completed", error, "Please try again.");
        setSubmitting(false);
      }
    },
    onCancel: () => {
      setStatus({ kind: "warning", title: "Payment cancelled", body: "No money was taken. You can try again whenever you’re ready." });
    },
    onError: (error: unknown) => {
      console.error("PayPal error:", error);
      setStatus((current) => current ?? {
        kind: "error",
        title: "PayPal ran into a problem",
        body: "Please try again, or pay with M-Pesa.",
      });
    },
  };

  if (loading) {
    return (
      <div className="co-center" aria-live="polite">
        <Loader2 className="animate-spin" size={26} aria-hidden="true" />
        <span className="sr-only">Loading checkout</span>
      </div>
    );
  }

  if (!photo || !forSale) {
    return (
      <section className="co-center co-empty">
        <AlertCircle size={34} strokeWidth={1.2} aria-hidden="true" />
        <h1 className="co-summary-title">{photo ? "This print isn’t for sale right now" : "We couldn’t find that print"}</h1>
        <p className="co-note">Browse the gallery to choose another piece.</p>
        <Link href="/pages/gallery" className="co-pay-btn co-inline-btn">Back to gallery</Link>
      </section>
    );
  }

  const deliverySummary = form.deliveryType === "pickup"
    ? `Pickup · ${pickupLocations.find((location) => String(location.id) === form.pickupLocationId)?.name ?? ""}`
    : `Delivery to ${[form.city, form.country].filter(Boolean).join(", ")}`;

  return (
    <div className="co-layout">
      <div className="co-steps">
        <CheckoutStep
          number={1}
          title="Choose your print"
          state={stepState("print")}
          summary={[form.size?.label, form.finish === "canvas" ? "Canvas" : "Framed"].filter(Boolean).join(" · ")}
          onEdit={() => goTo("print")}
        >
          <PrintOptions
            photo={photo}
            currency={currency}
            size={form.size}
            finish={form.finish}
            sizeError={errors.size}
            onSizeChange={(size) => update({ size })}
            onFinishChange={(finish) => update({ finish })}
          />
          <button type="button" className="co-pay-btn" onClick={() => continueFrom("print")}>Continue</button>
        </CheckoutStep>

        <CheckoutStep
          number={2}
          title="Your details"
          state={stepState("details")}
          summary={<>{form.name} · {form.email}<br />{deliverySummary}</>}
          onEdit={() => goTo("details")}
        >
          <DetailsForm
            form={form}
            errors={errors}
            account={account}
            pickupLocations={pickupLocations}
            loginHref={loginHref}
            onChange={update}
          />
          <button type="button" className="co-pay-btn" onClick={() => continueFrom("details")}>Continue to payment</button>
        </CheckoutStep>

        <CheckoutStep number={3} title="Payment" state={stepState("payment")}>
          <PaymentStep
            form={form}
            errors={errors}
            total={price.total}
            currency={currency}
            phoneLocked={Boolean(account?.phone)}
            submitting={submitting}
            onChange={update}
            onPayMpesa={payWithMpesa}
            paypal={paypal}
          />
        </CheckoutStep>

        {status && (
          <div role="alert" className={`co-status is-${status.kind}`}>
            {status.kind === "success"
              ? <CheckCircle2 size={18} aria-hidden="true" />
              : <AlertCircle size={18} aria-hidden="true" />}
            <div>
              <p className="co-status-title">{status.title}</p>
              <p className="co-status-body">{status.body}</p>
              {status.orderId && <p className="co-status-body">Order #{status.orderId}</p>}
            </div>
          </div>
        )}
      </div>

      <OrderSummary photo={photo} imageUrl={imageUrl} form={form} currency={currency} price={price} />
    </div>
  );
};

const CheckoutPage = () => (
  <main className="co-page">
    <div className="co-inner">
      <div className="co-topbar">
        <Link href="/pages/gallery" className="co-back">
          <ChevronLeft size={15} strokeWidth={1.6} aria-hidden="true" />
          Gallery
        </Link>
        <span className="co-eyebrow">Secure checkout</span>
      </div>
      <Suspense fallback={<div className="co-center"><Loader2 className="animate-spin" size={26} aria-hidden="true" /></div>}>
        <CheckoutContent />
      </Suspense>
    </div>
  </main>
);

export default CheckoutPage;
