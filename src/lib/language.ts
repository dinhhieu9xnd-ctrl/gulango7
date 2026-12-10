// Mỗi ngôn ngữ một địa chỉ riêng để Google lập chỉ mục cả hai:  / = tiếng Anh, /hu/ = tiếng Hungary
import type { Lang } from '../data/menu';
import { SEO } from '../data/seo';

const STORAGE_KEY = 'gulango_lang';
export const DEFAULT_LANG: Lang = 'en';

export const languageFromPath = (p: string): Lang => (/^\/hu(\/|$)/.test(p) ? 'hu' : 'en');
export const pathForLanguage = (l: Lang) => (l === 'hu' ? '/hu/' : '/');

export function saveLanguage(l: Lang) {
  try { window.localStorage.setItem(STORAGE_KEY, l); } catch { /* ignore */ }
}

// Trên địa chỉ mặc định, khách quay lại sẽ thấy ngôn ngữ đã chọn lần trước; địa chỉ /hu/ luôn là tiếng Hungary.
export function getPreferredLanguage(urlLang: Lang): Lang {
  if (urlLang !== DEFAULT_LANG) return urlLang;
  try {
    const s = window.localStorage.getItem(STORAGE_KEY);
    if (s === 'en' || s === 'hu') return s;
  } catch { /* ignore */ }
  return urlLang;
}

export function applyLanguageToPage(l: Lang) {
  if (typeof window === 'undefined') return;
  const target = pathForLanguage(l);
  if (window.location.pathname !== target) {
    window.history.replaceState(null, '', target + window.location.search + window.location.hash);
  }
  document.documentElement.lang = l;
  document.title = SEO[l].title;
  document.querySelector('meta[name="description"]')?.setAttribute('content', SEO[l].description);
}
