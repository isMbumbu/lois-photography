"use client";

import { Suspense, useEffect, useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { MailCheck } from "lucide-react";
import { loginCustomer, registerRequest } from "@/services/customers";
import { ApiRequestError } from "@/services/api";
import {
  AuthAlert,
  AuthField,
  AuthLink,
  AuthShell,
  AuthSubmit,
  EMAIL_PATTERN,
  safeNext,
  withNext,
} from "@/components/auth/AuthUI";

const MIN_PASSWORD = 8;

type Field = "name" | "email" | "phone" | "password" | "confirm";
type Errors = Partial<Record<Field, string>>;

const RegisterForm = () => {
  const router = useRouter();
  const next = safeNext(useSearchParams().get("next"));

  const [form, setForm] = useState<Record<Field, string>>({ name: "", email: "", phone: "", password: "", confirm: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [failure, setFailure] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [resendState, setResendState] = useState<"idle" | "sending" | "sent" | "failed">("idle");

  useEffect(() => {
    if (window.localStorage.getItem("authToken")) router.replace(next || "/account");
  }, [router, next]);

  const set = (field: Field) => (value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const validate = (): Errors => {
    const found: Errors = {};
    if (!form.name.trim()) found.name = "Enter your full name.";
    if (!EMAIL_PATTERN.test(form.email.trim())) found.email = "Enter a valid email address.";
    const phoneDigits = form.phone.replace(/\D/g, "");
    if (form.phone.trim() && (phoneDigits.length < 9 || phoneDigits.length > 15)) found.phone = "Enter a valid phone number, or leave it empty.";
    if (form.password.length < MIN_PASSWORD) found.password = `Use at least ${MIN_PASSWORD} characters.`;
    if (form.confirm !== form.password) found.confirm = "Passwords don’t match.";
    return found;
  };

  const register = () => registerRequest({
    name: form.name.trim(),
    email: form.email.trim(),
    password: form.password,
    ...(form.phone.trim() ? { phone: form.phone.trim() } : {}),
  }) as Promise<{ verification_required?: boolean } | null>;

  // Registering again while the account is pending sends a fresh link
  const resend = async () => {
    setResendState("sending");
    try {
      await register();
      setResendState("sent");
    } catch {
      setResendState("failed");
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const found = validate();
    setErrors(found);
    setFailure(null);
    if (Object.keys(found).length) return;

    setSubmitting(true);
    try {
      const result = await register();
      if (result?.verification_required !== true) {
        // No verification email was sent (the account is already active): sign straight in
        await loginCustomer({ email: form.email.trim(), password: form.password });
        window.dispatchEvent(new StorageEvent("storage", { key: "authToken" }));
        router.replace(next || "/account");
        return;
      }
      setSentTo(form.email.trim());
    } catch (error) {
      const message = error instanceof ApiRequestError ? error.message : "";
      if (/already registered/i.test(message)) {
        setErrors({ email: "An account with this email already exists." });
        setFailure("This email is already registered. Try signing in instead.");
      } else {
        setFailure(message || "Something went wrong. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (sentTo) {
    return (
      <AuthShell
        eyebrow="Almost there"
        title="Check your inbox"
        subtitle={<>We sent a verification link to <strong className="text-white light:text-black">{sentTo}</strong>. Open it to activate your account, then sign in.</>}
        footer={<>Wrong email? <button type="button" onClick={() => { setSentTo(null); setResendState("idle"); }} className="font-semibold underline underline-offset-4">Go back and change it</button></>}
      >
        <div className="flex items-start gap-4 rounded-lg border border-white/10 bg-white/[0.03] p-5 text-sm leading-relaxed text-white/70 light:border-black/10 light:bg-black/[0.03] light:text-black/70">
          <MailCheck size={22} className="shrink-0 text-[#c9a96e]" aria-hidden="true" />
          <div>
            <p>Can’t find it? It can take a minute to arrive. Check your spam or promotions folder too. The link works for 24 hours.</p>
            <button
              type="button"
              onClick={resend}
              disabled={resendState === "sending"}
              className="mt-3 font-semibold text-white underline underline-offset-4 disabled:opacity-60 light:text-[#1A1A1A]"
            >
              {resendState === "sending" ? "Sending…" : "Resend the email"}
            </button>
            {resendState === "sent" && <p className="mt-2 text-emerald-300 light:text-emerald-700" role="status">Sent again. Use the newest email.</p>}
            {resendState === "failed" && <p className="mt-2 text-rose-300 light:text-rose-700" role="alert">Couldn’t resend right now. Please try again shortly.</p>}
          </div>
        </div>
        <div className="mt-6">
          <AuthLink href={withNext("/login", next)}>I’ve verified, take me to sign in →</AuthLink>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      eyebrow="Join the collection"
      title="Create an account"
      subtitle="Save your details for faster checkout and follow every order from print to delivery."
      footer={<>Already have an account? <AuthLink href={withNext("/login", next)}>Sign in</AuthLink></>}
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {failure && <AuthAlert kind="error" title={failure} />}
        <AuthField id="reg-name" label="Full name" value={form.name} onChange={set("name")} error={errors.name} autoComplete="name" autoFocus />
        <AuthField id="reg-email" label="Email" type="email" inputMode="email" value={form.email} onChange={set("email")} error={errors.email} autoComplete="email" />
        <AuthField
          id="reg-phone"
          label="Phone (optional)"
          type="tel"
          inputMode="tel"
          value={form.phone}
          onChange={set("phone")}
          error={errors.phone}
          hint="For delivery updates and M-Pesa payments."
          placeholder="0712 345 678"
          autoComplete="tel"
        />
        <AuthField
          id="reg-password"
          label="Password"
          type="password"
          value={form.password}
          onChange={set("password")}
          error={errors.password}
          hint={`At least ${MIN_PASSWORD} characters.`}
          autoComplete="new-password"
        />
        <AuthField id="reg-confirm" label="Confirm password" type="password" value={form.confirm} onChange={set("confirm")} error={errors.confirm} autoComplete="new-password" />
        <AuthSubmit loading={submitting} loadingText="Creating account…">Create account</AuthSubmit>
        <p className="text-center text-xs text-white/40 light:text-black/45">We’ll email you a link to confirm it’s you.</p>
      </form>
    </AuthShell>
  );
};

const RegisterPage = () => (
  <Suspense fallback={<div className="min-h-[100svh] bg-[#070708] light:bg-[#F9F8F3]" />}>
    <RegisterForm />
  </Suspense>
);

export default RegisterPage;
