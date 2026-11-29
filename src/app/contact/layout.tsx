import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Inquiries",
  description: "Ask about a print, a commission, licensing an image or an existing order. Isoi replies personally, usually within 48 hours.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
