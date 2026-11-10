"use client";

import { useState } from "react";
import { Capacitor } from "@capacitor/core";
import { Apple, Smartphone } from "lucide-react";
import { appDownloadLinks } from "@/lib/app-downloads";

// トップページ常設の iOS アプリ導線。
// AppDownloadBanner（全ページ共通・閉じると再表示されない）とは別に、
// トップページでは常に App Store へのリンクを出すための CTA。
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
    <section aria-label="iPhoneアプリをダウンロード" className="px-4 pt-4">
      <div className="relative mx-auto max-w-6xl overflow-hidden rounded-[26px] bg-[#101014] p-[22px] text-white">
        <Smartphone
          className="pointer-events-none absolute -bottom-6 -right-4 size-32 text-white/[0.06]"
          aria-hidden="true"
        />
        <div className="relative">
          <span className="block text-[9px] font-extrabold tracking-[2.5px] text-[#FFCB05]">
            CARDMAPJP APP
          </span>
          <span className="mt-[7px] block text-xl font-black leading-snug">
            CardMapJPアプリ（iPhone）
          </span>
          <span className="mt-1.5 block text-[12.5px] leading-relaxed text-[#bdbdc6]">
            地図とショップ情報をスマホでチェック
          </span>
          <a
            href={appDownloadLinks.ios.href}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3.5 inline-flex min-h-10 items-center justify-center gap-2 rounded-full bg-white px-4 py-2.5 text-[13px] font-extrabold text-[#101014] transition hover:bg-gray-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#101014]"
          >
            <Apple className="size-4 shrink-0" aria-hidden="true" />
            <span>{appDownloadLinks.ios.label}</span>
          </a>
        </div>
      </div>
    </section>
  );
}
