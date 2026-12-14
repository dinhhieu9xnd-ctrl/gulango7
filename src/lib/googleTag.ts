// Thẻ Google (Google Ads) với Consent Mode v2 – chế độ nâng cao.
// Thẻ tải ngay nhưng mặc định "từ chối" mọi cookie; khi khách bấm Đồng ý mới bật cookie quảng cáo.
// Khách từ chối: Google chỉ nhận tín hiệu ẩn danh (không cookie) để ước tính chuyển đổi.
import { SITE } from '../config/site';

type Gtag = (...args: unknown[]) => void;
declare global { interface Window { dataLayer?: unknown[]; gtag?: Gtag } }

let loaded = false;
export const googleTagEnabled = () => SITE.googleAdsId.trim() !== '';

const consentState = (granted: boolean) => {
  const v = granted ? 'granted' : 'denied';
  return { ad_storage: v, ad_user_data: v, ad_personalization: v, analytics_storage: v };
};

export function initGoogleTag(granted: boolean) {
  if (loaded || typeof window === 'undefined' || !googleTagEnabled()) return;
  loaded = true;
  window.dataLayer = window.dataLayer || [];
  // gtag phải đẩy đúng đối tượng `arguments` vào dataLayer
  window.gtag = function gtag() { window.dataLayer!.push(arguments); } as Gtag; // eslint-disable-line prefer-rest-params
  window.gtag('consent', 'default', { ...consentState(false), wait_for_update: 500 });
  if (granted) window.gtag('consent', 'update', consentState(true));
  window.gtag('set', 'url_passthrough', true);
  window.gtag('js', new Date());
  window.gtag('config', SITE.googleAdsId);
  const s = document.createElement('script');
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(SITE.googleAdsId)}`;
  document.head.appendChild(s);
}

export function updateGoogleConsent(granted: boolean) {
  if (loaded && window.gtag) window.gtag('consent', 'update', consentState(granted));
}

// Gọi khi đặt bàn gửi thành công
export function trackBookingConversion() {
  if (loaded && window.gtag && SITE.googleAdsBookingLabel) {
    window.gtag('event', 'conversion', { send_to: `${SITE.googleAdsId}/${SITE.googleAdsBookingLabel}` });
  }
}
