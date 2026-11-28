"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import { verifyEmail } from "@/services/customers";
import { ApiRequestError } from "@/services/api";
import { AuthAlert, AuthLink, AuthShell } from "@/components/auth/AuthUI";

type State =
  | { kind: "checking" }
  | { kind: "verified" }
  | { kind: "failed"; reason: string }
  | { kind: "missing" };

/** Opened from the link in the verification email: /verify?token=… */
const VerifyContent = () => {
  const token = useSearchParams().get("token") || "";
  const [state, setState] = useState<State>(token ? { kind: "checking" } : { kind: "missing" });
  // A token works once; never send it twice (React dev mode runs effects twice)
  const attempted = useRef<string | null>(null);

  useEffect(() => {
    if (!token || attempted.current === token) return;
    attempted.current = token;
    verifyEmail(token)
      .then(() => setState({ kind: "verified" }))
      .catch((error) => {
        const message = error instanceof ApiRequestError ? error.message : "";
        setState({
          kind: "failed",
          reason: /expired/i.test(message)
            ? "This link has expired. Register again with the same email and we’ll send you a new one."
            : "This link isn’t valid any more. It may have been used already. Try signing in, or register again to get a new link.",
        });
      });
  }, [token]);

  if (state.kind === "verified") {
    return (
      <AuthShell eyebrow="All set" title="Email confirmed" subtitle="Your account is active. Sign in to track orders and check out faster.">
        <AuthAlert kind="success" title="Thanks for confirming your email." />
        <Link
          href="/login"
          className="mt-6 flex h-12 w-full items-center justify-center rounded-lg bg-[#c9a96e] font-semibold text-[#070708] transition hover:brightness-110 light:bg-[#1A1A1A] light:text-white"
        >
          Sign in
        </Link>
      </AuthShell>
    );
  }

  if (state.kind === "failed" || state.kind === "missing") {
    return (
      <AuthShell
        eyebrow="Email confirmation"
        title="We couldn’t confirm that link"
        subtitle={state.kind === "missing"
          ? "Open the link from the email we sent you. It includes a code that confirms your address."
          : state.reason}
        footer={<>Already confirmed? <AuthLink href="/login">Sign in</AuthLink></>}
      >
        <AuthLink href="/register">Register again to get a new link →</AuthLink>
      </AuthShell>
    );
  }

  return (
    <AuthShell eyebrow="Email confirmation" title="Confirming your email…" subtitle="This only takes a moment.">
      <p className="flex items-center gap-3 text-white/60 light:text-black/60" role="status">
        <Loader2 size={18} className="animate-spin" aria-hidden="true" /> Checking your link
      </p>
    </AuthShell>
  );
};

const VerifyPage = () => (
  <Suspense fallback={<div className="min-h-[100svh] bg-[#070708] light:bg-[#F9F8F3]" />}>
    <VerifyContent />
  </Suspense>
);

export default VerifyPage;
