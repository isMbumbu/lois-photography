import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import StoreProvider from "@/lib/StoreProvider"; 
import Navbar from "@/components/Navbar"; // Import your Navbar
import CartSidebar from "@/components/CartSidebar"; // Import your Sidebar
import { themeInitScript } from "@/lib/themeScript";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Isoi Luseka | Photography",
  description: "Capturing the quiet power of the wild.",
  icons: {
    icon: "/icon.png",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <link rel="preconnect" href="https://api.isoi-photography.co.ke" crossOrigin="anonymous" />
      </head>
      <body className={inter.className}>
        <StoreProvider>
          {/* These must be INSIDE StoreProvider so they can 
            access the 'cart' and 'gallery' state.
          */}
          <Navbar /> 
          <CartSidebar /> 
          
          {/* This is where your page content (Home, Gallery, etc.) renders */}
          <main>
            {children}
          </main>
        </StoreProvider>
      </body>
    </html>
  );
}