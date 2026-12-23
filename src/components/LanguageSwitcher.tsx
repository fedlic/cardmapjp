'use client';

import { usePathname, useRouter } from 'next/navigation';
import { setLangCookie } from '@/hooks/useLang';
import { blogCounterpartPath, langFromPathname, type Lang } from '@/lib/i18n';

const OPTIONS: { lang: Lang; label: string; hrefLang: string }[] = [
  { lang: 'en', label: 'EN', hrefLang: 'en' },
  { lang: 'ja', label: '日本語', hrefLang: 'ja' },
];

/**
 * `EN | 日本語` switch. The current language comes from the path (`/ja`
 * prefix → ja). Choosing a language stores it in the `cmj-lang` cookie;
 * on blog pages it also navigates to the counterpart path, elsewhere it
 * stays put and refreshes (the cookie takes effect at entry points).
 */
export default function LanguageSwitcher({
  tone = 'light',
  className = '',
}: {
  /** light = on the white header, dark = on the navy footer */
  tone?: 'light' | 'dark';
  className?: string;
}) {
  const pathname = usePathname() ?? '/';
  const router = useRouter();
  const current = langFromPathname(pathname);

  const activeClass = tone === 'dark' ? 'text-white' : 'text-[#0D2138]';
  const inactiveClass =
    tone === 'dark'
      ? 'text-white/50 hover:text-white'
      : 'text-[#0D2138]/45 hover:text-[#0D2138]';
  const dividerClass = tone === 'dark' ? 'text-white/30' : 'text-[#0D2138]/25';

  function choose(lang: Lang) {
    setLangCookie(lang);
    if (lang === current) return;
    const counterpart = blogCounterpartPath(pathname, lang);
    if (counterpart) {
      router.push(`${counterpart}${window.location.search}`);
    } else {
      router.refresh();
    }
  }

  return (
    <div
      role="group"
      aria-label="Language / 言語"
      className={`flex items-center gap-1.5 text-xs font-bold ${className}`}
    >
      {OPTIONS.map(({ lang, label, hrefLang }, i) => (
        <span key={lang} className="flex items-center gap-1.5">
          {i > 0 && (
            <span aria-hidden="true" className={dividerClass}>
              |
            </span>
          )}
          <button
            type="button"
            lang={hrefLang}
            onClick={() => choose(lang)}
            aria-pressed={lang === current}
            className={`transition-colors ${lang === current ? activeClass : inactiveClass}`}
          >
            {label}
          </button>
        </span>
      ))}
    </div>
  );
}
