import { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Links in emails sent before the tracker moved (e.g. /orders/54) keep working
  async redirects() {
    return [
      { source: "/orders/:id/tracking", destination: "/checkout/tracker?order_id=:id", permanent: false },
      { source: "/orders/:id(\\d+)", destination: "/checkout/tracker?order_id=:id", permanent: false },
      // The gallery used to live at /pages/gallery (the query string carries over)
      { source: "/pages/gallery", destination: "/gallery", permanent: true },
      { source: "/admin/:path*", destination: "https://api.isoi-photography.co.ke/", permanent: false },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'isoi-photography.co.ke',
        pathname: '/uploads/**',
      },
      {
        protocol: 'https',
        hostname: 'api.isoi-photography.co.ke', // Added this
        pathname: '/uploads/**',
      },
      {
        // This covers all Vercel deployment previews
        protocol: 'https',
        hostname: '*.vercel.app',
        pathname: '/**',
      },
    ],
    qualities: [75, 85, 100],
    formats: ['image/avif', 'image/webp'],
    // Upload filenames are timestamped (immutable), and the origin sends no
    // Cache-Control, so keep optimized variants cached for 31 days instead of
    // re-processing the multi-MB originals every 60s.
    minimumCacheTTL: 2678400,
  },
};

export default nextConfig;