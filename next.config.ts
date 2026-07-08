import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: false,
  /* config options here */
  reactCompiler: true,
  images: {
    loader: undefined,
    unoptimized: true,
  },
};

export default nextConfig;
