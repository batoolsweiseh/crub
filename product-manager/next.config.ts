import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  reactStrictMode: true,
  // ensure turbopack picks the correct root when running from a larger workspace
  turbopack: {
    root: './',
  },
};

export default nextConfig;
