import type { Metadata, Viewport } from "next";
import type { CSSProperties } from "react";
import { getTheme } from "@/lib/settings";
import { Providers } from "@/components/providers";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { EmbedAuthNotice } from "@/components/embed-notice";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const theme = await getTheme();
  return {
    title: { default: `${theme.siteName} | فروشگاه رسمی سرور ماینکرفت`, template: `%s | ${theme.siteName}` },
    description: theme.heroSubtitle,
    keywords: ["ماینکرفت", "سرور ماینکرفت", "خرید رنک", "Apex", "فروشگاه ماینکرفت"],
    metadataBase: new URL(process.env.NEXTAUTH_URL && !/localhost/.test(process.env.NEXTAUTH_URL) ? process.env.NEXTAUTH_URL : process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000")
  };
}

export const viewport: Viewport = {
  themeColor: "#0b1020",
  width: "device-width",
  initialScale: 1
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const theme = await getTheme();
  const style = {
    "--primary": theme.primary,
    "--accent": theme.accent,
    "--background": theme.background,
    "--card": theme.card,
    "--foreground": theme.foreground,
    "--muted-foreground": theme.mutedForeground,
    "--border": theme.border,
    "--radius": `${theme.radius}px`
  } as CSSProperties;

  return (
    <html lang="fa" dir="rtl" style={{ fontSize: `${theme.fontScale}%` }} suppressHydrationWarning>
      <body style={style} className={theme.animations ? "" : "no-animations"}>
        <Providers>
          <SiteHeader siteName={theme.siteName} serverIp={theme.serverIp} />
          <main className="min-h-[calc(100vh-72px)]">
            <div className="container-app pt-4 empty:hidden"><EmbedAuthNotice className="print:hidden" /></div>
            {children}
          </main>
          <SiteFooter siteName={theme.siteName} serverIp={theme.serverIp} />
        </Providers>
      </body>
    </html>
  );
}
