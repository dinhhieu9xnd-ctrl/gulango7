import type React from 'react';
import type { Lang } from '../data/menu';
import { UI } from '../data/i18n';
import { openMenuTab } from '../lib/reveal';

// Ba món làm nên Gulango: gulyás, lángos và tálak — ảnh và chữ so le như tờ menu mở ra
const IMG: Record<string, { src: string; w: number; h: number; alt: { en: string; hu: string } }> = {
  gulyas: { src: '/images/story-gulyas.webp', w: 900, h: 951, alt: { en: 'Goulash soup served in a bread bowl', hu: 'Gulyásleves kenyércipóban tálalva' } },
  langos: { src: '/images/story-langos.webp', w: 900, h: 1125, alt: { en: 'Freshly fried lángos with toppings', hu: 'Frissen sült, feltétes lángos' } },
  sharing: { src: '/images/story-sharing.webp', w: 900, h: 1125, alt: { en: 'Hungarian dishes shared on one table', hu: 'Magyar ételek egy asztalon, megosztásra' } },
};

export function Stories({ lang }: { lang: Lang }) {
  const t = UI[lang];
  return (
    <section className="bg-paper py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <h2 className="reveal mx-auto max-w-2xl text-center text-4xl sm:text-5xl font-extrabold leading-[1.08] text-ink">{t.storyTitle}</h2>

        <div className="mt-14 sm:mt-20 space-y-16 sm:space-y-24">
          {t.stories.map((s, i) => {
            const img = IMG[s.key];
            const flip = i % 2 === 1;
            return (
              <article key={s.key} className="grid items-center gap-8 md:gap-14 md:grid-cols-2">
                <div className={`reveal ${flip ? 'md:order-2' : ''}`}>
                  <div className={`zoom-frame rounded-xl shadow-[0_30px_50px_-28px_rgba(42,25,18,0.7)] ${flip ? 'md:rotate-[1.2deg]' : 'md:-rotate-[1.2deg]'}`}>
                    <img src={img.src} alt={img.alt[lang]} width={img.w} height={img.h} loading="lazy" className="block aspect-[4/3.6] w-full object-cover" />
                  </div>
                </div>
                <div className="reveal" style={{ '--d': '150ms' } as React.CSSProperties}>
                  <h3 className="text-4xl sm:text-5xl font-extrabold text-paprika">{s.title}</h3>
                  <p className="mt-5 max-w-md text-lg leading-relaxed text-ink/80">{s.text}</p>
                  {s.tab ? (
                    <button type="button" onClick={() => openMenuTab(s.tab)} className="btn-lift mt-7 rounded-full border border-ink/25 px-6 py-3 font-bold text-ink hover:border-paprika hover:text-paprika">{s.cta}</button>
                  ) : (
                    <a href="#reserve" className="btn-lift mt-7 inline-block rounded-full bg-forest px-6 py-3 font-bold text-cream hover:bg-forest-dark">{s.cta}</a>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
