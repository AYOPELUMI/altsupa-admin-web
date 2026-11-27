import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // eslint: {
  //   ignoreDuringBuilds: true,
  // },
  // Export static HTML for hosting on Surge

  // output: "export",

  trailingSlash: true,
  images: { unoptimized: true },
  compiler: {
    // Remove console logs in production but keep in development
    removeConsole: process.env.NODE_ENV === 'production',
  },
};

export default nextConfig;
