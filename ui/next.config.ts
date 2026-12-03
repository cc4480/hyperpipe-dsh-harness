import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Self-contained server (.next/standalone/server.js) that the Electron shell runs.
  output: "standalone",
  allowedDevOrigins: ["127.0.0.1", "localhost"],
  serverExternalPackages: ["@modelcontextprotocol/sdk"],
  turbopack: {
    root: process.cwd(),
  },
};

export default nextConfig;
