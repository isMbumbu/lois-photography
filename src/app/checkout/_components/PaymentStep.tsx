"use client";

import { useEffect, useState } from "react";
import { CreditCard, Loader2, Lock, Smartphone } from "lucide-react";
import Field from "./Field";
import PayPalButtons from "./PayPalButtons";
import { type CheckoutForm, type FieldErrors, type PaymentMethod, formatMoney } from "./checkout-lib";

interface PaymentStepProps {
  form: CheckoutForm;
  available: Record<PaymentMethod, boolean>;
  errors: FieldErrors;
  total: number;
  currency: string;
  phoneLocked: boolean;
  submitting: boolean;
  onChange: (patch: Partial<CheckoutForm>) => void;
  onPayMpesa: () => void;
  paypal: {
    createOrder: () => Promise<string>;
    onApprove: (data: { orderID?: string }) => Promise<void>;
    onCancel: () => void;
    onError: (error: unknown) => void;
  };
}

const METHODS: Array<{ id: PaymentMethod; label: string; note: string; Icon: typeof Smartphone }> = [
  { id: "mpesa", label: "M-Pesa", note: "Pay from your phone. Kenyan numbers.", Icon: Smartphone },
  { id: "paypal", label: "Card or PayPal", note: "Visa, Mastercard or PayPal account. Charged in USD.", Icon: CreditCard },
];

/** Rough USD figure for display; the exact amount is set by the server when PayPal opens. */
const useUsdEstimate = (total: number, currency: string, enabled: boolean) => {
  const [rate, setRate] = useState<number | null>(null);
  useEffect(() => {
    if (!enabled || currency.toUpperCase() !== "KES" || rate) return;
    const controller = new AbortController();
    fetch("https://open.er-api.com/v6/latest/KES", { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => {
        const usd = Number(data?.rates?.USD);
        if (Number.isFinite(usd) && usd > 0) setRate(usd);
      })
      .catch(() => {});
    return () => controller.abort();
  }, [enabled, currency, rate]);
  if (currency.toUpperCase() === "USD") return total;
  return rate ? Math.round(total * rate * 100) / 100 : null;
};

/** Step 3: pick a method and pay. Exactly one pay action is visible at a time. */
const PaymentStep = ({
  form, available, errors, total, currency, phoneLocked, submitting, onChange, onPayMpesa, paypal,
}: PaymentStepProps) => {
  const usd = useUsdEstimate(total, currency, form.paymentMethod === "paypal");

  return (
    <div className="co-stack">
      <fieldset className="co-fieldset">
        <legend className="co-legend">Payment method</legend>
        <div className="co-options" role="radiogroup" aria-label="Payment method">
          {METHODS.map(({ id, label, note, Icon }) => {
            const active = form.paymentMethod === id;
            const enabled = available[id];
            return (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={active}
                disabled={!enabled}
                onClick={() => enabled && onChange({ paymentMethod: id })}
                className={`co-option ${active ? "is-active" : ""}`}
              >
                <Icon size={18} strokeWidth={1.5} aria-hidden="true" className="co-option-icon" />
                <span className="co-option-main">
                  <span className="co-option-title">{label}</span>
                  <span className="co-option-note">{enabled ? note : "Temporarily unavailable. Please use another method."}</span>
                </span>
              </button>
            );
          })}
        </div>
        {errors.paymentMethod && <p className="co-field-error">{errors.paymentMethod}</p>}
      </fieldset>

      {form.paymentMethod === "mpesa" && (
        <div className="co-pay-panel">
          {phoneLocked ? (
            <p className="co-note">We’ll send the M-Pesa prompt to <strong>{form.phone}</strong>.</p>
          ) : (
            <Field
              label="M-Pesa phone number"
              type="tel"
              inputMode="tel"
              value={form.phone}
              onChange={(phone) => onChange({ phone })}
              error={errors.phone}
              hint="You’ll get a prompt on this phone to enter your PIN."
              placeholder="0712 345 678"
              autoComplete="tel"
            />
          )}
          {phoneLocked && errors.phone && <p className="co-field-error">{errors.phone}</p>}
          <button type="button" className="co-pay-btn" onClick={onPayMpesa} disabled={submitting}>
            {submitting ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <Lock size={14} aria-hidden="true" />}
            {submitting ? "Sending prompt…" : `Pay ${formatMoney(total, currency)} with M-Pesa`}
          </button>
        </div>
      )}

      {form.paymentMethod === "paypal" && (
        <div className="co-pay-panel">
          <p className="co-note">
            {usd !== null && currency.toUpperCase() !== "USD"
              ? <>You’ll pay about <strong>USD {usd.toFixed(2)}</strong> ({formatMoney(total, currency)}). The exact amount shows in the PayPal window.</>
              : <>You’ll pay <strong>{formatMoney(total, currency)}</strong>.</>}
          </p>
          <PayPalButtons {...paypal} />
        </div>
      )}

      <p className="co-secure"><Lock size={12} aria-hidden="true" /> Payments are processed securely by Safaricom and PayPal. We never see your card details.</p>
    </div>
  );
};

export default PaymentStep;
