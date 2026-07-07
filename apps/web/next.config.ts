import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@groundhog/core", "@groundhog/agents", "@groundhog/ui"],
  allowedDevOrigins: ["127.0.0.1"],
  typedRoutes: false
};

export default nextConfig;
