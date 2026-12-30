// Gửi số liệu truy cập về trang quản trị chung (không dùng cookie, không lưu gì trên máy khách).
const QT_URL = 'https://quantri-hieu.vercel.app/api/collect';
const SITE = 'gulango';
const HOST = 'gulangobudapest.com';

let blocked = false;
const pid = Math.random().toString(36).slice(2) + Date.now().toString(36);

function send(t: string, m?: Record<string, string | number | boolean>) {
  try {
    if (typeof window === 'undefined') return;
    const h = window.location.hostname.replace(/^www\./, '');
    if (h !== HOST) return; // không đếm bản xem thử / máy anh khi sửa code
    fetch(QT_URL, {
      method: 'POST',
      keepalive: true,
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ s: SITE, t, u: window.location.href, r: document.referrer, p: window.location.pathname, id: pid, m }),
    })
      .then((r) => r.json())
      .then((d) => { blocked = !!(d && d.b); })
      .catch(() => {});
  } catch {
    /* không để lỗi đếm truy cập ảnh hưởng tới web */
  }
}

export function initQuantri() {
  if (typeof window === 'undefined' || (window as any).__qt) return;
  (window as any).__qt = true;
  send('pageview');
  window.setInterval(() => { if (document.visibilityState === 'visible') send('ping'); }, 30000);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') send('ping'); });
  document.addEventListener('click', (e) => {
    const a = (e.target as HTMLElement | null)?.closest?.('a') as HTMLAnchorElement | null;
    if (!a) return;
    const href = a.getAttribute('href') || '';
    if (/^tel:/i.test(href)) send('call_click');
    else if (/google\.[a-z.]+\/maps|maps\.app\.goo\.gl|goo\.gl\/maps|maps\.google|waze\.com/i.test(href)) send('map_click');
    else if (/m\.me\/|messenger\.com|zalo\.me|wa\.me|whatsapp/i.test(href)) send('chat_click');
  }, true);
}

export function track(t: 'booking_open' | 'booking_submit' | 'order_submit', m?: Record<string, string | number | boolean>) {
  send(t, m);
}

export function isBlocked() {
  return blocked;
}
