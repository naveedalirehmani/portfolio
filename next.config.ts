import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // This app lives inside another repository for now. Pinning the root keeps it self-contained.
  turbopack: { root: __dirname },
};

export default nextConfig;
