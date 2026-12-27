import Script from 'next/script';
import { CF_BEACON_SRC, cloudflareAnalyticsToken } from '@/lib/cloudflare-analytics';

/**
 * Cloudflare Web Analytics beacon. Renders nothing when
 * NEXT_PUBLIC_CF_ANALYTICS_TOKEN is not set, so it is safe to keep in
 * the layout permanently; set the token in Vercel env to enable it.
 */
export default function CloudflareAnalytics() {
  const token = cloudflareAnalyticsToken();
  if (!token) return null;

  return (
    <Script
      src={CF_BEACON_SRC}
      strategy="afterInteractive"
      data-cf-beacon={JSON.stringify({ token })}
    />
  );
}
