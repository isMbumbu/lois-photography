"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { loginCustomer } from "@/services/customers";
import { ApiRequestError } from "@/services/api";
import { ArrowRight } from "lucide-react";

// Where to go after signing in, e.g. /login?next=/checkout?photo_id=12. Only same-site paths.
const getReturnPath = () => {
  if (typeof window === "undefined") return "/account";
  const next = new URLSearchParams(window.location.search).get("next") || "";
  return next.startsWith("/") && !next.startsWith("//") ? next : "/account";
};

const LoginPage = () => {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState<{ kind: "success" | "error"; message: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  React.useEffect(() => {
    if (typeof window !== "undefined" && window.localStorage.getItem("authToken")) {
      router.push(getReturnPath());
    }
  }, [router]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus(null);
    setSubmitting(true);

    try {
      await loginCustomer({ email: email.trim(), password });
      setStatus({ kind: "success", message: "Login successful. Redirecting…" });
      setTimeout(() => router.push(getReturnPath()), 1000);
    } catch (error) {
      const message = error instanceof ApiRequestError ? error.message : "Login failed. Please try again.";
      setStatus({ kind: "error", message });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#050505] light:bg-[#F9F8F3] text-white light:text-[#1A1A1A] selection:bg-white light:selection:bg-[#1A1A1A] selection:text-black light:selection:text-white flex flex-col justify-between relative overflow-hidden">
      <div className="h-24 md:h-32 w-full shrink-0" />

      <div className="max-w-6xl w-full mx-auto px-6 md:px-12 z-10 flex-grow flex flex-col justify-center">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 lg:gap-4">
          <div className="lg:col-span-4 space-y-8">
            <div className="space-y-4">
              <span className="text-[10px] font-black tracking-[0.6em] text-white/30 light:text-black/30 uppercase block">Authentication // Access</span>
              <h1 className="font-serif text-7xl md:text-8xl italic tracking-tighter leading-[0.8] block">Sign In</h1>
            </div>
            <div className="h-px w-12 bg-white/20 light:bg-black/20" />
            <p className="text-[9px] leading-relaxed uppercase tracking-[0.4em] text-white/40 light:text-black/40 max-w-[240px]">Access your customer account to view orders and collection details.</p>
          </div>

          <form onSubmit={handleSubmit} className="lg:col-span-8 space-y-20 lg:pl-20">
            {status ? (
              <div className={`rounded-2xl p-6 ${status.kind === "success" ? "bg-emerald-500/10 border border-emerald-400/20" : "bg-rose-500/10 border border-rose-400/20"}`}>
                <p className="text-[9px] uppercase tracking-[0.3em] font-bold text-white/80 light:text-black/80 mb-2">{status.kind === "success" ? "✓ Success" : "✕ Error"}</p>
                <p className="text-sm text-white/70 light:text-black/70">{status.message}</p>
              </div>
            ) : null}

            <div className="space-y-6">
              <div className="group space-y-4">
                <label className="text-[9px] uppercase tracking-[0.4em] text-white/20 light:text-black/20 font-bold group-focus-within:text-white light:group-focus-within:text-[#1A1A1A] transition-colors">01. Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full bg-transparent border-b border-white/10 light:border-black/10 py-4 outline-none focus:border-white light:focus:border-[#1A1A1A] transition-all duration-700 font-serif text-2xl md:text-3xl italic placeholder:text-white/[0.03] light:placeholder:text-black/[0.03]"
                  placeholder="you@example.com"
                />
              </div>

              <div className="group space-y-4">
                <label className="text-[9px] uppercase tracking-[0.4em] text-white/20 light:text-black/20 font-bold group-focus-within:text-white light:group-focus-within:text-[#1A1A1A] transition-colors">02. Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full bg-transparent border-b border-white/10 light:border-black/10 py-4 outline-none focus:border-white light:focus:border-[#1A1A1A] transition-all duration-700 font-serif text-2xl md:text-3xl italic placeholder:text-white/[0.03] light:placeholder:text-black/[0.03]"
                  placeholder="Password"
                />
              </div>
            </div>

            <div className="flex items-center gap-10 group">
              <button
                type="submit"
                disabled={submitting}
                className="relative px-14 py-6 border border-white/10 light:border-black/10 rounded-full overflow-hidden transition-all duration-1000 hover:border-white/40 light:hover:border-black/40 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <span className="relative z-10 text-[10px] uppercase tracking-[0.5em] font-black group-hover:text-black light:group-hover:text-white transition-colors duration-500">
                  {submitting ? "Signing in…" : "Sign In"}
                </span>
                <div className="absolute inset-0 bg-white light:bg-[#1A1A1A] translate-y-full group-hover:translate-y-0 transition-transform duration-[600ms] ease-[0.16, 1, 0.3, 1]" />
              </button>
              <div className="hidden md:flex items-center gap-4 opacity-20 group-hover:opacity-100 transition-opacity duration-700">
                <span className="text-[8px] uppercase tracking-[0.4em]">Enter</span>
                <ArrowRight size={18} strokeWidth={1} className="group-hover:translate-x-3 transition-transform duration-700" />
              </div>
            </div>

            <p className="text-[11px] text-white/40 light:text-black/40">
              <Link href="/register" className="text-white light:text-[#1A1A1A] underline hover:opacity-70">
                Don&apos;t have an account? Register
              </Link>
            </p>
          </form>
        </div>
      </div>

      <footer className="w-full py-10 px-6 md:px-12 flex justify-between items-end">
        <div className="space-y-2">
          <div className="flex gap-4 items-center">
            <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
            <p className="text-[8px] uppercase tracking-[0.8em] font-bold">Auth System Live</p>
          </div>
          <p className="text-[7px] uppercase tracking-[0.5em] text-white/20 light:text-black/20">ISOI LUSEKA © 2026</p>
        </div>
        <div className="text-right">
          <p className="text-[8px] uppercase tracking-[0.8em] font-bold">Nairobi // KE</p>
          <p className="text-[7px] uppercase tracking-[0.5em] text-white/20 light:text-black/20">36.8219° E, 1.2921° S</p>
        </div>
      </footer>
    </main>
  );
};

export default LoginPage;
