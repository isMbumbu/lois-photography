import { Check } from "lucide-react";
import {
  type CheckoutPhoto,
  type FinishType,
  type PhotoSize,
  formatMoney,
  hasSizePrice,
  parseMoney,
} from "./checkout-lib";

interface PrintOptionsProps {
  photo: CheckoutPhoto;
  currency: string;
  size: PhotoSize | null;
  finish: FinishType;
  sizeError?: string;
  onSizeChange: (size: PhotoSize) => void;
  onFinishChange: (finish: FinishType) => void;
}

const FINISHES: Array<{ type: FinishType; label: string; note: string; priceKey: "canvas_price" | "frame_price" }> = [
  { type: "canvas", label: "Canvas", note: "Gallery-wrapped, ready to hang", priceKey: "canvas_price" },
  { type: "frame", label: "Framed", note: "Mounted behind glass in a frame", priceKey: "frame_price" },
];

/** Step 1: choose print size and finish. Sizes without a price can't be picked. */
const PrintOptions = ({ photo, currency, size, finish, sizeError, onSizeChange, onFinishChange }: PrintOptionsProps) => {
  const sizes = photo.sizes || [];

  return (
    <div className="co-stack">
      {sizes.length > 0 && (
        <fieldset className="co-fieldset">
          <legend className="co-legend">Size</legend>
          <div className="co-options sizes" role="radiogroup" aria-label="Print size">
            {sizes.map((option) => {
              const priced = hasSizePrice(option);
              const active = size?.key === option.key;
              return (
                <button
                  key={option.key}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  disabled={!priced}
                  onClick={() => priced && onSizeChange(option)}
                  className={`co-option ${active ? "is-active" : ""}`}
                >
                  <span className="co-option-main">
                    <span className="co-option-title">
                      {option.label}
                      {option.recommended && <span className="co-badge">Popular</span>}
                    </span>
                    {option.description && <span className="co-option-note">{option.description}</span>}
                  </span>
                  <span className="co-option-price">
                    {priced ? `+ ${formatMoney(Number(option.price), currency)}` : "On request"}
                  </span>
                  {active && <Check className="co-option-check" size={16} strokeWidth={2} aria-hidden="true" />}
                </button>
              );
            })}
          </div>
          {sizeError && <p className="co-field-error">{sizeError}</p>}
        </fieldset>
      )}

      <fieldset className="co-fieldset">
        <legend className="co-legend">Finish</legend>
        <div className="co-options two" role="radiogroup" aria-label="Print finish">
          {FINISHES.map(({ type, label, note, priceKey }) => {
            const active = finish === type;
            const extra = parseMoney(photo[priceKey]);
            return (
              <button
                key={type}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => onFinishChange(type)}
                className={`co-option ${active ? "is-active" : ""}`}
              >
                <span className="co-option-main">
                  <span className="co-option-title">{label}</span>
                  <span className="co-option-note">{note}</span>
                </span>
                <span className="co-option-price">{extra ? `+ ${formatMoney(extra, currency)}` : "Included"}</span>
                {active && <Check className="co-option-check" size={16} strokeWidth={2} aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      </fieldset>
    </div>
  );
};

export default PrintOptions;
