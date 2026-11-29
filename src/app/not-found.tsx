import Link from "next/link";
import { ArrowRight } from "lucide-react";

export const metadata = { title: "Page not found" };

const NotFound = () => (
  <div className="flex min-h-[100svh] items-center justify-center bg-[#070708] px-6 pb-16 pt-32 text-white light:bg-[#F9F8F3] light:text-[#1A1A1A]">
    <div className="max-w-md text-center">
      <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#c9a96e] light:text-[#8a6a35]">Error 404</p>
      <h1 className="mt-4 font-serif text-4xl tracking-tight sm:text-5xl">This frame is empty</h1>
      <p className="mt-4 leading-relaxed text-white/60 light:text-black/60">
        The page you were looking for has moved or no longer exists. The photographs are still all here.
      </p>
      <div className="mt-9 flex flex-wrap justify-center gap-3">
        <Link
          href="/gallery"
          className="inline-flex h-12 items-center gap-2 rounded-lg bg-[#c9a96e] px-6 text-sm font-semibold text-[#070708] transition hover:brightness-110 light:bg-[#1A1A1A] light:text-white"
        >
          Browse the gallery <ArrowRight size={16} aria-hidden="true" />
        </Link>
        <Link
          href="/"
          className="inline-flex h-12 items-center rounded-lg border border-white/15 px-6 text-sm font-medium transition hover:border-white/40 light:border-black/15 light:hover:border-black/40"
        >
          Home
        </Link>
      </div>
    </div>
  </div>
);

export default NotFound;
