import type { InputHTMLAttributes, ReactNode } from "react";

interface FieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "onChange"> {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  hint?: ReactNode;
}

/** Labelled text input with an inline error message tied to it for screen readers. */
const Field = ({ label, value, onChange, error, hint, id, ...input }: FieldProps) => {
  const fieldId = id || `field-${label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  const messageId = `${fieldId}-message`;
  return (
    <label className={`co-field ${error ? "has-error" : ""}`} htmlFor={fieldId}>
      <span className="co-field-label">{label}</span>
      <input
        {...input}
        id={fieldId}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={Boolean(error)}
        aria-describedby={error || hint ? messageId : undefined}
        className="co-input"
      />
      {(error || hint) && (
        <span id={messageId} className={error ? "co-field-error" : "co-field-hint"}>
          {error || hint}
        </span>
      )}
    </label>
  );
};

export default Field;
