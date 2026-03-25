import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // This defines the allowed quality values for the loader
    qualities: [70, 75, 80, 100], 
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'isoi-photography.co.ke',
        pathname: '/uploads/**',
      },
    ],
  },
};

export default nextConfig;