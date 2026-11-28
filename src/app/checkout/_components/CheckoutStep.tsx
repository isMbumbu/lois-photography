import type { ReactNode } from "react";
import { Check } from "lucide-react";

interface CheckoutStepProps {
  id: string;
  number: number;
  title: string;
  state: "active" | "complete" | "upcoming";
  /** One-line recap shown once the step is complete */
  summary?: ReactNode;
  onEdit?: () => void;
  children: ReactNode;
}

/** One collapsible step of checkout: open while active, a short recap once done. */
const CheckoutStep = ({ id, number, title, state, summary, onEdit, children }: CheckoutStepProps) => (
  <section id={`step-${id}`} className={`co-step is-${state}`} aria-current={state === "active" ? "step" : undefined}>
    <header className="co-step-head">
      <span className="co-step-num" aria-hidden="true">
        {state === "complete" ? <Check size={14} strokeWidth={2} /> : number}
      </span>
      <div className="co-step-heading">
        <h2 className="co-step-title">{title}</h2>
        {state === "complete" && summary && <p className="co-step-summary">{summary}</p>}
      </div>
      {state === "complete" && onEdit && (
        <button type="button" className="co-link" onClick={onEdit}>
          Edit <span className="sr-only">{title}</span>
        </button>
      )}
    </header>
    {state === "active" && <div className="co-step-body">{children}</div>}
  </section>
);

export default CheckoutStep;
