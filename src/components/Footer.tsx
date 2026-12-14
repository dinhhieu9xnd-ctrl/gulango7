import { Clock, MapPin, Phone } from 'lucide-react';
import type { Lang } from '../data/menu';
import { UI } from '../data/i18n';
import { SITE } from '../config/site';
import { pixelEnabled } from '../lib/metaPixel';
import { googleTagEnabled } from '../lib/googleTag';

interface Props { lang: Lang; onOpenPrivacy: () => void; onOpenCookies: () => void }

export function Footer({ lang, onOpenPrivacy, onOpenCookies }: Props) {
  const t = UI[lang];
  const socials = Object.entries(SITE.social).filter(([, s]) => s.enabled);
  const link = 'hover:text-gold transition-colors';
  return (
    <footer className="ceiling-glow text-cream/80 pb-24 md:pb-0 border-t border-gold/25">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_0.8fr] text-[0.95rem]">
        <div className="flex items-start gap-4">
          <img src="/logo.webp" alt="" width={72} height={72} loading="lazy" className="h-[4.5rem] w-[4.5rem] shrink-0 rounded-full ring-2 ring-gold/30" />
          <div>
            <p className="font-display text-2xl font-extrabold text-cream">Gulango 7</p>
            <p className="font-display italic text-gold">Gulyásleves &amp; Lángos</p>
            <a href="#reserve" className="btn-lift mt-4 inline-block rounded-full bg-gold px-5 py-2 text-sm font-bold text-walnut hover:bg-cream">{t.reserveCta}</a>
          </div>
        </div>

        <div>
          <p className="font-display text-lg font-bold text-cream">{t.footerVisit}</p>
          <p className="mt-3 flex gap-2.5"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" />{SITE.address.full}</p>
          <a href={SITE.mapsUrl} target="_blank" rel="noopener noreferrer" className={`ml-6.5 mt-1 inline-block text-gold underline underline-offset-4 ${link}`}>{t.directions}</a>
          <p className="mt-3 flex gap-2.5"><Phone className="mt-0.5 h-4 w-4 shrink-0 text-gold" /><a href={`tel:${SITE.phone.raw}`} className={link}>{SITE.phone.display}</a></p>
        </div>

        <div>
          <p className="font-display text-lg font-bold text-cream">{t.hours}</p>
          <p className="mt-3 flex gap-2.5"><Clock className="mt-0.5 h-4 w-4 shrink-0 text-gold" /><span>{t.daily}: {SITE.hours.opens}–{SITE.hours.closes}<br /><span className="text-cream/60">{t.kitchenUntil(SITE.hours.kitchenLast)}</span></span></p>
        </div>

        <div>
          <p className="font-display text-lg font-bold text-cream">{t.footerExplore}</p>
          <ul className="mt-3 space-y-1.5">
            <li><a href="#menu" className={link}>{t.nav.menu}</a></li>
            <li><a href="#space" className={link}>{t.nav.space}</a></li>
            <li><a href="#about" className={link}>{t.nav.about}</a></li>
            {socials.map(([k, s]) => (
              <li key={k}><a href={s.url} target="_blank" rel="noopener noreferrer" className={`capitalize ${link}`}>{k}</a></li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-t border-cream/10">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-5 flex flex-wrap items-center justify-between gap-3 text-xs text-cream/50">
          <p>© 2026 Gulango 7. {t.footerRights}</p>
          <div className="flex gap-5">
            <button type="button" onClick={onOpenPrivacy} className={link}>{t.privacyTitle}</button>
            {(pixelEnabled() || googleTagEnabled()) && <button type="button" onClick={onOpenCookies} className={link}>{t.cookieSettings}</button>}
          </div>
        </div>
      </div>
    </footer>
  );
}
