import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "**.vinted.com" },
      { protocol: "https", hostname: "images.vinted.com" },
    ],
  },
};

export default nextConfig;
