import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

import { buildSecurityHeaders } from "./src/lib/security/headers";

const cdnOrigin = process.env.CDN_ORIGIN ?? "";
const uploadOrigin = process.env.UPLOAD_ORIGIN ?? "";
const isDev = process.env.NODE_ENV !== "production";

const cdnUrl = cdnOrigin ? new URL(cdnOrigin) : null;

const svgrOptions = {
  svgoConfig: {
    plugins: [
      { name: "preset-default", params: { overrides: { removeViewBox: false } } },
      "removeDimensions",
      "removeXMLNS",
    ],
  },
  icon: false,
  replaceAttrValues: { "#000": "currentColor", "#000000": "currentColor" },
};

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  trailingSlash: false,
  compress: true,
  experimental: { serverActions: { bodySizeLimit: "100kb" } },
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: cdnUrl
      ? [
          {
            protocol: cdnUrl.protocol.replace(":", "") as "http" | "https",
            hostname: cdnUrl.hostname,
            ...(cdnUrl.port ? { port: cdnUrl.port } : {}),
          },
        ]
      : [],
  },
  turbopack: {
    rules: {
      "*.svg": { loaders: [{ loader: "@svgr/webpack", options: svgrOptions }], as: "*.js" },
    },
  },
  webpack(config) {
    config.module.rules.push({
      test: /\.svg$/i,
      issuer: /\.[jt]sx?$/,
      use: [{ loader: "@svgr/webpack", options: svgrOptions }],
    });
    return config;
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: buildSecurityHeaders({ cdnOrigin, uploadOrigin, dev: isDev }),
      },
      { source: "/admin/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
    ];
  },
};

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

// next.config.ts must export default (Next.js requirement).
export default withNextIntl(nextConfig);
