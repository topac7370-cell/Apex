import type { NextConfig } from "next";

/**
 * اجازه embed برای دامنه‌های پیش‌نمایش و دامنه‌های معرفی‌شده در env.
 * بجای `X-Frame-Options: DENY` از CSP frame-ancestors استفاده می‌کنیم چون
 * DENY در محیط پیش‌نمایش (iframe) باعث می‌شود کاربر بعد از لاگین صفحه سفید ببیند.
 */
const frameAncestors = [
  "'self'",
  "https://*.e2b.app",
  "https://*.arena.ai",
  ...(process.env.EXTRA_FRAME_ANCESTORS || "")
    .split(",")
    .map((host) => host.trim())
    .filter(Boolean)
].join(" ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: `frame-ancestors ${frameAncestors}` },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" }
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  experimental: {
    optimizePackageImports: ["lucide-react", "framer-motion"]
  },
  // better-sqlite3 یک ماژول نیتیو است و نباید توسط webpack بسته‌بندی شود
  serverExternalPackages: ["better-sqlite3", "@prisma/adapter-better-sqlite3"],
  async headers() {
    return [{ source: "/(.*)", headers: securityHeaders }];
  }
};

export default nextConfig;
