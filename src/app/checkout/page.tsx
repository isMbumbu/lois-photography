"use client";

import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, Check, CheckCircle2, ChevronLeft, Loader2 } from "lucide-react";
import { ApiRequestError, createOrder, fetchPaymentMethods } from "@/services/api";
import CheckoutStep from "./_components/CheckoutStep";
import PrintOptions from "./_components/PrintOptions";
import DetailsForm from "./_components/DetailsForm";
import PaymentStep from "./_components/PaymentStep";
import OrderSummary from "./_components/OrderSummary";
import { percentLabel, usePromotion } from "@/lib/promotion";
import { useCheckoutData } from "./_components/useCheckoutData";
import {
  type CheckoutForm,
  type CheckoutStatus,
  type FieldErrors,
  type PaymentMethod,
  type StepId,
  computePrice,
  emptyForm,
  formatMoney,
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

  // Payment options that are actually set up on the server
  const [available, setAvailable] = useState<Record<PaymentMethod, boolean>>({ mpesa: true, paypal: true });
  useEffect(() => {
    fetchPaymentMethods().then(({ mpesa, paypal }) => {
      setAvailable({ mpesa, paypal });
      // Don't leave an unavailable method selected
      setForm((current) => (
        current.paymentMethod && !({ mpesa, paypal })[current.paymentMethod]
          ? { ...current, paymentMethod: mpesa ? "mpesa" : paypal ? "paypal" : null }
          : current
      ));
    });
  }, []);

  const currency = photo?.currency || "KES";
  const promo = usePromotion();
  const price = useMemo(() => computePrice(photo, form, promo), [photo, form, promo]);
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

  // Bring a step's header into view (below the fixed navbar, via scroll-margin in CSS)
  const scrollToStep = (id: StepId) => {
    requestAnimationFrame(() => {
      document.getElementById(`step-${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

  const goTo = (id: StepId) => {
    setStatus(null);
    setErrors({});
    setStep(id);
    scrollToStep(id);
  };

  const continueFrom = (id: StepId) => {
    const found = id === "print" ? validatePrint(photo, form) : validateDetails(form, pickupLocations);
    setErrors(found);
    if (Object.keys(found).length) return;
    if (id === "details" && !form.paymentMethod) {
      // Sensible default: M-Pesa for Kenyan numbers, card/PayPal otherwise, if available
      setForm((current) => {
        const preferred: PaymentMethod = isKenyanMobile(current.phone) ? "mpesa" : "paypal";
        const fallback: PaymentMethod = preferred === "mpesa" ? "paypal" : "mpesa";
        const paymentMethod = available[preferred] ? preferred : available[fallback] ? fallback : null;
        return { ...current, paymentMethod };
      });
    }
    const nextStep: StepId = id === "print" ? "details" : "payment";
    setStep(nextStep);
    scrollToStep(nextStep);
  };

  // One primary action for the sticky phone bar, matching the open step
  const mobileAction = step === "print"
    ? { label: "Continue", run: () => continueFrom("print") }
    : step === "details"
      ? { label: "Continue to payment", run: () => continueFrom("details") }
      : { label: "Choose how to pay", run: () => scrollToStep("payment") };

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
        <Link href="/gallery" className="co-pay-btn co-inline-btn">Back to gallery</Link>
      </section>
    );
  }

  const deliverySummary = form.deliveryType === "pickup"
    ? `Pickup · ${pickupLocations.find((location) => String(location.id) === form.pickupLocationId)?.name ?? ""}`
    : `Delivery to ${[form.city, form.country].filter(Boolean).join(", ")}`;

  const progress: Array<{ id: StepId; label: string }> = [
    { id: "print", label: "Print" },
    { id: "details", label: "Details" },
    { id: "payment", label: "Payment" },
  ];

  return (
    <>
    <ol className="co-progress" aria-label="Checkout progress">
      {progress.map(({ id, label }, index) => {
        const state = stepState(id);
        return (
          <li key={id} className={`co-progress-item is-${state}`} aria-current={state === "active" ? "step" : undefined}>
            {state === "complete" ? (
              <button type="button" onClick={() => goTo(id)} className="co-progress-btn">
                <span className="co-progress-dot"><Check size={12} strokeWidth={2.5} aria-hidden="true" /></span>
                {label}
              </button>
            ) : (
              <span className="co-progress-btn">
                <span className="co-progress-dot">{index + 1}</span>
                {label}
              </span>
            )}
          </li>
        );
      })}
    </ol>
    <div className="co-layout">
      <div className="co-steps">
        <CheckoutStep
          id="print"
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
          id="details"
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

        <CheckoutStep id="payment" number={3} title="Payment" state={stepState("payment")}>
          <PaymentStep
            form={form}
            available={available}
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

      <OrderSummary photo={photo} imageUrl={imageUrl} form={form} currency={currency} price={price} promo={promo} />
    </div>

    {/* Phones: the total and the next action are always on screen */}
    <div className="co-mobilebar">
      <div className="co-mobilebar-total">
        <span>{promo && price.discount > 0 ? <>Total · <em className="co-sale-tag">{percentLabel(promo)}</em></> : "Total"}</span>
        <strong>
          {price.discount > 0 && <s className="co-was">{formatMoney(price.subtotal, currency)}</s>}
          {formatMoney(price.total, currency)}
        </strong>
      </div>
      <button type="button" className="co-pay-btn" onClick={mobileAction.run} disabled={submitting}>
        {mobileAction.label}
      </button>
    </div>
    </>
  );
};

const CheckoutPage = () => (
  <div className="co-page">
    <div className="co-inner">
      <div className="co-topbar">
        <Link href="/gallery" className="co-back">
          <ChevronLeft size={15} strokeWidth={1.6} aria-hidden="true" />
          Gallery
        </Link>
        <span className="co-eyebrow">Secure checkout</span>
      </div>
      <Suspense fallback={<div className="co-center"><Loader2 className="animate-spin" size={26} aria-hidden="true" /></div>}>
        <CheckoutContent />
      </Suspense>
    </div>
  </div>
);

export default CheckoutPage;
