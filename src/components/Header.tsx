import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { Lang } from '../data/menu';
import { UI } from '../data/i18n';

interface Props { lang: Lang; onLang: (l: Lang) => void }

export function Header({ lang, onLang }: Props) {
  const t = UI[lang];
  const [open, setOpen] = useState(false);
  const links = [
    { href: '#menu', label: t.nav.menu },
    { href: '#about', label: t.nav.about },
    { href: '#reserve', label: t.nav.reserve },
    { href: '#contact', label: t.nav.contact },
  ];

  const LangSwitch = () => (
    <div className="flex items-center rounded-full border border-forest/25 p-0.5 text-xs font-bold" role="group" aria-label="Language">
      {(['en', 'hu'] as Lang[]).map((l) => (
        <button
          key={l}
          type="button"
          onClick={() => onLang(l)}
          aria-pressed={lang === l}
          className={`px-2.5 py-1 rounded-full transition-colors ${lang === l ? 'bg-forest text-cream' : 'text-forest hover:bg-forest/10'}`}
        >
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  );

  return (
    <header className="sticky top-0 z-40 bg-cream/95 backdrop-blur border-b border-paprika/15">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <a href="#top" className="flex items-center gap-2.5 shrink-0" aria-label="Gulango 7">
          <img src="/logo.webp" alt="" width={40} height={40} className="h-10 w-10" />
          <span className="leading-tight">
            <span className="block font-display text-lg font-bold text-paprika">Gulango 7</span>
            <span className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-forest">Gulyásleves &amp; Lángos</span>
          </span>
        </a>

        <nav className="hidden md:flex items-center gap-7 text-sm font-semibold text-ink/80">
          {links.map((l) => (
            <a key={l.href} href={l.href} className="hover:text-paprika transition-colors">{l.label}</a>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          <LangSwitch />
          <a href="#reserve" className="rounded-full bg-paprika px-5 py-2 text-sm font-bold text-cream hover:bg-paprika-dark transition-colors">
            {t.reserveCta}
          </a>
        </div>

        <div className="md:hidden flex items-center gap-2">
          <LangSwitch />
          <button type="button" onClick={() => setOpen(!open)} aria-label="Menu" aria-expanded={open} className="p-2 text-forest">
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {open && (
        <nav className="md:hidden border-t border-paprika/15 bg-cream px-4 pb-4">
          {links.map((l) => (
            <a key={l.href} href={l.href} onClick={() => setOpen(false)} className="block py-3 font-semibold text-ink/85 border-b border-ink/5">{l.label}</a>
          ))}
        </nav>
      )}
    </header>
  );
}
