import { X } from 'lucide-react';
import type { Lang, MenuItem } from '../data/menu';
import { ALLERGENS, formatPrice } from '../data/menu';
import { UI } from '../data/i18n';
import { openMenuTab, useModal } from '../lib/reveal';

interface Props { lang: Lang; item: MenuItem; img: string; tab: string; onClose: () => void }

// Bảng chi tiết món: ảnh lớn, mô tả, khẩu phần, dị ứng, giá — như thẻ món của Mây và Gạo
export function DishModal({ lang, item, img, tab, onClose }: Props) {
  const t = UI[lang];
  useModal(true, onClose);
  return (
    <div className="modal-bg fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-walnut/75 backdrop-blur-sm p-0 sm:p-6" role="dialog" aria-modal="true" aria-label={item.name[lang]} onClick={onClose}>
      <div className="modal-card relative w-full max-w-3xl overflow-hidden rounded-t-2xl sm:rounded-2xl bg-paper shadow-2xl grid sm:grid-cols-[1fr_1.05fr]" onClick={(e) => e.stopPropagation()}>
        <button type="button" onClick={onClose} autoFocus aria-label={t.close} className="absolute right-3 top-3 z-10 rounded-full bg-walnut/70 p-2 text-cream hover:bg-walnut transition-colors">
          <X size={20} />
        </button>
        <div className="bg-walnut">
          <img src={img} alt={item.name[lang]} className="h-64 sm:h-full w-full object-cover" />
        </div>
        <div className="flex flex-col p-6 sm:p-8">
          {item.signature && <p className="font-display italic text-paprika">{t.houseFav}</p>}
          <h3 className="mt-1 text-3xl font-extrabold leading-tight text-ink">{item.name[lang]}</h3>
          <p className="mt-1 font-display text-lg italic text-ink/55">{item.name[lang === 'en' ? 'hu' : 'en']}</p>
          {item.desc && <p className="mt-4 text-lg leading-relaxed text-ink/80">{item.desc[lang]}</p>}
          <dl className="mt-5 space-y-1.5 text-sm text-ink/70">
            {item.portion && <div className="flex gap-2"><dt className="font-bold text-ink">{t.portion}:</dt><dd>{item.portion}</dd></div>}
            {item.allergens && item.allergens.length > 0 && (
              <div className="flex gap-2"><dt className="font-bold text-ink">{t.allergensTitle}:</dt><dd>{item.allergens.map((a) => ALLERGENS[a][lang]).join(', ')}</dd></div>
            )}
          </dl>
          <p className="mt-6 font-display text-3xl font-extrabold text-paprika">{formatPrice(item.price, lang)}</p>
          <div className="mt-auto pt-7 flex flex-wrap gap-3">
            <a href="#reserve" onClick={onClose} className="btn-lift rounded-full bg-paprika px-6 py-3 font-bold text-cream hover:bg-paprika-dark">{t.reserveCta}</a>
            <button type="button" onClick={() => { onClose(); openMenuTab(tab); }} className="btn-lift rounded-full border border-ink/25 px-6 py-3 font-bold text-ink hover:border-paprika hover:text-paprika">{t.fullMenu}</button>
          </div>
        </div>
      </div>
    </div>
  );
}
