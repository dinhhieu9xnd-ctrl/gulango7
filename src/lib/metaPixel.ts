// Meta Pixel — chỉ tải khi có mã Pixel trong cấu hình VÀ khách bấm đồng ý cookie (GDPR).
// Lựa chọn cookie dùng chung cho Pixel và thẻ Google (googleTag.ts).
import { SITE } from '../config/site';
import { updateGoogleConsent } from './googleTag';

const CONSENT_KEY = 'gulango_cookie_consent';
export type ConsentValue = 'granted' | 'denied';
export const pixelEnabled = () => SITE.metaPixelId.trim() !== '';

type Fbq = ((...args: unknown[]) => void) & { callMethod?: (...a: unknown[]) => void; queue?: unknown[][]; push?: unknown; loaded?: boolean; version?: string };
declare global { interface Window { fbq?: Fbq; _fbq?: Fbq } }

let initialized = false;

export function getConsent(): ConsentValue | null {
  try {
    const v = window.localStorage.getItem(CONSENT_KEY);
    return v === 'granted' || v === 'denied' ? v : null;
  } catch { return null; }
}

export function setConsent(v: ConsentValue) {
  try { window.localStorage.setItem(CONSENT_KEY, v); } catch { /* ignore */ }
  updateGoogleConsent(v === 'granted');
  if (v === 'granted') initPixel();
}

function onLinkClick(e: MouseEvent) {
  const a = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
  if (!a) return;
  if (a.href.startsWith('tel:')) trackEvent('Contact', { method: 'phone' });
  else if (/google\.[a-z.]+\/maps|maps\.app\.goo\.gl/.test(a.href)) trackCustom('DirectionsClick');
}

export function initPixel() {
  if (initialized || typeof window === 'undefined' || !pixelEnabled()) return;
  initialized = true;
  if (!window.fbq) {
    const fbq = function (...args: unknown[]) { if (fbq.callMethod) fbq.callMethod(...args); else fbq.queue!.push(args); } as Fbq;
    fbq.push = fbq; fbq.loaded = true; fbq.version = '2.0'; fbq.queue = [];
    window.fbq = fbq; window._fbq = fbq;
    const s = document.createElement('script');
    s.async = true; s.src = 'https://connect.facebook.net/en_US/fbevents.js';
    document.head.appendChild(s);
  }
  window.fbq('init', SITE.metaPixelId);
  window.fbq('track', 'PageView');
  document.addEventListener('click', onLinkClick, true);
}

export function trackEvent(name: string, params?: Record<string, unknown>) {
  if (initialized && window.fbq) window.fbq('track', name, params ?? {});
}
export function trackCustom(name: string, params?: Record<string, unknown>) {
  if (initialized && window.fbq) window.fbq('trackCustom', name, params ?? {});
}
