import { useState } from 'react';
import type { Lang } from '../data/menu';
import { ALLERGENS, MENU, formatPrice } from '../data/menu';
import { UI } from '../data/i18n';
import { SITE } from '../config/site';
import { SectionHeading } from './Ornament';

export function MenuSection({ lang }: { lang: Lang }) {
  const t = UI[lang];
  const [active, setActive] = useState(MENU[0].id);

  return (
    <section id="menu" className="folk-bg py-16 sm:py-20">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <SectionHeading eyebrow={t.menuEyebrow} title={t.menuTitle} />

        {/* Thanh chọn nhóm món */}
        <div className="-mx-4 px-4 overflow-x-auto pb-2">
          <div className="flex gap-2 w-max mx-auto" role="tablist">
            {MENU.map((c) => (
              <button
                key={c.id}
                type="button"
                role="tab"
                aria-selected={active === c.id}
                onClick={() => setActive(c.id)}
                className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-bold transition-colors ${
                  active === c.id ? 'bg-paprika text-cream' : 'bg-parchment text-forest hover:bg-paprika/10'
                }`}
              >
                {c.title[lang]}
              </button>
            ))}
          </div>
        </div>

        {/* Mọi nhóm món đều nằm sẵn trong HTML (tốt cho Google); chỉ ẩn/hiện bằng CSS */}
        {MENU.map((c) => (
          <div key={c.id} role="tabpanel" hidden={active !== c.id} className="mt-8 rounded-2xl bg-cream/90 border border-paprika/15 shadow-sm p-5 sm:p-8">
            <h3 className="text-2xl font-bold text-forest">{c.title[lang]}</h3>
            {c.groups.map((g, gi) => (
              <div key={gi} className="mt-6">
                {g.title && <h4 className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-paprika">{g.title[lang]}</h4>}
                <ul className="divide-y divide-ink/10">
                  {g.items.map((i) => (
                    <li key={i.id} className="py-4 flex gap-4 justify-between">
                      <div className="min-w-0">
                        <p className="font-bold text-ink">
                          {i.name[lang]}
                          {i.portion && <span className="ml-2 text-sm font-normal text-ink/60">{i.portion}</span>}
                        </p>
                        {i.desc && <p className="mt-1 text-sm text-ink/70">{i.desc[lang]}</p>}
                        {i.allergens && i.allergens.length > 0 && (
                          <p className="mt-1 text-xs text-ink/50">
                            {t.allergensTitle}: {i.allergens.map((a) => `${a} ${ALLERGENS[a][lang]}`).join(', ')}
                          </p>
                        )}
                      </div>
                      <p className="shrink-0 text-right font-bold text-paprika whitespace-nowrap">{formatPrice(i.price, lang)}</p>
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
