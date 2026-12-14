import type React from 'react';
import { Clock, MapPin } from 'lucide-react';
import type { Lang } from '../data/menu';
import { UI } from '../data/i18n';
import { SITE } from '../config/site';

const HERO_ALT: Record<Lang, string> = {
  en: 'Freshly fried lángos with a glass of draught beer at Gulango 7',
  hu: 'Frissen sült lángos egy pohár csapolt sörrel a Gulango 7-ben',
};

export function Hero({ lang }: { lang: Lang }) {
  const t = UI[lang];
  return (
    <section id="top" className="ceiling-glow relative overflow-hidden text-cream">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 pt-12 pb-14 sm:pt-16 md:pb-0 grid gap-10 md:grid-cols-[1.1fr_0.9fr] md:items-end">
        <div className="md:pb-16">
          <h1 style={{ '--d': '80ms' } as React.CSSProperties} className="hero-rise text-[2.6rem] sm:text-6xl lg:text-[4.25rem] font-extrabold leading-[1.02] tracking-[-0.01em] text-cream">
            {t.heroTitle}
          </h1>
          <p style={{ '--d': '220ms' } as React.CSSProperties} className="hero-rise mt-6 max-w-lg text-lg sm:text-xl leading-relaxed text-cream/75">{t.heroText}</p>

          <div style={{ '--d': '360ms' } as React.CSSProperties} className="hero-rise mt-8 flex flex-wrap gap-3">
            <a href="#reserve" className="btn-lift rounded-full bg-gold px-7 py-3 font-bold text-walnut hover:bg-cream">{t.reserveCta}</a>
            <a href="#menu" className="btn-lift rounded-full border border-cream/40 px-7 py-3 font-bold text-cream hover:border-gold hover:text-gold">{t.seeMenu}</a>
          </div>

          <dl style={{ '--d': '500ms' } as React.CSSProperties} className="hero-rise mt-10 grid sm:grid-cols-2 gap-5 max-w-lg text-[0.95rem]">
            <div className="flex gap-3">
              <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-gold" />
              <div>
                <dt className="sr-only">{t.address}</dt>
                <dd className="font-medium text-cream">{SITE.address.full}</dd>
                <dd><a href={SITE.mapsUrl} target="_blank" rel="noopener noreferrer" className="text-gold underline underline-offset-4 hover:text-cream">{t.directions}</a></dd>
              </div>
            </div>
            <div className="flex gap-3">
              <Clock className="mt-0.5 h-5 w-5 shrink-0 text-gold" />
              <div>
                <dt className="sr-only">{t.hours}</dt>
                <dd className="font-medium text-cream">{t.openDaily} {SITE.hours.opens}–{SITE.hours.closes}</dd>
                <dd className="text-cream/65">{t.kitchenUntil(SITE.hours.kitchenLast)}</dd>
              </div>
            </div>
          </dl>
        </div>

        {/* Ảnh món trong khung vòm, gợi các cửa vòm mặt tiền của quán */}
        <div style={{ '--d': '150ms' } as React.CSSProperties} className="hero-rise relative mx-auto w-full max-w-[26rem] md:max-w-none">
          <div className="arch overflow-hidden border-[6px] border-walnut-2 shadow-[0_30px_60px_-20px_rgba(0,0,0,0.6)]">
            <img
              src="/images/hero-langos.webp"
              alt={HERO_ALT[lang]}
              width={880}
              height={1100}
              fetchPriority="high"
              className="hero-settle block aspect-[4/5] w-full object-cover"
            />
          </div>
          <img src="/logo.webp" alt="" width={112} height={112} className="hero-stamp absolute left-3 sm:-left-5 bottom-8 h-24 w-24 sm:h-28 sm:w-28 rounded-full shadow-xl ring-4 ring-walnut" aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}
