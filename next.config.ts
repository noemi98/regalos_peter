import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  basePath: "/regalos_peter",
  experimental: {
    optimizePackageImports: ["@mantine/core", "@mantine/hooks"],
  },
};

export default nextConfig;
