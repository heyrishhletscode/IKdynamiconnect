import type { NextConfig } from "next";
import path from "node:path";

const staticPreview = process.env.NEXT_PUBLIC_STATIC_PREVIEW === "true";

const config: NextConfig = {
  poweredByHeader: false,
  output: staticPreview ? "export" : undefined,
  basePath: process.env.NEXT_PUBLIC_BASE_PATH ?? "",
  trailingSlash: staticPreview,
  images: { unoptimized: staticPreview },
  outputFileTracingRoot: process.env.NEXT_TRACE_ROOT ?? path.resolve(__dirname, ".."),
  experimental: { cpus: 2 },
  headers: staticPreview ? undefined : async () => {
    return [{
      source: "/(.*)",
      headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "X-Frame-Options", value: "DENY" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        { key: "Content-Security-Policy", value: "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self' blob: ws://127.0.0.1:*; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'" }
      ]
    }];
  }
};
export default config;
