import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Allows Next.js to optimize images from these specific sources
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'isoi-photography.co.ke',
        pathname: '/uploads/**',
      },
      {
        protocol: 'http',
        hostname: 'isoi-photography.co.ke',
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
  },
};

export default nextConfig;