"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { verifyEmail } from "@/services/customers";
import { ApiRequestError } from "@/services/api";
import { ArrowRight } from "lucide-react";

const VerifyPage = () => {
  const [token, setToken] = useState("");
  const [manualToken, setManualToken] = useState("");
  const [status, setStatus] = useState<{ kind: "success" | "error" | "info"; message: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const submitToken = async (verificationToken: string) => {
    setStatus(null);
    setSubmitting(true);
    try {
      await verifyEmail(verificationToken);
      setStatus({ kind: "success", message: "Email verified successfully. Redirecting to login…" });
      setTimeout(() => (window.location.href = "/login"), 1500);
    } catch (error) {
      const message = error instanceof ApiRequestError
        ? error.message
        : "Verification failed. Please check your token and try again.";
      setStatus({ kind: "error", message });
    } finally {
      setSubmitting(false);
    }
  };

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const nextToken = params.get("token") || "";
      setToken(nextToken);
    }
  }, []);

  useEffect(() => {
    if (token) {
      submitToken(token);
    }
  }, [token]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await submitToken(manualToken);
  };

  return (
    <main className="min-h-screen bg-[#050505] light:bg-[#F9F8F3] text-white light:text-[#1A1A1A] selection:bg-white light:selection:bg-[#1A1A1A] selection:text-black light:selection:text-white flex flex-col justify-between relative overflow-hidden">
      <div className="h-24 md:h-32 w-full shrink-0" />

      <div className="max-w-6xl w-full mx-auto px-6 md:px-12 z-10 flex-grow flex flex-col justify-center">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 lg:gap-4">
          <div className="lg:col-span-4 space-y-8">
            <div className="space-y-4">
              <span className="text-[10px] font-black tracking-[0.6em] text-white/30 light:text-black/30 uppercase block">Verification // Confirmation</span>
              <h1 className="font-serif text-7xl md:text-8xl italic tracking-tighter leading-[0.8] block">Verify</h1>
            </div>
            <div className="h-px w-12 bg-white/20 light:bg-black/20" />
            <p className="text-[9px] leading-relaxed uppercase tracking-[0.4em] text-white/40 light:text-black/40 max-w-[240px]">
              {token ? "Processing verification…" : "Enter your verification token to activate your account."}
            </p>
          </div>

          <div className="lg:col-span-8 space-y-20 lg:pl-20">
            {status ? (
              <div className={`rounded-2xl p-6 ${status.kind === "success" ? "bg-emerald-500/10 border border-emerald-400/20" : "bg-rose-500/10 border border-rose-400/20"}`}>
                <p className="text-[9px] uppercase tracking-[0.3em] font-bold text-white/80 light:text-black/80 mb-2">{status.kind === "success" ? "✓ Success" : "✕ Error"}</p>
                <p className="text-sm text-white/70 light:text-black/70">{status.message}</p>
              </div>
            ) : null}

            {!token && !status?.kind ? (
              <form onSubmit={handleSubmit} className="space-y-20">
                <div className="space-y-6">
                  <div className="group space-y-4">
                    <label className="text-[9px] uppercase tracking-[0.4em] text-white/20 light:text-black/20 font-bold group-focus-within:text-white light:group-focus-within:text-[#1A1A1A] transition-colors">01. Token</label>
                    <input
                      value={manualToken}
                      onChange={(e) => setManualToken(e.target.value)}
                      required
                      className="w-full bg-transparent border-b border-white/10 light:border-black/10 py-4 outline-none focus:border-white light:focus:border-[#1A1A1A] transition-all duration-700 font-serif text-2xl md:text-3xl italic placeholder:text-white/[0.03] light:placeholder:text-black/[0.03]"
                      placeholder="Paste verification token"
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
                      {submitting ? "Verifying…" : "Verify"}
                    </span>
                    <div className="absolute inset-0 bg-white light:bg-[#1A1A1A] translate-y-full group-hover:translate-y-0 transition-transform duration-[600ms] ease-[0.16, 1, 0.3, 1]" />
                  </button>
                  <div className="hidden md:flex items-center gap-4 opacity-20 group-hover:opacity-100 transition-opacity duration-700">
                    <span className="text-[8px] uppercase tracking-[0.4em]">Confirm</span>
                    <ArrowRight size={18} strokeWidth={1} className="group-hover:translate-x-3 transition-transform duration-700" />
                  </div>
                </div>
              </form>
            ) : null}

            {(token || submitting) && !status?.kind ? (
              <div className="flex items-center gap-4 py-12">
                <div className="w-3 h-3 rounded-full bg-white light:bg-[#1A1A1A] animate-pulse" />
                <p className="text-[11px] uppercase tracking-[0.3em] text-white/60 light:text-black/60">Processing your verification…</p>
              </div>
            ) : null}

            {status?.kind ? (
              <p className="text-[11px] text-white/40 light:text-black/40">
                <Link href="/login" className="text-white light:text-[#1A1A1A] underline hover:opacity-70">
                  Ready to sign in?
                </Link>
              </p>
            ) : null}
          </div>
        </div>
      </div>

      <footer className="w-full py-10 px-6 md:px-12 flex justify-between items-end">
        <div className="space-y-2">
          <div className="flex gap-4 items-center">
            <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
            <p className="text-[8px] uppercase tracking-[0.8em] font-bold">Verification Live</p>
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

export default VerifyPage;
