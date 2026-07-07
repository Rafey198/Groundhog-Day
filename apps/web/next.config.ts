import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@groundhog/core", "@groundhog/agents", "@groundhog/ui"],
  allowedDevOrigins: ["127.0.0.1"]
};

export default nextConfig;
