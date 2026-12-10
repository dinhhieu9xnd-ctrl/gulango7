import { Clock, MapPin } from 'lucide-react';
import type { Lang } from '../data/menu';
import { UI } from '../data/i18n';
import { SITE } from '../config/site';

export function Hero({ lang }: { lang: Lang }) {
  const t = UI[lang];
  return (
    <section id="top" className="folk-bg relative overflow-hidden">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-14 sm:py-20 grid gap-10 md:grid-cols-[1.15fr_1fr] items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-paprika">{t.heroEyebrow}</p>
          <h1 className="mt-4 text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-[1.05] text-forest">{t.heroTitle}</h1>
          <p className="mt-5 max-w-xl text-lg text-ink/75">{t.heroText}</p>

          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#reserve" className="rounded-full bg-paprika px-7 py-3 font-bold text-cream shadow-sm hover:bg-paprika-dark transition-colors">{t.reserveCta}</a>
            <a href="#menu" className="rounded-full border-2 border-forest px-7 py-3 font-bold text-forest hover:bg-forest hover:text-cream transition-colors">{t.seeMenu}</a>
          </div>

          <dl className="mt-9 grid sm:grid-cols-2 gap-4 max-w-lg text-sm">
            <div className="flex gap-3">
              <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-paprika" />
              <div>
                <dt className="sr-only">{t.address}</dt>
                <dd className="font-semibold">{SITE.address.full}</dd>
                <dd><a href={SITE.mapsUrl} target="_blank" rel="noopener noreferrer" className="text-forest underline underline-offset-2 hover:text-paprika">{t.directions}</a></dd>
              </div>
            </div>
            <div className="flex gap-3">
              <Clock className="mt-0.5 h-5 w-5 shrink-0 text-paprika" />
              <div>
                <dt className="sr-only">{t.hours}</dt>
                <dd className="font-semibold">{t.openDaily} {SITE.hours.opens}–{SITE.hours.closes}</dd>
                <dd className="text-ink/70">{t.kitchenUntil(SITE.hours.kitchenLast)}</dd>
              </div>
            </div>
          </dl>
        </div>

        <div className="relative mx-auto w-full max-w-sm md:max-w-md">
          <div className="absolute inset-6 rounded-full bg-paprika/10 blur-2xl" aria-hidden="true" />
          <img src="/logo.webp" alt="Gulango 7 – Gulyásleves & Lángos" width={512} height={512} className="relative w-full h-auto drop-shadow-xl" />
        </div>
      </div>
    </section>
  );
}
