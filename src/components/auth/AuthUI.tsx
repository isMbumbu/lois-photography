"use client";

import { useState, type InputHTMLAttributes, type ReactNode } from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2, Eye, EyeOff, Loader2 } from "lucide-react";
import SmartImage from "@/components/SmartImage";
import { getImageUrl } from "@/services/api";

/* Shared building blocks for the sign-in, register and verify pages. */

const SIDE_PHOTO = "amboseli-n-p-1778440225.jpg";

interface AuthShellProps {
  eyebrow: string;
  title: string;
  subtitle: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
}

/** Two-column layout on desktop (photo + form), a single focused column on phones.
    Everything starts below the fixed navbar (8rem tall on desktop) so nothing sits under it. */
export const AuthShell = ({ eyebrow, title, subtitle, children, footer }: AuthShellProps) => (
  <main className="min-h-[100svh] bg-[#070708] text-white light:bg-[#F9F8F3] light:text-[#1A1A1A] lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-6 lg:px-6 lg:pb-6 lg:pt-32">
    <aside className="relative hidden overflow-hidden rounded-2xl lg:sticky lg:top-32 lg:block lg:h-[calc(100svh-9.5rem)]" aria-hidden="true">
      <SmartImage
        src={getImageUrl(SIDE_PHOTO)}
        alt=""
        fill
        priority
        sizes="50vw"
        className="object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-black/30" />
      <div className="absolute bottom-10 left-10 right-10 text-white">
        <p className="font-serif text-3xl italic leading-tight">“Capturing the quiet power of the wild.”</p>
        <p className="mt-3 text-xs uppercase tracking-[0.3em] text-white/60">Isoi Luseka · Fine art prints</p>
      </div>
    </aside>

    <section className="flex min-h-[100svh] flex-col px-6 pb-10 pt-28 sm:px-10 lg:min-h-[calc(100svh-9.5rem)] lg:pt-0">
      <div className="mx-auto flex w-full max-w-[420px] flex-1 flex-col justify-center">
        <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#c9a96e] light:text-[#8a6a35]">{eyebrow}</p>
        <h1 className="mt-3 font-serif text-4xl tracking-tight sm:text-[2.75rem]">{title}</h1>
        <div className="mt-3 text-[0.95rem] leading-relaxed text-white/60 light:text-black/60">{subtitle}</div>
        <div className="mt-8">{children}</div>
        {footer && <div className="mt-8 border-t border-white/10 pt-6 text-sm text-white/60 light:border-black/10 light:text-black/60">{footer}</div>}
      </div>
    </section>
  </main>
);

interface AuthFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "onChange"> {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  hint?: ReactNode;
  /** Optional element on the label row, e.g. a "Forgot password?" link */
  labelAside?: ReactNode;
}

const inputClass =
  "block w-full rounded-lg border bg-white/[0.04] px-4 py-3 text-base text-white placeholder:text-white/30 transition " +
  "focus:outline-none focus:ring-2 focus:ring-[#c9a96e]/40 " +
  "light:bg-white light:text-[#1A1A1A] light:placeholder:text-black/35";

export const AuthField = ({ id, label, value, onChange, error, hint, labelAside, type = "text", ...input }: AuthFieldProps) => {
  const [visible, setVisible] = useState(false);
  const isPassword = type === "password";
  const messageId = `${id}-message`;

  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm font-medium text-white/85 light:text-black/80">{label}</label>
        {labelAside}
      </div>
      <div className="relative">
        <input
          {...input}
          id={id}
          type={isPassword && visible ? "text" : type}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          aria-invalid={Boolean(error)}
          aria-describedby={error || hint ? messageId : undefined}
          className={`${inputClass} ${isPassword ? "pr-12" : ""} ${
            error
              ? "border-rose-400/70 focus:border-rose-400"
              : "border-white/15 focus:border-[#c9a96e] light:border-black/15 light:focus:border-[#8a6a35]"
          }`}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setVisible((current) => !current)}
            className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-white/50 hover:text-white light:text-black/45 light:hover:text-black"
            aria-label={visible ? "Hide password" : "Show password"}
            aria-pressed={visible}
          >
            {visible ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
      </div>
      {(error || hint) && (
        <p id={messageId} className={`mt-1.5 text-[0.8rem] ${error ? "text-rose-400 light:text-rose-700" : "text-white/45 light:text-black/50"}`}>
          {error || hint}
        </p>
      )}
    </div>
  );
};

export const AuthAlert = ({ kind, title, children }: { kind: "error" | "success"; title: string; children?: ReactNode }) => (
  <div
    role={kind === "error" ? "alert" : "status"}
    className={`flex gap-3 rounded-lg border p-4 text-sm ${
      kind === "error"
        ? "border-rose-400/30 bg-rose-500/10 text-rose-200 light:text-rose-800"
        : "border-emerald-400/30 bg-emerald-500/10 text-emerald-200 light:text-emerald-800"
    }`}
  >
    {kind === "error" ? <AlertCircle size={18} className="mt-0.5 shrink-0" /> : <CheckCircle2 size={18} className="mt-0.5 shrink-0" />}
    <div>
      <p className="font-semibold">{title}</p>
      {children && <div className="mt-1 leading-relaxed opacity-90">{children}</div>}
    </div>
  </div>
);

export const AuthSubmit = ({ loading, children, loadingText }: { loading: boolean; children: ReactNode; loadingText: string }) => (
  <button
    type="submit"
    disabled={loading}
    className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#c9a96e] text-[0.95rem] font-semibold text-[#070708] transition hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:cursor-progress disabled:opacity-70 light:bg-[#1A1A1A] light:text-white light:focus-visible:outline-[#1A1A1A]"
  >
    {loading && <Loader2 size={18} className="animate-spin" aria-hidden="true" />}
    {loading ? loadingText : children}
  </button>
);

export const AuthLink = ({ href, children }: { href: string; children: ReactNode }) => (
  <Link href={href} className="font-semibold text-white underline underline-offset-4 hover:text-[#c9a96e] light:text-[#1A1A1A] light:hover:text-[#8a6a35]">
    {children}
  </Link>
);

/** ?next= handling: only same-site paths, so the link can't send people to another site. */
export const safeNext = (next: string | null) =>
  next && next.startsWith("/") && !next.startsWith("//") ? next : null;

/** Carries ?next= over to the other auth page so the return path isn't lost. */
export const withNext = (path: string, next: string | null) =>
  next ? `${path}?next=${encodeURIComponent(next)}` : path;

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
