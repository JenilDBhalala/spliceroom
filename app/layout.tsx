import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { GoogleAnalytics } from "@next/third-parties/google";
import ConsentBanner from "@/components/ConsentBanner";
import { CONSENT_DEFAULTS_SCRIPT } from "@/lib/consent";
import { GA_ID, SITE_DESCRIPTION, SITE_KEYWORDS, SITE_NAME, SITE_TITLE, SITE_URL } from "@/lib/site";
import { THEME_SCRIPT } from "@/lib/themeScript";
import { LEGACY_LINK_SCRIPT } from "@/lib/legacyLinks";
import { SEASON_SCRIPT } from "@/lib/season";
import { fontVariables } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: SITE_URL,
  title: { default: SITE_TITLE, template: `%s · ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: SITE_KEYWORDS,
  category: "design",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: "/",
    locale: "en_US",
  },
  twitter: { card: "summary_large_image", title: SITE_TITLE, description: SITE_DESCRIPTION },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large" } },
  appleWebApp: { title: SITE_NAME, capable: true, statusBarStyle: "black-translucent" },
  formatDetection: { telephone: false },
  // Search Console ownership check; set NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION to the code it gives you.
  ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION && { verification: { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION } }),
};

export const viewport: Viewport = {
  // Light by default; lib/theme.ts switches it with the theme.
  themeColor: "#faf8f4",
  // Lets the layout pad around notches with env(safe-area-inset-*).
  viewportFit: "cover",
};

// Production only, so local development doesn't count as visits.
const analytics = Boolean(GA_ID) && process.env.NODE_ENV === "production";

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // suppressHydrationWarning: the theme script sets data-theme on <html> before React loads.
    <html lang="en" className={`${fontVariables} h-full`} suppressHydrationWarning>
      <body className="h-full">
        {/* The saved theme, applied before first paint so the page never flashes the other one. */}
        <Script id="theme" strategy="beforeInteractive">
          {THEME_SCRIPT}
        </Script>
        {/* December's Christmas logo and tab icon, by the visitor's date (see lib/season.ts). */}
        <Script id="season" strategy="beforeInteractive">
          {SEASON_SCRIPT}
        </Script>
        {/* Old /?t= links on to the editor (see lib/legacyLinks.ts). */}
        <Script id="legacy-links" strategy="beforeInteractive">
          {LEGACY_LINK_SCRIPT}
        </Script>
        {children}
        {GA_ID && <ConsentBanner />}
        {/* Consent defaults must be set before Google Analytics loads. */}
        {analytics && (
          <Script id="consent-defaults" strategy="beforeInteractive">
            {CONSENT_DEFAULTS_SCRIPT}
          </Script>
        )}
      </body>
      {analytics && <GoogleAnalytics gaId={GA_ID} />}
    </html>
  );
}
