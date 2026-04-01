import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'isoi-photography.co.ke',
        pathname: '/uploads/**',
      },
    ],
    // top-level qualities
    qualities: [75, 85, 100],
  },
};

export default nextConfig;