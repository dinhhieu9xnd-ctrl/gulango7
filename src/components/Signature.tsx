import { useState } from 'react';
import type React from 'react';
import type { Lang } from '../data/menu';
import { MENU, formatPrice } from '../data/menu';
import { UI } from '../data/i18n';
import { DishModal } from './DishModal';

// Bức tường đĩa: ảnh món thật treo như những chiếc đĩa dân gian trên tường đỏ của quán.
// Tên và giá lấy thẳng từ thực đơn (menu.ts) theo mã món. Bấm vào đĩa để xem chi tiết.
const PLATES: { id: string; img: string; big: string }[] = [
  { id: 'gulyas', img: '/images/plate-gulyas.webp', big: '/images/dish-gulyas.webp' },
  { id: 'sajtos-tejfolos', img: '/images/plate-langos-sajtos.webp', big: '/images/dish-sajtos.webp' },
  { id: 'paprikas', img: '/images/plate-paprikas.webp', big: '/images/dish-paprikas.webp' },
  { id: 'gorog', img: '/images/plate-langos-gorog.webp', big: '/images/dish-gorog.webp' },
  { id: 'lecso', img: '/images/plate-lecso.webp', big: '/images/dish-lecso.webp' },
];

const FOUND = MENU.flatMap((c) => c.groups.flatMap((g) => g.items.map((item) => ({ item, tab: c.id }))));

export function Signature({ lang }: { lang: Lang }) {
  const t = UI[lang];
  const [open, setOpen] = useState<string | null>(null);
  const plates = PLATES.map((p) => ({ ...p, ...FOUND.find((f) => f.item.id === p.id)! })).filter((p) => p.item);
  const current = plates.find((p) => p.id === open);

  return (
    <section className="plate-wall pt-16 sm:pt-20 pb-[7.5rem]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <h2 className="reveal text-center text-4xl sm:text-5xl font-extrabold text-cream">{t.signatureTitle}</h2>

        <ul className="mt-14 mb-14 flex flex-wrap justify-center gap-x-10 gap-y-14 sm:gap-x-14">
          {plates.map((p, idx) => (
            <li key={p.id} className={`w-36 sm:w-44 text-center ${idx % 2 === 1 ? 'sm:translate-y-8' : ''}`}>
              <button
                type="button"
                onClick={() => setOpen(p.id)}
                className="plate-btn plate-hang group block w-full text-center"
                style={{ '--d': `${idx * 120}ms` } as React.CSSProperties}
                aria-label={`${p.item.name[lang]} — ${t.viewDish}`}
              >
                <img src={p.img} alt={p.item.name[lang]} width={640} height={640} loading="lazy" className="plate block aspect-square w-full object-cover" />
                <span className="mt-6 block font-display text-lg font-bold leading-snug text-cream group-hover:text-gold transition-colors">{p.item.name[lang]}</span>
                <span className="mt-1 block font-bold text-gold-light">{formatPrice(p.item.price, lang)}</span>
                <span className="plate-tag mt-2 inline-block rounded-full border border-cream/35 px-3 py-0.5 text-xs font-bold text-cream/90">{t.viewDish}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* Dải ốp gỗ chân tường */}
      <div className="-mb-[7.5rem] flex h-[7.5rem] items-center justify-center">
        <a href="#menu" className="btn-lift rounded-full border border-cream/40 px-7 py-3 font-bold text-cream hover:border-gold hover:text-gold">
          {t.seeMenu}
        </a>
      </div>

      {current && <DishModal lang={lang} item={current.item} img={current.big} tab={current.tab} onClose={() => setOpen(null)} />}
    </section>
  );
}
