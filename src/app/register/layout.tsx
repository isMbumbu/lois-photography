import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Create an account",
  description: "Create an account to track your print orders and check out faster.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
