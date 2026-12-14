import type { Lang } from '../data/menu';
import { MENU, formatPrice } from '../data/menu';
import { UI } from '../data/i18n';

// Bức tường đĩa: ảnh món thật treo như những chiếc đĩa dân gian trên tường đỏ của quán.
// Tên và giá lấy thẳng từ thực đơn (menu.ts) theo mã món.
const PLATES: { id: string; img: string }[] = [
  { id: 'gulyas', img: '/images/plate-gulyas.webp' },
  { id: 'sajtos-tejfolos', img: '/images/plate-langos-sajtos.webp' },
  { id: 'paprikas', img: '/images/plate-paprikas.webp' },
  { id: 'gorog', img: '/images/plate-langos-gorog.webp' },
  { id: 'lecso', img: '/images/plate-lecso.webp' },
];

const ALL_ITEMS = MENU.flatMap((c) => c.groups.flatMap((g) => g.items));

export function Signature({ lang }: { lang: Lang }) {
  const t = UI[lang];
  const plates = PLATES.map((p) => ({ ...p, item: ALL_ITEMS.find((i) => i.id === p.id) })).filter((p) => p.item);

  return (
    <section className="plate-wall pt-16 sm:pt-20 pb-[7.5rem]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <h2 className="text-center text-4xl sm:text-5xl font-extrabold text-cream">{t.signatureTitle}</h2>

        <ul className="mt-14 mb-14 flex flex-wrap justify-center gap-x-10 gap-y-14 sm:gap-x-14">
          {plates.map((p, idx) => (
            <li key={p.id} className={`w-36 sm:w-44 text-center ${idx % 2 === 1 ? 'sm:translate-y-8' : ''}`}>
              <img
                src={p.img}
                alt={p.item!.name[lang]}
                width={640}
                height={640}
                loading="lazy"
                className="plate block aspect-square w-full object-cover"
              />
              <p className="mt-6 font-display text-lg font-bold leading-snug text-cream">{p.item!.name[lang]}</p>
              <p className="mt-1 font-bold text-gold">{formatPrice(p.item!.price, lang)}</p>
            </li>
          ))}
        </ul>
      </div>

      {/* Dải ốp gỗ chân tường */}
      <div className="-mb-[7.5rem] flex h-[7.5rem] items-center justify-center">
        <a href="#menu" className="rounded-full border border-cream/40 px-7 py-3 font-bold text-cream hover:border-gold hover:text-gold transition-colors">
          {t.seeMenu}
        </a>
      </div>
    </section>
  );
}
