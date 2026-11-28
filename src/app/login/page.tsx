"use client";

import { Suspense, useEffect, useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { loginCustomer } from "@/services/customers";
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

type Errors = { email?: string; password?: string };

const LoginForm = () => {
  const router = useRouter();
  const next = safeNext(useSearchParams().get("next"));
  const returnTo = next || "/account";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [failure, setFailure] = useState<{ title: string; body?: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Already signed in: go straight on
  useEffect(() => {
    if (window.localStorage.getItem("authToken")) router.replace(returnTo);
  }, [router, returnTo]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const found: Errors = {};
    if (!EMAIL_PATTERN.test(email.trim())) found.email = "Enter the email you registered with.";
    if (!password) found.password = "Enter your password.";
    setErrors(found);
    setFailure(null);
    if (Object.keys(found).length) return;

    setSubmitting(true);
    try {
      await loginCustomer({ email: email.trim(), password });
      window.dispatchEvent(new StorageEvent("storage", { key: "authToken" })); // update the navbar
      router.replace(returnTo);
    } catch (error) {
      const message = error instanceof ApiRequestError ? error.message : "";
      if (/verify your email/i.test(message)) {
        setFailure({ title: "Please verify your email first", body: "Open the link we emailed you when you registered, then sign in again. Check your spam folder if you can’t find it." });
      } else if (/invalid credentials/i.test(message)) {
        setFailure({ title: "Email or password is incorrect", body: "Check both and try again." });
      } else if (/disabled/i.test(message)) {
        setFailure({ title: "This account is disabled", body: "Please contact us if you think this is a mistake." });
      } else {
        setFailure({ title: "We couldn’t sign you in", body: message || "Please try again in a moment." });
      }
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      eyebrow="Welcome back"
      title="Sign in"
      subtitle="Track your orders and check out faster with your saved details."
      footer={<>New to Isoi Luseka? <AuthLink href={withNext("/register", next)}>Create an account</AuthLink></>}
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {failure && <AuthAlert kind="error" title={failure.title}>{failure.body}</AuthAlert>}
        <AuthField
          id="login-email"
          label="Email"
          type="email"
          value={email}
          onChange={(value) => { setEmail(value); setErrors((e) => ({ ...e, email: undefined })); }}
          error={errors.email}
          autoComplete="email"
          inputMode="email"
          autoFocus
        />
        <AuthField
          id="login-password"
          label="Password"
          type="password"
          value={password}
          onChange={(value) => { setPassword(value); setErrors((e) => ({ ...e, password: undefined })); }}
          error={errors.password}
          autoComplete="current-password"
        />
        <AuthSubmit loading={submitting} loadingText="Signing in…">Sign in</AuthSubmit>
        {next?.startsWith("/checkout") && (
          <p className="text-center text-sm text-white/50 light:text-black/50">
            Or <AuthLink href={next}>continue to checkout as a guest</AuthLink>
          </p>
        )}
      </form>
    </AuthShell>
  );
};

const LoginPage = () => (
  <Suspense fallback={<div className="min-h-[100svh] bg-[#070708] light:bg-[#F9F8F3]" />}>
    <LoginForm />
  </Suspense>
);

export default LoginPage;
