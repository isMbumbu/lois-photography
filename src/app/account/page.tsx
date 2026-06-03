"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { fetchCurrentCustomer, fetchCustomerOrders, clearAuthToken } from "@/services/customers";
import { ApiRequestError } from "@/services/api";
import { LogOut } from "lucide-react";

const AccountPage = () => {
  const router = useRouter();
  const [customer, setCustomer] = useState<Record<string, unknown> | null>(null);
  const [orders, setOrders] = useState<Array<Record<string, unknown>>>([]);
  const [status, setStatus] = useState<{ kind: "success" | "error" | "info"; message: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [loggedOut, setLoggedOut] = useState(false);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setStatus(null);
      try {
        const customerResult = await fetchCurrentCustomer();
        setCustomer(customerResult.customer || null);
        const orderResult = await fetchCustomerOrders();
        setOrders(Array.isArray(orderResult.orders) ? orderResult.orders : []);
      } catch (error) {
        const message = error instanceof ApiRequestError
          ? error.message
          : "Unable to load account information.";

        if (error instanceof ApiRequestError && error.status === 401) {
          clearAuthToken();
          router.push("/login");
          return;
        }

        setStatus({ kind: "error", message });
      } finally {
        setLoading(false);
      }
    };

    const token = typeof window !== "undefined" ? window.localStorage.getItem("authToken") : null;
    if (!token) {
      router.push("/login");
      return;
    }

    load();
  }, [router]);

  const handleLogout = () => {
    clearAuthToken();
    setCustomer(null);
    setOrders([]);
    setLoggedOut(true);
  };

  return (
    <main className="min-h-screen bg-[#050505] text-white selection:bg-white selection:text-black flex flex-col justify-between relative overflow-hidden">
      <div className="h-24 md:h-32 w-full shrink-0" />

      <div className="max-w-6xl w-full mx-auto px-6 md:px-12 z-10 flex-grow flex flex-col justify-center">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 lg:gap-4">
          <div className="lg:col-span-4 space-y-8">
            <div className="space-y-4">
              <span className="text-[10px] font-black tracking-[0.6em] text-white/30 uppercase block">Account // Profile</span>
              <h1 className="font-serif text-7xl md:text-8xl italic tracking-tighter leading-[0.8] block">My Account</h1>
            </div>
            <div className="h-px w-12 bg-white/20" />
            <p className="text-[9px] leading-relaxed uppercase tracking-[0.4em] text-white/40 max-w-[240px]">Manage your customer profile and view your order collection history.</p>
          </div>

          <div className="lg:col-span-8 space-y-12 lg:pl-20">
            {status ? (
              <div className={`rounded-2xl p-6 ${status.kind === "success" ? "bg-emerald-500/10 border border-emerald-400/20" : "bg-rose-500/10 border border-rose-400/20"}`}>
                <p className="text-[9px] uppercase tracking-[0.3em] font-bold text-white/80 mb-2">{status.kind === "success" ? "✓ Success" : "✕ Error"}</p>
                <p className="text-sm text-white/70">{status.message}</p>
              </div>
            ) : null}

            {loggedOut ? (
              <div className="rounded-2xl p-6 bg-white/5 border border-white/10">
                <p className="text-sm text-white/70 mb-4">You have been logged out successfully.</p>
                <Link href="/login" className="inline-block text-[10px] uppercase tracking-[0.4em] border border-white/10 rounded-full px-8 py-3 hover:border-white/40 transition-all">
                  Sign in again
                </Link>
              </div>
            ) : null}

            {loading ? (
              <div className="flex items-center gap-4 py-12">
                <div className="w-3 h-3 rounded-full bg-white animate-pulse" />
                <p className="text-[11px] uppercase tracking-[0.3em] text-white/60">Loading account…</p>
              </div>
            ) : customer ? (
              <div className="space-y-16">
                {/* Profile Section */}
                <div className="space-y-6">
                  <div>
                    <h2 className="text-[9px] uppercase tracking-[0.4em] text-white/20 font-bold mb-2">Profile Information</h2>
                    <div className="h-px w-8 bg-white/20 mb-8" />
                  </div>
                  <div className="space-y-6">
                    <div className="group">
                      <label className="text-[9px] uppercase tracking-[0.4em] text-white/20 font-bold">Name</label>
                      <p className="font-serif text-2xl md:text-3xl italic py-4 border-b border-white/10">{String(customer.name ?? "—")}</p>
                    </div>
                    <div className="group">
                      <label className="text-[9px] uppercase tracking-[0.4em] text-white/20 font-bold">Email</label>
                      <p className="font-serif text-2xl md:text-3xl italic py-4 border-b border-white/10">{String(customer.email ?? "—")}</p>
                    </div>
                    <div className="group">
                      <label className="text-[9px] uppercase tracking-[0.4em] text-white/20 font-bold">Phone</label>
                      <p className="font-serif text-2xl md:text-3xl italic py-4 border-b border-white/10">{String(customer.phone ?? "—") || "Not provided"}</p>
                    </div>
                    <div className="group">
                      <label className="text-[9px] uppercase tracking-[0.4em] text-white/20 font-bold">Status</label>
                      <p className="font-serif text-2xl md:text-3xl italic py-4 border-b border-white/10">
                        <span className="inline-flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-emerald-400" />
                          {String(customer.status ?? "Active")}
                        </span>
                      </p>
                    </div>
                  </div>
                </div>

                {/* Orders Section */}
                <div className="space-y-6">
                  <div>
                    <h2 className="text-[9px] uppercase tracking-[0.4em] text-white/20 font-bold mb-2">Recent Orders</h2>
                    <div className="h-px w-8 bg-white/20 mb-8" />
                  </div>
                  {orders.length ? (
                    <div className="space-y-4">
                      {orders.map((order, index) => (
                        <div key={String(order.id ?? index)} className="rounded-lg border border-white/10 bg-white/[0.02] p-6 hover:bg-white/[0.05] transition-all">
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-8">
                            <div>
                              <p className="text-[9px] uppercase tracking-[0.4em] text-white/40 font-bold mb-2">Order ID</p>
                              <p className="text-lg font-serif italic">{String(order.id ?? index)}</p>
                            </div>
                            <div>
                              <p className="text-[9px] uppercase tracking-[0.4em] text-white/40 font-bold mb-2">Photo</p>
                              <p className="text-lg font-serif italic">{String(order.photo_title ?? order.photo_id ?? "—")}</p>
                            </div>
                            <div>
                              <p className="text-[9px] uppercase tracking-[0.4em] text-white/40 font-bold mb-2">Amount</p>
                              <p className="text-lg font-serif italic">
                                {String(order.currency ?? "KES")} {String(order.amount ?? "—")}
                              </p>
                            </div>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-8 mt-5">
                            <div>
                              <p className="text-[9px] uppercase tracking-[0.4em] text-white/40 font-bold mb-2">Original price</p>
                              <p className="text-sm text-white/60">{order.photo_price ? `${String(order.currency ?? "KES")} ${String(order.photo_price)}` : "—"}</p>
                            </div>
                            <div>
                              <p className="text-[9px] uppercase tracking-[0.4em] text-white/40 font-bold mb-2">Status</p>
                              <p className="text-sm text-white/60">{String(order.status ?? "Pending")}</p>
                            </div>
                          </div>
                          <p className="text-[11px] text-white/40 tracking-[0.2em] mt-4 pt-4 border-t border-white/10">
                            Created {String(order.created_at ?? "—")}
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-white/60">No orders found yet. Create your first order and return here to track progress.</p>
                  )}
                </div>

                {/* Session Actions */}
                <div className="space-y-6 pt-8 border-t border-white/10">
                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-3 px-8 py-4 border border-white/10 rounded-full hover:border-white/40 hover:bg-white/5 transition-all group"
                  >
                    <LogOut size={16} className="group-hover:translate-x-1 transition-transform" />
                    <span className="text-[10px] uppercase tracking-[0.4em] font-black">Logout</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                <p className="text-sm text-white/60">Not signed in. Access your customer account to view details and order history.</p>
                <div className="flex gap-4">
                  <Link href="/login" className="inline-block text-[10px] uppercase tracking-[0.4em] border border-white/10 rounded-full px-8 py-3 hover:border-white/40 transition-all">
                    Sign in
                  </Link>
                  <Link href="/register" className="inline-block text-[10px] uppercase tracking-[0.4em] border border-white/10 rounded-full px-8 py-3 hover:border-white/40 transition-all">
                    Create account
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <footer className="w-full py-10 px-6 md:px-12 flex justify-between items-end">
        <div className="space-y-2">
          <div className="flex gap-4 items-center">
            <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
            <p className="text-[8px] uppercase tracking-[0.8em] font-bold">Account System Live</p>
          </div>
          <p className="text-[7px] uppercase tracking-[0.5em] text-white/20">ISOI LUSEKA © 2026</p>
        </div>
        <div className="text-right">
          <p className="text-[8px] uppercase tracking-[0.8em] font-bold">Nairobi // KE</p>
          <p className="text-[7px] uppercase tracking-[0.5em] text-white/20">36.8219° E, 1.2921° S</p>
        </div>
      </footer>
    </main>
  );
};

export default AccountPage;
