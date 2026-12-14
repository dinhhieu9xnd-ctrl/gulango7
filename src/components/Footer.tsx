import type { Lang } from '../data/menu';
import { UI } from '../data/i18n';
import { SITE } from '../config/site';
import { pixelEnabled } from '../lib/metaPixel';

interface Props { lang: Lang; onOpenPrivacy: () => void; onOpenCookies: () => void }

export function Footer({ lang, onOpenPrivacy, onOpenCookies }: Props) {
  const t = UI[lang];
  const socials = Object.entries(SITE.social).filter(([, s]) => s.enabled);
  return (
    <footer className="bg-walnut text-cream/80 pb-24 md:pb-0 border-t border-gold/20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-10 flex flex-col md:flex-row gap-6 md:items-center md:justify-between text-sm">
        <div>
          <p className="font-display text-xl font-bold text-cream">Gulango 7</p>
          <p className="font-display italic text-gold">Gulyásleves &amp; Lángos</p>
          <p className="mt-2">{SITE.address.full}</p>
        </div>
        <div className="flex flex-wrap gap-x-5 gap-y-2">
          {socials.map(([k, s]) => (
            <a key={k} href={s.url} target="_blank" rel="noopener noreferrer" className="capitalize hover:text-gold">{k}</a>
          ))}
          <button type="button" onClick={onOpenPrivacy} className="hover:text-gold">{t.privacyTitle}</button>
          {pixelEnabled() && <button type="button" onClick={onOpenCookies} className="hover:text-gold">{t.cookieSettings}</button>}
        </div>
        <p className="text-xs text-cream/50">© 2026 Gulango 7. {t.footerRights}</p>
      </div>
    </footer>
  );
}
