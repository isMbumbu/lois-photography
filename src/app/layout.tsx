import type { Metadata } from "next";
import { Inter, Cormorant_Garamond } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const cormorant = Cormorant_Garamond({ 
  subsets: ["latin"], 
  weight: ['300', '400', '600'],
  variable: "--font-cormorant" 
});

export const metadata: Metadata = {
  title: "Lois Photography | Fine Art Wildlife & Landscapes",
  description: "Capturing the quiet power of the wild through an editorial lens.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className={`${inter.variable} ${cormorant.variable} font-sans bg-brand-cream text-brand-charcoal antialiased`}>
        <main>{children}</main>
      </body>
    </html>
  );
}
