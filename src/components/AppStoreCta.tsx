"use client";

import { useState } from "react";
import { Capacitor } from "@capacitor/core";
import { Apple, Bot, MapPin, ShieldAlert, Smartphone } from "lucide-react";
import { appDownloadLinks } from "@/lib/app-downloads";

// トップページ常設のアプリ導線（iOS / Android 両対応）。
// 全ページ共通だった AppDownloadBanner は表示を止めたため、
// Android APK の導線もこの黒バナーに統合している。
// ネイティブアプリ内では表示しない。
function shouldShowAppStoreCta() {
  if (typeof window === "undefined") {
    return false;
  }

  return !Capacitor.isNativePlatform();
}

export default function AppStoreCta() {
  const [isVisible] = useState(shouldShowAppStoreCta);

  if (!isVisible) {
    return null;
  }

  return (
    <section aria-label="Download the app" className="px-4 pt-4">
      <div className="relative mx-auto max-w-6xl overflow-hidden rounded-[26px] bg-[#0D2138] p-[22px] text-white">
        <Smartphone
          className="pointer-events-none absolute -bottom-6 -right-4 size-32 text-white/[0.06]"
          aria-hidden="true"
        />
        <svg
          className="pointer-events-none absolute -right-2 top-3 h-24 w-44 text-white/[0.07]"
          viewBox="0 0 176 96"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M6 78 C 48 74, 62 30, 104 34 S 156 22, 168 12"
            stroke="currentColor"
            strokeWidth="2"
            strokeDasharray="1 7"
            strokeLinecap="round"
          />
        </svg>
        <MapPin
          className="pointer-events-none absolute right-[26px] top-4 size-5 text-[#FF6B57]/50"
          aria-hidden="true"
        />
        <div className="relative">
          <span className="block text-[9px] font-extrabold tracking-[2.5px] text-[#FF6B57]">
            CARDMAPJP APP
          </span>
          <span className="mt-[7px] block text-xl font-black leading-snug">
            CardMapJP App
          </span>
          <span className="mt-1.5 block text-[12.5px] leading-relaxed text-white/65">
            The full shop map and store info, right on your phone
          </span>
          <div className="mt-3.5 flex flex-wrap items-center gap-2">
            <a
              href={appDownloadLinks.ios.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-10 items-center justify-center gap-2 rounded-full bg-white px-4 py-2.5 text-[13px] font-extrabold text-[#0D2138] transition hover:bg-gray-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0D2138]"
            >
              <Apple className="size-4 shrink-0" aria-hidden="true" />
              <span>{appDownloadLinks.ios.label}</span>
            </a>
            <a
              href={appDownloadLinks.android.href}
              className="inline-flex min-h-10 items-center justify-center gap-2 rounded-full px-4 py-2.5 text-[13px] font-extrabold text-white ring-1 ring-white/50 transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0D2138]"
            >
              <Bot className="size-4 shrink-0" aria-hidden="true" />
              <span>Android APK</span>
            </a>
          </div>
          <span className="mt-2.5 flex items-center gap-1 text-[11px] font-medium text-white/55">
            <ShieldAlert className="size-3 shrink-0" aria-hidden="true" />
            Android is a direct APK download (not on Google Play)
          </span>
        </div>
      </div>
    </section>
  );
}
