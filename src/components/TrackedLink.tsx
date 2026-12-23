"use client";

import type { ReactNode } from 'react';
import {
  trackEvent,
  outboundParams,
  type AnalyticsEventName,
  type AnalyticsParams,
} from '@/lib/analytics';

interface TrackedLinkProps {
  href: string;
  /** GA4 event fired on click, classified by the rendering component. */
  event: AnalyticsEventName;
  /** Extra GA params merged over the standard link_url / link_domain. */
  params?: AnalyticsParams;
  target?: string;
  rel?: string;
  className?: string;
  ariaLabel?: string;
  children: ReactNode;
}

/**
 * An <a> that reports its click to GA4 as a classified outbound event.
 * Server components can render this (children are passed through), which
 * keeps link markup server-rendered while the click handler runs client-side.
 */
export default function TrackedLink({
  href,
  event,
  params,
  target,
  rel,
  className,
  ariaLabel,
  children,
}: TrackedLinkProps) {
  const handleClick = () => {
    trackEvent(event, outboundParams(href, params));
  };

  return (
    <a
      href={href}
      target={target}
      rel={rel}
      className={className}
      aria-label={ariaLabel}
      onClick={handleClick}
    >
      {children}
    </a>
  );
}
