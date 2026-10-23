"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { registerRequest } from "@/services/customers";
import { ApiRequestError } from "@/services/api";
import { ArrowRight } from "lucide-react";

const RegisterPage = () => {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [status, setStatus] = useState<{ kind: "success" | "error"; message: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined" && window.localStorage.getItem("authToken")) {
      router.push("/account");
    }
  }, [router]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus(null);

    if (password !== confirmPassword) {
      setStatus({ kind: "error", message: "Passwords do not match." });
      return;
    }

    setSubmitting(true);
    try {
      const payload = { name: name.trim(), email: email.trim(), password, ...(phone.trim() ? { phone: phone.trim() } : {}) };
      await registerRequest(payload);
      setStatus({ kind: "success", message: "Verification email sent. Check your inbox to activate your account." });
      setName("");
      setEmail("");
      setPhone("");
      setPassword("");
      setConfirmPassword("");
    } catch (error) {
      const message = error instanceof ApiRequestError ? error.message : "Registration failed. Please try again.";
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
              <span className="text-[10px] font-black tracking-[0.6em] text-white/30 light:text-black/30 uppercase block">Registration // Create</span>
              <h1 className="font-serif text-7xl md:text-8xl italic tracking-tighter leading-[0.8] block">Register</h1>
            </div>
            <div className="h-px w-12 bg-white/20 light:bg-black/20" />
            <p className="text-[9px] leading-relaxed uppercase tracking-[0.4em] text-white/40 light:text-black/40 max-w-[240px]">Create account to track orders and manage your collection.</p>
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
                <label className="text-[9px] uppercase tracking-[0.4em] text-white/20 light:text-black/20 font-bold group-focus-within:text-white light:group-focus-within:text-[#1A1A1A] transition-colors">01. Name</label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="w-full bg-transparent border-b border-white/10 light:border-black/10 py-4 outline-none focus:border-white light:focus:border-[#1A1A1A] transition-all duration-700 font-serif text-2xl md:text-3xl italic placeholder:text-white/[0.03] light:placeholder:text-black/[0.03]"
                  placeholder="Full name"
                />
              </div>

              <div className="group space-y-4">
                <label className="text-[9px] uppercase tracking-[0.4em] text-white/20 light:text-black/20 font-bold group-focus-within:text-white light:group-focus-within:text-[#1A1A1A] transition-colors">02. Email</label>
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
                <label className="text-[9px] uppercase tracking-[0.4em] text-white/20 light:text-black/20 font-bold group-focus-within:text-white light:group-focus-within:text-[#1A1A1A] transition-colors">03. Phone (Optional)</label>
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-transparent border-b border-white/10 light:border-black/10 py-4 outline-none focus:border-white light:focus:border-[#1A1A1A] transition-all duration-700 font-serif text-2xl md:text-3xl italic placeholder:text-white/[0.03] light:placeholder:text-black/[0.03]"
                  placeholder="254712345678"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="group space-y-4">
                  <label className="text-[9px] uppercase tracking-[0.4em] text-white/20 light:text-black/20 font-bold group-focus-within:text-white light:group-focus-within:text-[#1A1A1A] transition-colors">04. Password</label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="w-full bg-transparent border-b border-white/10 light:border-black/10 py-4 outline-none focus:border-white light:focus:border-[#1A1A1A] transition-all duration-700 font-serif text-2xl md:text-3xl italic placeholder:text-white/[0.03] light:placeholder:text-black/[0.03]"
                    placeholder="Password"
                  />
                </div>

                <div className="group space-y-4">
                  <label className="text-[9px] uppercase tracking-[0.4em] text-white/20 light:text-black/20 font-bold group-focus-within:text-white light:group-focus-within:text-[#1A1A1A] transition-colors">05. Confirm</label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    className="w-full bg-transparent border-b border-white/10 light:border-black/10 py-4 outline-none focus:border-white light:focus:border-[#1A1A1A] transition-all duration-700 font-serif text-2xl md:text-3xl italic placeholder:text-white/[0.03] light:placeholder:text-black/[0.03]"
                    placeholder="Repeat password"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center gap-10 group">
              <button
                type="submit"
                disabled={submitting}
                className="relative px-14 py-6 border border-white/10 light:border-black/10 rounded-full overflow-hidden transition-all duration-1000 hover:border-white/40 light:hover:border-black/40 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <span className="relative z-10 text-[10px] uppercase tracking-[0.5em] font-black group-hover:text-black light:group-hover:text-white transition-colors duration-500">
                  {submitting ? "Sending…" : "Register"}
                </span>
                <div className="absolute inset-0 bg-white light:bg-[#1A1A1A] translate-y-full group-hover:translate-y-0 transition-transform duration-[600ms] ease-[0.16, 1, 0.3, 1]" />
              </button>
              <div className="hidden md:flex items-center gap-4 opacity-20 group-hover:opacity-100 transition-opacity duration-700">
                <span className="text-[8px] uppercase tracking-[0.4em]">Ready</span>
                <ArrowRight size={18} strokeWidth={1} className="group-hover:translate-x-3 transition-transform duration-700" />
              </div>
            </div>

            <p className="text-[11px] text-white/40 light:text-black/40">
              <Link href="/login" className="text-white light:text-[#1A1A1A] underline hover:opacity-70">
                Already have an account?
              </Link>
            </p>
          </form>
        </div>
      </div>

      <footer className="w-full py-10 px-6 md:px-12 flex justify-between items-end">
        <div className="space-y-2">
          <div className="flex gap-4 items-center">
            <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
            <p className="text-[8px] uppercase tracking-[0.8em] font-bold">Registration Live</p>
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

export default RegisterPage;
