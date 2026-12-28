import type React from 'react';
import { Clock, Mail, MapPin, Phone } from 'lucide-react';
import type { Lang } from '../data/menu';
import { UI } from '../data/i18n';
import { SITE } from '../config/site';
import { SectionHeading } from './Ornament';

export function Contact({ lang }: { lang: Lang }) {
  const t = UI[lang];
  const row = 'flex gap-4';
  const icon = 'mt-0.5 h-5 w-5 shrink-0 text-gold-light';
  return (
    <section id="contact" className="bg-forest py-16 sm:py-20 text-cream">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="reveal"><SectionHeading eyebrow={t.contactEyebrow} title={t.contactTitle} light /></div>
        <div className="grid gap-8 md:grid-cols-2 items-stretch">
          <div className="reveal space-y-6 text-base">
            <div className={row}><MapPin className={icon} />
              <div><p className="font-display text-lg font-bold text-gold-light">{t.address}</p>
                <p className="mt-1 font-semibold">{SITE.address.full}</p>
                <a href={SITE.mapsUrl} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block text-sm underline underline-offset-2 hover:text-gold">{t.directions}</a></div>
            </div>
            <div className={row}><Clock className={icon} />
              <div><p className="font-display text-lg font-bold text-gold-light">{t.hours}</p>
                <p className="mt-1 font-semibold">{t.daily}: {SITE.hours.opens}–{SITE.hours.closes}</p>
                <p className="text-sm text-cream/85">{t.kitchenUntil(SITE.hours.kitchenLast)}</p></div>
            </div>
            <div className={row}><Phone className={icon} />
              <div><p className="font-display text-lg font-bold text-gold-light">{t.phone}</p>
                <a href={`tel:${SITE.phone.raw}`} className="mt-1 block font-semibold hover:text-gold">{SITE.phone.display}</a></div>
            </div>
            <div className={row}><Mail className={icon} />
              <div><p className="font-display text-lg font-bold text-gold-light">{t.email}</p>
                <a href={`mailto:${SITE.email}`} className="mt-1 block font-semibold hover:text-gold break-all">{SITE.email}</a></div>
            </div>
          </div>
          <div className="reveal min-h-[300px] overflow-hidden rounded-2xl border-4 border-cream/15 shadow-2xl" style={{ '--d': '150ms' } as React.CSSProperties}>
            <iframe title="Map" src={`${SITE.mapsEmbedUrl}&hl=${lang}`} className="h-full w-full min-h-[300px]" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
          </div>
        </div>
      </div>
    </section>
  );
}
