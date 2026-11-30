import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import StoreProvider from "@/lib/StoreProvider"; 
import Navbar from "@/components/Navbar"; // Import your Navbar
import ImageGuard from "@/components/ImageGuard";
import PromoBanner from "@/components/PromoBanner";
import { themeInitScript } from "@/lib/themeScript";
import { SITE_NAME, SITE_URL } from "@/lib/photos";

const inter = Inter({ subsets: ["latin"] });

const DESCRIPTION =
  "Fine-art wildlife and nature photography by Isoi Luseka, Nairobi, Kenya. Order prints on canvas or framed, delivered or ready for pickup.";
// The home page's hero photo, as the preview when a link to the site is shared
const SHARE_IMAGE = "https://api.isoi-photography.co.ke/uploads/variants/thejourney-2-1778354211-medium.webp";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Isoi Luseka Photography | Fine-art prints from Kenya",
    template: `%s | ${SITE_NAME}`,
  },
  description: DESCRIPTION,
  applicationName: SITE_NAME,
  icons: { icon: "/icon.png" },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    locale: "en_KE",
    title: "Isoi Luseka Photography",
    description: DESCRIPTION,
    url: "/",
    images: [{ url: SHARE_IMAGE, alt: "Isoi Luseka Photography" }],
  },
  twitter: { card: "summary_large_image", images: [SHARE_IMAGE] },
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
          <ImageGuard />
          <Navbar />
          <main>
            {children}
          </main>
          <PromoBanner />
        </StoreProvider>
      </body>
    </html>
  );
}