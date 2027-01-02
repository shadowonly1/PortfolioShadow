/** @type {import('next').NextConfig} */
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
];

const CANONICAL_ORIGIN = "https://www.elimaneba.dev";

const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    // Images préparées au build par scripts/images.mjs : aucun quota Vercel, aucune attente au premier affichage.
    loader: "custom",
    loaderFile: "./lib/image-loader.ts",
    deviceSizes: [640, 828, 1200, 1920],
    imageSizes: [128, 256, 384],
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      { source: "/v/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }] },
    ];
  },
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "elimaneba.dev" }],
        destination: `${CANONICAL_ORIGIN}/:path*`,
        permanent: true,
      },
      { source: "/projects/scan-tickets", destination: "/projects/aprosi-tickets", permanent: true },
      { source: "/en/projects/scan-tickets", destination: "/en/projects/aprosi-tickets", permanent: true },
      { source: "/fr/projects/scan-tickets", destination: "/projects/aprosi-tickets", permanent: true },
      { source: "/opengraph-image", destination: "/og.jpg", permanent: true },
      { source: "/opengraph-image/:path*", destination: "/og.jpg", permanent: true },
      //    Ancienne photo « À propos », retirée le 29 décembre 2026 (citée jusque-là dans les données structurées).
      { source: "/images/portrait-about.jpg", destination: "/images/portrait-bureau.jpg", permanent: true },
    ];
  },
};

module.exports = nextConfig;
