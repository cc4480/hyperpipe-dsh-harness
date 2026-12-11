import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Self-contained server (.next/standalone/server.js) that the Electron shell runs.
  output: "standalone",
  allowedDevOrigins: ["127.0.0.1", "localhost"],
  serverExternalPackages: ["@modelcontextprotocol/sdk"],
  turbopack: {
    root: process.cwd(),
  },
  experimental: {
    // src/proxy.ts (the cross-origin write guard) makes Next buffer every
    // non-GET body before the route runs, silently cut off at this size
    // (default 10MB). Chat turns and thread saves carry base64 attachments
    // (composer: up to 8 x 20 MiB per message, plus history). 200mb covers
    // that many times over while capping per-request memory well below the
    // old 1gb (AUDIT H1); without a proxy there was no cap at all.
    proxyClientMaxBodySize: "200mb",
  },
  // The document shells must never be cached across builds: a shell carries
  // its build's chunk map, and a shell pinned from a previous build leaves an
  // open tab pointing at chunks the new server no longer has — the chat view
  // then fails to load while the APIs keep working (seen 2026-12-09, twice).
  // Hashed assets under /_next/static keep Next's immutable caching; only the
  // two document routes are forced to revalidate on every load.
  //
  // AUDIT H1 security headers on every response. The CSP is deliberately
  // permissive on script/style (the app loads inline OpenUI/harness scripts,
  // blobs and websockets; a strict nonce CSP needs proxy.ts surgery) but
  // locks down framing and object embedding, which is what stops
  // clickjacking and plugin content. frame-ancestors 'self' +
  // X-Frame-Options SAMEORIGIN: no Studio page embeds the harness UI
  // cross-origin (the harness proxy :3457 is opened in a new tab), and the
  // document previews are same-origin iframes carrying their own sandbox
  // CSP. frame-src keeps https:/http: for the Browser tab's user URLs.
  async headers() {
    return [
      {
        source: "/",
        headers: [{ key: "Cache-Control", value: "no-store" }],
      },
      {
        source: "/guide",
        headers: [{ key: "Cache-Control", value: "no-store" }],
      },
      {
        source: "/:path*",
        headers: [
          {
            key: "Content-Security-Policy",
            value:
              "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' blob:; " +
              "style-src 'self' 'unsafe-inline'; img-src 'self' blob: data: https: http:; " +
              "font-src 'self' data:; media-src 'self' blob: data: https: http:; " +
              "connect-src 'self' ws: wss: https: http: blob: data:; " +
              "frame-src 'self' https: http:; frame-ancestors 'self'; object-src 'none'; " +
              "base-uri 'self'; form-action 'self'",
          },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "X-Content-Type-Options", value: "nosniff" },
        ],
      },
    ];
  },
};

export default nextConfig;
