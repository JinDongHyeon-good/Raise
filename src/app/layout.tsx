import type { Metadata, Viewport } from "next";
import "./globals.css";
import { SmoothView } from "@/components/smooth-view";
import { SiteFooter } from "@/components/site-footer";
import { Toaster } from "@/components/toaster";
import { SiteHeader } from "@/components/site-header";
import { pen, penAll, round, roundAll } from "@/lib/fonts";
import { GOOGLE_SITE_VERIFICATION, NAVER_SITE_VERIFICATION, SITE_DESCRIPTION, SITE_NAME, getSiteUrl } from "@/lib/site";

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#ffffff" };

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  applicationName: SITE_NAME,
  title: { default: `${SITE_NAME} | 레터링 헬륨풍선 주문제작`, template: `%s | ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } },
  verification: { google: GOOGLE_SITE_VERIFICATION, other: { "naver-site-verification": NAVER_SITE_VERIFICATION } },
  icons: {
    icon: [{ url: "/favicon.ico?v=2", sizes: "16x16 32x32 48x48" }, { url: "/icon-192.png", sizes: "192x192", type: "image/png" }],
    apple: "/apple-touch-icon.png",
  },
  formatDetection: { telephone: false },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko" data-scroll-behavior="smooth" className={`${round.variable} ${roundAll.variable} ${pen.variable} ${penAll.variable}`}>
      <body>
        <SiteHeader />
        <main>{children}</main>
        <SiteFooter />
        <Toaster />
        <SmoothView />
      </body>
    </html>
  );
}
