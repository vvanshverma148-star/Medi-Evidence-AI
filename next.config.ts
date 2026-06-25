import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["pdf-parse", "mammoth"],
  outputFileTracingIncludes: {
    "/api/upload": ["./node_modules/pdf-parse/test/data/**/*"],
  },
};

export default nextConfig;
