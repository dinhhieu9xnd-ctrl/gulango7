import { useEffect, useState } from 'react';
import type { Lang } from '../data/menu';
import { ALLERGENS, MENU, formatPrice } from '../data/menu';
import { UI } from '../data/i18n';
import { SITE } from '../config/site';
import { SectionHeading } from './Ornament';

export function MenuSection({ lang }: { lang: Lang }) {
  const t = UI[lang];
  const [active, setActive] = useState(MENU[0].id);

  // Các nút "Xem súp / Xem lángos…" ở chỗ khác trên trang mở đúng nhóm món
  useEffect(() => {
    const h = (e: Event) => { const id = (e as CustomEvent<string>).detail; if (MENU.some((c) => c.id === id)) setActive(id); };
    window.addEventListener('menu:tab', h);
    return () => window.removeEventListener('menu:tab', h);
  }, []);

  return (
    <section id="menu" className="bg-cream py-16 sm:py-24">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <div className="reveal"><SectionHeading eyebrow={t.menuEyebrow} title={t.menuTitle} /></div>

        {/* Thanh chọn nhóm món */}
        <div className="-mx-4 px-4 overflow-x-auto">
          <div className="flex gap-1 w-max mx-auto border-b border-ink/15" role="tablist">
            {MENU.map((c) => (
              <button
                key={c.id}
                type="button"
                role="tab"
                aria-selected={active === c.id}
                onClick={() => setActive(c.id)}
                className={`-mb-px whitespace-nowrap border-b-[3px] px-3.5 py-2.5 font-display text-lg font-bold transition-[color,border-color] duration-300 ${
                  active === c.id ? 'border-paprika text-paprika' : 'border-transparent text-ink/55 hover:text-ink'
                }`}
              >
                {c.title[lang]}
              </button>
            ))}
          </div>
        </div>

        {/* Mọi nhóm món đều nằm sẵn trong HTML (tốt cho Google); chỉ ẩn/hiện bằng CSS */}
        {MENU.map((c) => (
          <div
            key={c.id}
            role="tabpanel"
            hidden={active !== c.id}
            className="tab-panel-in mt-8 rounded-sm bg-paper p-6 sm:p-10 outline outline-1 outline-paprika/30 outline-offset-[-10px] shadow-[0_24px_40px_-28px_rgba(42,25,18,0.45)]"
          >
            <h3 className="text-center text-3xl font-extrabold text-paprika">{c.title[lang]}</h3>
            {c.groups.map((g, gi) => (
              <div key={gi} className="mt-7">
                {g.title && <h4 className="mb-1 font-display text-xl font-bold italic text-forest">{g.title[lang]}</h4>}
                <ul>
                  {g.items.map((i) => (
                    <li key={i.id} className="-mx-3 rounded-md px-3 py-3.5 transition-colors hover:bg-parchment/45">
                      <div className="flex items-end">
                        <p className="font-bold text-ink">
                          {i.name[lang]}
                          {i.portion && <span className="ml-2 text-sm font-normal text-ink/55">{i.portion}</span>}
                          {i.signature && <span className="ml-2 inline-block -translate-y-px rounded-full bg-paprika/10 px-2 py-0.5 align-middle font-display text-xs italic font-bold text-paprika">{t.houseFav}</span>}
                        </p>
                        <span className="leader" aria-hidden="true" />
                        <p className="shrink-0 text-right font-bold text-paprika whitespace-nowrap">{formatPrice(i.price, lang)}</p>
                      </div>
                      {i.desc && <p className="mt-1 max-w-[60ch] text-[0.95rem] text-ink/70">{i.desc[lang]}</p>}
                      {i.allergens && i.allergens.length > 0 && (
                        <p className="mt-1 text-xs text-ink/50">
                          {t.allergensTitle}: {i.allergens.map((a) => `${a} ${ALLERGENS[a][lang]}`).join(', ')}
                        </p>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        ))}

        <p className="mt-6 text-center text-sm text-ink/70">{t.menuNote(SITE.serviceChargePercent)}</p>
        <p className="mt-1 text-center text-xs text-ink/55">{t.allergenNote}</p>
      </div>
    </section>
  );
}
