import { useCallback, useState } from 'react';
import type React from 'react';
import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
import type { Lang } from '../data/menu';
import { UI } from '../data/i18n';
import { useModal } from '../lib/reveal';

type Key = 'room' | 'dining' | 'bar' | 'facade' | 'table';
const PHOTOS: { key: Key; src: string; w: number; h: number }[] = [
  { key: 'room', src: '/images/space-room.webp', w: 1200, h: 628 },
  { key: 'dining', src: '/images/space-dining.webp', w: 1200, h: 628 },
  { key: 'bar', src: '/images/space-bar.webp', w: 1200, h: 628 },
  { key: 'facade', src: '/images/space-facade.webp', w: 860, h: 628 },
  { key: 'table', src: '/images/space-table.webp', w: 900, h: 1125 },
];

// Ô ảnh — để ngoài Space để không bị tạo lại (mất hiệu ứng hiện dần) mỗi khi trang vẽ lại
function Tile({ i, className, t, onOpen }: { i: number; className: string; t: (typeof UI)[Lang]; onOpen: (i: number) => void }) {
  const p = PHOTOS[i];
  return (
    <button type="button" onClick={() => onOpen(i)} aria-label={`${t.openPhoto}: ${t.space[p.key]}`}
      className={`zoom-frame reveal group relative block rounded-xl bg-walnut-2 text-left ${className}`}
      style={{ '--d': `${i * 90}ms` } as React.CSSProperties}>
      <img src={p.src} alt={t.space[p.key]} width={p.w} height={p.h} loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
      <span className="absolute inset-0 bg-gradient-to-t from-walnut/85 via-walnut/10 to-transparent" />
      <span className="absolute bottom-2.5 left-3 right-3 sm:bottom-3 sm:left-4 sm:right-12 font-display text-sm sm:text-lg font-bold leading-tight text-cream line-clamp-2">{t.space[p.key]}</span>
      <span className="absolute bottom-3 right-3 rounded-full bg-cream/15 p-2 text-cream opacity-0 group-hover:opacity-100 transition-opacity"><Expand size={16} /></span>
    </button>
  );
}

// Không gian quán: 1 ảnh lớn + 4 ảnh nhỏ (giống mục Our Space của Mây và Gạo), bấm để xem lớn
export function Space({ lang }: { lang: Lang }) {
  const t = UI[lang];
  const [idx, setIdx] = useState<number | null>(null);
  const close = useCallback(() => setIdx(null), []);
  const step = useCallback((d: number) => setIdx((i) => (i === null ? i : (i + d + PHOTOS.length) % PHOTOS.length)), []);
  const onKey = useCallback((e: KeyboardEvent) => { if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); }, [step]);
  useModal(idx !== null, close, onKey);

  const cur = idx !== null ? PHOTOS[idx] : null;

  return (
    <section id="space" className="ceiling-glow py-16 sm:py-24 text-cream">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="reveal mx-auto max-w-2xl text-center">
          <h2 className="text-4xl sm:text-5xl font-extrabold text-cream">{t.spaceTitle}</h2>
          <p className="mt-4 text-lg text-cream/75">{t.spaceText}</p>
        </div>

        <div className="mt-12 grid gap-3 sm:gap-4 grid-cols-2 md:grid-cols-4 md:grid-rows-2 md:h-[34rem]">
          <Tile t={t} onOpen={setIdx} i={0} className="col-span-2 md:row-span-2 aspect-[16/10] md:aspect-auto" />
          <Tile t={t} onOpen={setIdx} i={1} className="aspect-[4/3] md:aspect-auto" />
          <Tile t={t} onOpen={setIdx} i={2} className="aspect-[4/3] md:aspect-auto" />
          <Tile t={t} onOpen={setIdx} i={3} className="aspect-[4/3] md:aspect-auto" />
          <Tile t={t} onOpen={setIdx} i={4} className="aspect-[4/3] md:aspect-auto" />
        </div>
      </div>

      {cur && (
        <div className="modal-bg fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/90 p-4" role="dialog" aria-modal="true" aria-label={t.space[cur.key]} onClick={close}>
          <button type="button" onClick={close} autoFocus aria-label={t.close} className="absolute right-4 top-4 rounded-full bg-cream/10 p-2.5 text-cream hover:bg-cream/20"><X size={22} /></button>
          <img key={cur.src} src={cur.src} alt={t.space[cur.key]} className="modal-card max-h-[78vh] max-w-full rounded-lg object-contain shadow-2xl" onClick={(e) => e.stopPropagation()} />
          <p className="mt-4 font-display text-xl text-cream">{t.space[cur.key]} <span className="ml-2 text-sm text-cream/50">{idx! + 1} / {PHOTOS.length}</span></p>
          <button type="button" onClick={(e) => { e.stopPropagation(); step(-1); }} aria-label={t.prevPhoto} className="absolute left-2 sm:left-6 top-1/2 -translate-y-1/2 rounded-full bg-cream/10 p-3 text-cream hover:bg-cream/20"><ChevronLeft size={26} /></button>
          <button type="button" onClick={(e) => { e.stopPropagation(); step(1); }} aria-label={t.nextPhoto} className="absolute right-2 sm:right-6 top-1/2 -translate-y-1/2 rounded-full bg-cream/10 p-3 text-cream hover:bg-cream/20"><ChevronRight size={26} /></button>
        </div>
      )}
    </section>
  );
}
