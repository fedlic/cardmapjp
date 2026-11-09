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
      <div className="mx-auto flex max-w-6xl items-center gap-3 rounded-[10px] border border-gray-200 bg-white p-3 shadow-sm">
        <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-md bg-[#E3350D] text-white">
          <Smartphone className="size-5" aria-hidden="true" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-bold leading-tight tracking-tight text-gray-900">
            CardMapJPアプリ（iPhone）
          </span>
          <span className="block truncate text-xs text-gray-500">
            地図とショップ情報をスマホでチェック
          </span>
        </span>
        <a
          href={appDownloadLinks.ios.href}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-md bg-gray-950 px-3 py-2 text-sm font-bold text-white shadow-sm transition hover:bg-gray-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-950/40"
        >
          <Apple className="size-4 shrink-0" aria-hidden="true" />
          <span>{appDownloadLinks.ios.label}</span>
        </a>
      </div>
    </section>
  );
}
