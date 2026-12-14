import type React from 'react';
import type { Lang } from '../data/menu';
import { UI } from '../data/i18n';

const ALT: Record<Lang, { interior: string; facade: string }> = {
  en: {
    interior: 'Dining room and bar at Gulango 7 with red walls, warm wood and a glowing ceiling',
    facade: 'Gulango 7 entrance on Rumbach Sebestyén Street in the evening',
  },
  hu: {
    interior: 'A Gulango 7 étterme és bárpultja piros falakkal, meleg fával és világító mennyezettel',
    facade: 'A Gulango 7 bejárata a Rumbach Sebestyén utcában este',
  },
};

export function About({ lang }: { lang: Lang }) {
  const t = UI[lang];
  return (
    <section id="about" className="ceiling-glow py-16 sm:py-24 text-cream">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 grid gap-12 md:grid-cols-[1.05fr_1fr] md:items-center">
        <div className="reveal relative pb-16 sm:pb-20">
          <div className="zoom-frame w-[88%] rounded-lg shadow-2xl"><img src="/images/interior.webp" alt={ALT[lang].interior} width={850} height={628} loading="lazy" className="block w-full object-cover" /></div>
          <img src="/images/facade.webp" alt={ALT[lang].facade} width={1200} height={656} loading="lazy" className="absolute bottom-0 right-0 w-[58%] rounded-lg border-[6px] border-walnut object-cover shadow-2xl" />
        </div>
        <div className="reveal" style={{ '--d': '150ms' } as React.CSSProperties}>
          <h2 className="text-4xl sm:text-5xl font-extrabold leading-[1.08] text-cream">{t.aboutTitle}</h2>
          <p className="mt-6 text-lg leading-relaxed text-cream/80">{t.aboutText1}</p>
          <p className="mt-4 text-lg leading-relaxed text-cream/80">{t.aboutText2}</p>
        </div>
      </div>
    </section>
  );
}
