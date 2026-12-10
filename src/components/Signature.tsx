import type { Lang } from '../data/menu';
import { MENU, formatPrice } from '../data/menu';
import { UI } from '../data/i18n';
import { SectionHeading } from './Ornament';

// Các món nổi bật (đánh dấu signature trong menu.ts)
export function Signature({ lang }: { lang: Lang }) {
  const t = UI[lang];
  const items = MENU.flatMap((c) => c.groups.flatMap((g) => g.items)).filter((i) => i.signature);
  return (
    <section className="bg-forest py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading eyebrow={t.signatureEyebrow} title={t.signatureTitle} light />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {items.map((i) => (
            <article key={i.id} className="rounded-xl bg-cream p-5 flex flex-col border-t-4 border-paprika">
              <h3 className="text-lg font-bold leading-snug text-paprika">{i.name[lang]}</h3>
              {i.desc && <p className="mt-2 text-sm text-ink/75 flex-1">{i.desc[lang]}</p>}
              <p className="mt-4 font-display text-xl font-bold text-forest">{formatPrice(i.price, lang)}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
