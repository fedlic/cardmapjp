import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import Link from "next/link";
import localFont from "next/font/local";
import { Archivo, Noto_Sans_JP } from "next/font/google";
import { Analytics } from "@vercel/analytics/react";
import AuthButton from "@/components/AuthButton";
import BottomTabBar from "@/components/BottomTabBar";
import BlogNavLink from "@/components/BlogNavLink";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import ServiceWorkerRegistrar from "@/components/ServiceWorkerRegistrar";
import GoogleAnalytics from "@/components/GoogleAnalytics";
import CloudflareAnalytics from "@/components/CloudflareAnalytics";
import AdSenseScript from "@/components/AdSenseScript";
import { CardListInterstitial, CardListTopBanner } from "@/components/CardListPromo";
import {
  CARDLIST_BATCH_URL,
  CARDLIST_LIVE_URL,
  CARDLIST_URL,
} from "@/lib/cardlist";
import { MARKET_URL } from "@/lib/market";
import "./globals.css";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
  display: "swap",
});

const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
  weight: "100 900",
  display: "swap",
});

// Unified FEDLIC design system (integration spec ch.4.3): Archivo for
// headings/logotype, Noto Sans JP for body — shared with fedlic.tokyo.
// globals.css points --font-sans at these variables.
const archivo = Archivo({
  subsets: ["latin"],
  variable: "--font-archivo",
  weight: ["500", "700", "800", "900"],
  display: "swap",
});

const notoSansJp = Noto_Sans_JP({
  subsets: ["latin"],
  variable: "--font-noto-sans-jp",
  weight: ["400", "500", "700", "900"],
  display: "swap",
});

const APP_URL = "https://cardmapjp.vercel.app";

// Structured data for search engines and AI agents (Agent Ready).
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${APP_URL}/#organization`,
      name: "CardMapJP",
      url: APP_URL,
      logo: `${APP_URL}/og-image.png`,
      sameAs: ["https://x.com/cardmapjp"],
    },
    {
      "@type": "WebSite",
      "@id": `${APP_URL}/#website`,
      url: APP_URL,
      name: "CardMapJP",
      publisher: { "@id": `${APP_URL}/#organization` },
      inLanguage: ["en", "ja"],
    },
    {
      "@type": "WebApplication",
      name: "CardMapJP",
      url: APP_URL,
      applicationCategory: "TravelApplication",
      operatingSystem: "Web, iOS",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      downloadUrl: "https://apps.apple.com/jp/app/card-map-jp/id6761031128",
      publisher: { "@id": `${APP_URL}/#organization` },
    },
  ],
};

export const viewport: Viewport = {
  themeColor: "#FFFFFF",
};

export const metadata: Metadata = {
  title: "CardMapJP — Pokemon Card Shop Finder in Japan",
  description:
    "Find the best Pokemon card shops in Akihabara and across Japan. Real-time inventory, English support info, and visitor tips for foreign collectors.",
  metadataBase: new URL(APP_URL),
  alternates: {
    canonical: "/",
  },
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "CardMapJP",
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "32x32" },
      { url: "/icon-192x192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512x512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: "/apple-touch-icon.png",
  },
  openGraph: {
    siteName: "CardMapJP",
    locale: "en_US",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "CardMapJP — Pokemon Card Shop Finder in Japan",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    images: ["/og-image.png"],
  },
  verification: {
    google: "DcP8asRDyzENMw-VEHqueaMAq_K4X6YyzgeIdGQF0QA",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${archivo.variable} ${notoSansJp.variable}`}>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased font-sans`}
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {/* CardList cross-promo banner: sits above everything, site-wide
            (2026-12-26). Sibling site by the same developer. Dismissible —
            the permanent header/footer CardList links below remain. */}
        <CardListTopBanner />
        {/* Light header (2026-12-23, HappyCow-style): white base with a
            hairline rule — navy is ink here, not a colour band. The only
            colour in the header is the coral logo accent and Login pill. */}
        <header className="bg-white text-[#0D2138] border-b border-[#0D2138]/10 px-4 pt-4 pb-3 flex items-center justify-between shrink-0 z-50">
          <Link href="/" className="flex flex-col leading-none" aria-label="CardMapJP home">
            <span className="text-[22px] font-black tracking-[-0.03em]">
              CardMap<span className="text-[#FF6B57]">JP</span>
              <span className="text-[#FF6B57]">.</span>
            </span>
            <span className="mt-1 text-[9px] font-bold tracking-[0.28em] text-[#0D2138]/45">
              CARD SHOP MAP — JAPAN · by FEDLIC TOKYO
            </span>
          </Link>
          <nav className="flex items-center gap-3 text-sm font-bold">
            <Link href="/" className="text-[#0D2138]/60 hover:text-[#0D2138] transition-colors">
              Home
            </Link>
            <Link href="/regions" className="text-[#0D2138]/60 hover:text-[#0D2138] transition-colors">
              Regions
            </Link>
            <Link href="/feed" className="text-[#0D2138]/60 hover:text-[#0D2138] transition-colors hidden md:inline">
              Feed
            </Link>
            <a
              href={CARDLIST_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#FF6B57] hover:text-[#0D2138] transition-colors hidden sm:inline"
            >
              Card Scanner
            </a>
            <a
              href={MARKET_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#0D2138]/60 hover:text-[#0D2138] transition-colors hidden sm:inline"
            >
              Market
            </a>
            <BlogNavLink className="text-[#0D2138]/60 hover:text-[#0D2138] transition-colors hidden md:inline">
              Blog
            </BlogNavLink>
            <LanguageSwitcher />
            {/* AuthButton is styled for a dark background; give it a coral pill. */}
            <div className="rounded-full bg-[#FF6B57] text-white empty:hidden [&>div]:py-0.5 [&>div]:pl-3 [&>div]:pr-0.5">
              <AuthButton />
            </div>
          </nav>
        </header>
        <main className="pb-28 md:pb-0">{children}</main>
        {/* BottomTabBar reads useSearchParams (Map tab active state), so it
            needs a Suspense boundary in the root layout. */}
        <Suspense fallback={null}>
          <BottomTabBar />
        </Suspense>
        {/* pb-28 on mobile keeps the footer clear of the fixed BottomTabBar */}
        <footer className="mt-8 bg-[#0D2138] px-4 pt-10 pb-28 md:pb-10 text-white">
          <div className="max-w-6xl mx-auto">
            <LanguageSwitcher tone="dark" className="mb-6" />
            <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
              <div className="max-w-sm">
                <Link href="/" className="inline-flex flex-col leading-none text-white" aria-label="CardMapJP home">
                  <span className="text-[22px] font-black tracking-[-0.03em]">
                    CardMap<span className="text-[#FF6B57]">JP</span>
                    <span className="text-[#FF6B57]">.</span>
                  </span>
                  <span className="mt-1 text-[9px] font-bold tracking-[0.28em] text-white/50">
                    CARD SHOP MAP — JAPAN · by FEDLIC TOKYO
                  </span>
                </Link>
                <p className="mt-3 text-[13px] font-medium leading-relaxed text-white/70">
                  Japan&apos;s card shop map — Pokemon &amp; TCG shops across Japan.
                </p>
              </div>
              <nav
                aria-label="Footer"
                className="grid grid-cols-2 gap-x-8 gap-y-2.5 text-[13px] font-bold sm:grid-cols-3"
              >
                <Link href="/regions" className="text-white/70 hover:text-white transition-colors">Regions</Link>
                <BlogNavLink className="text-white/70 hover:text-white transition-colors">Blog</BlogNavLink>
                <Link href="/contact" className="text-white/70 hover:text-white transition-colors">
                  For Shop Owners（掲載・修正依頼）
                </Link>
                <a href="mailto:info@fedlic.tokyo" className="text-white/70 hover:text-white transition-colors">Contact</a>
                <Link href="/privacy" className="text-white/70 hover:text-white transition-colors">Privacy Policy</Link>
                <Link href="/terms" className="text-white/70 hover:text-white transition-colors">Terms of Service</Link>
                <a href={MARKET_URL} target="_blank" rel="noopener noreferrer" className="text-[#FF6B57] hover:text-white transition-colors">FEDLIC Market — Buy &amp; Sell Cards</a>
                <a href={CARDLIST_URL} target="_blank" rel="noopener noreferrer" className="text-[#FF6B57] hover:text-white transition-colors">CardList — Card Scanner</a>
                <a href={CARDLIST_LIVE_URL} target="_blank" rel="noopener noreferrer" className="text-white/70 hover:text-white transition-colors">CardList — Live Scan</a>
                <a href={CARDLIST_BATCH_URL} target="_blank" rel="noopener noreferrer" className="text-white/70 hover:text-white transition-colors">CardList — Batch Scan</a>
              </nav>
            </div>
            <div className="mt-8 border-t border-white/15 pt-5 text-xs font-medium text-white/50">
              <p>Amazonのアソシエイトとして、CardMapJPは適格販売により収入を得ています。</p>
              <p className="mt-2 flex flex-wrap items-center gap-x-1.5 gap-y-1">
                <span>CardMapJP is open source (MIT License).</span>
                <a
                  href="https://github.com/fedlic/cardmapjp"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-white/70 underline-offset-2 transition-colors hover:text-white hover:underline"
                >
                  <svg
                    viewBox="0 0 24 24"
                    width="13"
                    height="13"
                    fill="currentColor"
                    aria-hidden="true"
                    className="shrink-0"
                  >
                    <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
                  </svg>
                  github.com/fedlic/cardmapjp
                </a>
              </p>
              <p className="mt-2">
                &copy; {new Date().getFullYear()} CardMapJP by FEDLIC TOKYO. All rights reserved.
              </p>
            </div>
          </div>
        </footer>
        {/* CardList first-visit interstitial (web only, once per 24h). */}
        <CardListInterstitial />
        <ServiceWorkerRegistrar />
        <AdSenseScript />
        <GoogleAnalytics />
        <CloudflareAnalytics />
        <Analytics />
      </body>
    </html>
  );
}
