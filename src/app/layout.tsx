import type { Metadata, Viewport } from "next";
import Link from "next/link";
import localFont from "next/font/local";
import { Analytics } from "@vercel/analytics/react";
import AppDownloadBanner from "@/components/AppDownloadBanner";
import AuthButton from "@/components/AuthButton";
import BottomTabBar from "@/components/BottomTabBar";
import ServiceWorkerRegistrar from "@/components/ServiceWorkerRegistrar";
import GoogleAnalytics from "@/components/GoogleAnalytics";
import AdSenseScript from "@/components/AdSenseScript";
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

const APP_URL = "https://cardmapjp.vercel.app";

export const viewport: Viewport = {
  themeColor: "#E3350D",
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
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased font-sans`}
      >
        <header className="bg-background text-[#101014] px-4 pt-4 pb-3 flex items-center justify-between shrink-0 z-50">
          <Link href="/" className="flex flex-col leading-none" aria-label="CardMapJP home">
            <span className="text-[22px] font-black tracking-[-0.03em]">
              CardMapJP<span className="text-[#E3350D]">.</span>
            </span>
            <span className="mt-1 text-[9px] font-bold tracking-[0.28em] text-[#9A9AA2]">
              CARD SHOP MAP — JAPAN
            </span>
          </Link>
          <nav className="flex items-center gap-3 text-sm font-bold">
            <Link href="/" className="text-[#55555E] hover:text-[#101014] transition-colors">
              Home
            </Link>
            <Link href="/regions" className="text-[#55555E] hover:text-[#101014] transition-colors">
              Regions
            </Link>
            <Link href="/feed" className="text-[#55555E] hover:text-[#101014] transition-colors hidden md:inline">
              Feed
            </Link>
            <Link href="/blog" className="text-[#55555E] hover:text-[#101014] transition-colors hidden md:inline">
              Blog
            </Link>
            {/* AuthButton is styled for a dark background; give it a black pill. */}
            <div className="rounded-full bg-[#101014] text-white empty:hidden [&>div]:py-0.5 [&>div]:pl-3 [&>div]:pr-0.5">
              <AuthButton />
            </div>
          </nav>
        </header>
        <AppDownloadBanner />
        <main className="pb-28 md:pb-0">{children}</main>
        <BottomTabBar />
        <footer className="border-t border-gray-200 bg-gray-50 px-4 py-6 mt-8">
          <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-gray-500">
            <span>&copy; {new Date().getFullYear()} CardMapJP. All rights reserved.</span>
            <nav className="flex items-center gap-4">
              <Link href="/privacy" className="hover:text-gray-700 transition-colors">Privacy Policy</Link>
              <Link href="/terms" className="hover:text-gray-700 transition-colors">Terms of Service</Link>
              <a href="mailto:info@fedlic.tokyo" className="hover:text-gray-700 transition-colors">Contact</a>
            </nav>
          </div>
        </footer>
        <ServiceWorkerRegistrar />
        <AdSenseScript />
        <GoogleAnalytics />
        <Analytics />
      </body>
    </html>
  );
}
