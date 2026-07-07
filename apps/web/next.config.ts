import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@groundhog/core", "@groundhog/agents", "@groundhog/ui"],
  experimental: {
    reactCompiler: true
  }
};

export default nextConfig;
