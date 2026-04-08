import { NextConfig } from "next";

const nextConfig: NextConfig = {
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
  },
};

export default nextConfig;