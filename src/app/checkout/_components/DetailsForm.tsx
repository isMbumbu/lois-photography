import Link from "next/link";
import { MapPin, Store } from "lucide-react";
import Field from "./Field";
import type { AccountCustomer } from "./useCheckoutData";
import type { CheckoutForm, FieldErrors, PickupLocation } from "./checkout-lib";

interface DetailsFormProps {
  form: CheckoutForm;
  errors: FieldErrors;
  account: AccountCustomer | null;
  pickupLocations: PickupLocation[];
  loginHref: string;
  onChange: (patch: Partial<CheckoutForm>) => void;
}

/** Step 2: who is buying and where the print goes. */
const DetailsForm = ({ form, errors, account, pickupLocations, loginHref, onChange }: DetailsFormProps) => {
  const pickup = pickupLocations.find((location) => String(location.id) === form.pickupLocationId);
  // A signed-in buyer's saved name/email are used for the order, so don't offer to edit them here
  const lockName = Boolean(account?.name);
  const lockEmail = Boolean(account?.email);
  const lockPhone = Boolean(account?.phone);

  return (
    <div className="co-stack">
      <fieldset className="co-fieldset">
        <legend className="co-legend">Contact</legend>
        {account ? (
          <p className="co-note">Signed in as <strong>{account.name || account.email}</strong>. Order updates go to your account email.</p>
        ) : (
          <p className="co-note">
            Checking out as a guest. <Link href={loginHref} className="co-link">Sign in</Link> to track orders in your account.
          </p>
        )}
        <Field
          label="Full name"
          value={form.name}
          onChange={(name) => onChange({ name })}
          error={errors.name}
          autoComplete="name"
          readOnly={lockName}
          required
        />
        <div className="co-row">
          <Field
            label="Email"
            type="email"
            value={form.email}
            onChange={(email) => onChange({ email })}
            error={errors.email}
            autoComplete="email"
            readOnly={lockEmail}
            required
          />
          <Field
            label="Phone"
            type="tel"
            inputMode="tel"
            value={form.phone}
            onChange={(phone) => onChange({ phone })}
            error={errors.phone}
            hint={lockPhone ? undefined : "Used for delivery and M-Pesa"}
            placeholder="0712 345 678"
            autoComplete="tel"
            readOnly={lockPhone}
            required
          />
        </div>
      </fieldset>

      <fieldset className="co-fieldset">
        <legend className="co-legend">How you’ll get it</legend>
        <div className="co-options two" role="radiogroup" aria-label="Delivery method">
          {([
            ["delivery", "Delivery", "We ship to your address", MapPin],
            ["pickup", "Pickup", "Collect from our location", Store],
          ] as const).map(([type, label, note, Icon]) => (
            <button
              key={type}
              type="button"
              role="radio"
              aria-checked={form.deliveryType === type}
              onClick={() => onChange({ deliveryType: type })}
              className={`co-option ${form.deliveryType === type ? "is-active" : ""}`}
            >
              <Icon size={18} strokeWidth={1.5} aria-hidden="true" className="co-option-icon" />
              <span className="co-option-main">
                <span className="co-option-title">{label}</span>
                <span className="co-option-note">{note}</span>
              </span>
            </button>
          ))}
        </div>

        {form.deliveryType === "delivery" ? (
          <>
            <Field
              label="Address"
              value={form.address}
              onChange={(address) => onChange({ address })}
              error={errors.address}
              placeholder="Street, building, apartment"
              autoComplete="shipping street-address"
              required
            />
            <div className="co-row">
              <Field
                label="City / region"
                value={form.city}
                onChange={(city) => onChange({ city })}
                error={errors.city}
                autoComplete="shipping address-level2"
                required
              />
              <Field
                label="Postal code"
                value={form.postalCode}
                onChange={(postalCode) => onChange({ postalCode })}
                hint="Optional"
                autoComplete="shipping postal-code"
              />
            </div>
            <Field
              label="Country"
              value={form.country}
              onChange={(country) => onChange({ country })}
              error={errors.country}
              autoComplete="shipping country-name"
              required
            />
          </>
        ) : pickupLocations.length ? (
          <label className={`co-field ${errors.pickupLocationId ? "has-error" : ""}`}>
            <span className="co-field-label">Pickup location</span>
            <select
              value={form.pickupLocationId}
              onChange={(event) => onChange({ pickupLocationId: event.target.value })}
              className="co-input"
            >
              {pickupLocations.map((location) => (
                <option key={String(location.id)} value={String(location.id)}>{location.name}</option>
              ))}
            </select>
            {pickup && (
              <span className="co-field-hint">
                {[pickup.address, pickup.city, pickup.country].filter(Boolean).join(", ") || "We’ll confirm pickup details by email."}
              </span>
            )}
            {errors.pickupLocationId && <span className="co-field-error">{errors.pickupLocationId}</span>}
          </label>
        ) : (
          <p className="co-field-error">Pickup isn’t available right now. Please choose delivery.</p>
        )}
      </fieldset>
    </div>
  );
};

export default DetailsForm;
