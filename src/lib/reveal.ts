import { useEffect } from 'react';

// Hiện dần các khối .reveal / .plate-hang khi cuộn tới — mỗi khối chỉ chạy một lần.
export function useReveal() {
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return;
    const root = document.documentElement;
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
      }),
      { rootMargin: '0px 0px -10% 0px', threshold: 0.12 },
    );
    const els = Array.from(document.querySelectorAll('.reveal, .plate-hang'));
    // Khối đang nằm sẵn trong màn hình thì hiện luôn, không nháy
    const vh = window.innerHeight;
    els.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.top < vh * 0.9 && r.bottom > 0) el.classList.add('is-in');
      else io.observe(el);
    });
    root.classList.add('reveal-ready');
    return () => io.disconnect();
  }, []);
}

// Khoá cuộn trang khi mở bảng + đóng bằng phím Esc
export function useModal(open: boolean, onClose: () => void, onKey?: (e: KeyboardEvent) => void) {
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const h = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); else onKey?.(e); };
    window.addEventListener('keydown', h);
    return () => { document.body.style.overflow = prev; window.removeEventListener('keydown', h); };
  }, [open, onClose, onKey]);
}

// Mở đúng nhóm món trong thực đơn rồi cuộn tới
export function openMenuTab(tab: string) {
  window.dispatchEvent(new CustomEvent('menu:tab', { detail: tab }));
  document.getElementById('menu')?.scrollIntoView({ behavior: 'smooth' });
}
