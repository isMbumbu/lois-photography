import SmartImage from "@/components/SmartImage";
import { type CheckoutForm, type CheckoutPhoto, formatMoney } from "./checkout-lib";

interface OrderSummaryProps {
  photo: CheckoutPhoto;
  imageUrl: string;
  form: CheckoutForm;
  currency: string;
  price: { base: number; sizePrice: number; finishPrice: number; total: number };
}

/** Sticky recap of what's being bought and what it costs. */
const OrderSummary = ({ photo, imageUrl, form, currency, price }: OrderSummaryProps) => (
  <aside className="co-summary" aria-label="Order summary">
    <div className="co-summary-photo" onContextMenu={(event) => event.preventDefault()}>
      {imageUrl && (
        <SmartImage
          src={imageUrl}
          alt={photo.title}
          fill
          priority
          draggable={false}
          sizes="(max-width: 1023px) 96px, 400px"
          className="object-contain"
        />
      )}
    </div>
    <div className="co-summary-body">
      <p className="co-eyebrow">{photo.category || "Fine art print"}</p>
      <h1 className="co-summary-title">{photo.title}</h1>
      <p className="co-summary-spec">
        {[form.size?.label, form.finish === "canvas" ? "Canvas" : "Framed"].filter(Boolean).join(" · ")}
      </p>
    </div>
    <dl className="co-lines">
      <div><dt>Print</dt><dd>{formatMoney(price.base, currency)}</dd></div>
      {form.size && <div><dt>{form.size.label} size</dt><dd>{formatMoney(price.sizePrice, currency)}</dd></div>}
      <div><dt>{form.finish === "canvas" ? "Canvas" : "Frame"}</dt><dd>{formatMoney(price.finishPrice, currency)}</dd></div>
      <div className="co-total"><dt>Total</dt><dd>{formatMoney(price.total, currency)}</dd></div>
    </dl>
  </aside>
);

export default OrderSummary;
