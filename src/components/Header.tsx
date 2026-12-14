import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { Lang } from '../data/menu';
import { UI } from '../data/i18n';

interface Props { lang: Lang; onLang: (l: Lang) => void }

export function Header({ lang, onLang }: Props) {
  const t = UI[lang];
  const [open, setOpen] = useState(false);
  const links = [
    { href: '#menu', label: t.nav.menu },
    { href: '#space', label: t.nav.space },
    { href: '#about', label: t.nav.about },
    { href: '#reserve', label: t.nav.reserve },
    { href: '#contact', label: t.nav.contact },
  ];

  const [scrolled, setScrolled] = useState(false);
  const [current, setCurrent] = useState('');
  useEffect(() => {
    const onScroll = () => { setScrolled(window.scrollY > 12); if (window.scrollY < 300) setCurrent(''); };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    // Đánh dấu mục đang xem trên thanh menu
    const ids = ['menu', 'space', 'about', 'reserve', 'contact'];
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting && window.scrollY >= 300) setCurrent('#' + e.target.id); }), { rootMargin: '-45% 0px -50% 0px' });
    ids.forEach((id) => { const el = document.getElementById(id); if (el) io.observe(el); });
    return () => { window.removeEventListener('scroll', onScroll); io.disconnect(); };
  }, []);

  const LangSwitch = () => (
    <div className="flex items-center rounded-full border border-cream/25 p-0.5 text-xs font-bold" role="group" aria-label="Language">
      {(['en', 'hu'] as Lang[]).map((l) => (
        <button
          key={l}
          type="button"
          onClick={() => onLang(l)}
          aria-pressed={lang === l}
          className={`px-2.5 py-1 rounded-full transition-colors ${lang === l ? 'bg-gold text-walnut' : 'text-cream/80 hover:bg-cream/10'}`}
        >
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  );

  return (
    <header className={`sticky top-0 z-40 bg-walnut/95 backdrop-blur border-b text-cream transition-[box-shadow,border-color] duration-300 ${scrolled ? 'border-gold/25 shadow-[0_10px_30px_-12px_rgba(0,0,0,0.7)]' : 'border-transparent'}`}>
      <div className="mx-auto max-w-6xl px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <a href="#top" className="flex items-center gap-2.5 shrink-0" aria-label="Gulango 7">
          <img src="/logo.webp" alt="" width={40} height={40} className="h-10 w-10" />
          <span className="leading-tight">
            <span className="block font-display text-xl font-extrabold text-cream">Gulango 7</span>
            <span className="block font-display text-sm italic text-gold">Gulyásleves &amp; Lángos</span>
          </span>
        </a>

        <nav className="hidden md:flex items-center gap-6 lg:gap-7 text-[0.95rem] font-medium text-cream/80">
          {links.map((l) => (
            <a key={l.href} href={l.href} aria-current={current === l.href ? 'true' : undefined} className={`nav-link transition-colors hover:text-gold ${current === l.href ? 'text-gold' : ''}`}>{l.label}</a>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          <LangSwitch />
          <a href="#reserve" className="btn-lift rounded-full bg-gold px-5 py-2 text-sm font-bold text-walnut hover:bg-cream">
            {t.reserveCta}
          </a>
        </div>

        <div className="md:hidden flex items-center gap-2">
          <LangSwitch />
          <button type="button" onClick={() => setOpen(!open)} aria-label="Menu" aria-expanded={open} className="p-2 text-cream">
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {open && (
        <nav className="md:hidden border-t border-gold/20 bg-walnut px-4 pb-4">
          {links.map((l) => (
            <a key={l.href} href={l.href} onClick={() => setOpen(false)} className="block py-3 font-medium text-cream/90 border-b border-cream/10">{l.label}</a>
          ))}
        </nav>
      )}
    </header>
  );
}
