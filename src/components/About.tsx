import type { Lang } from '../data/menu';
import { UI } from '../data/i18n';
import { SectionHeading } from './Ornament';

export function About({ lang }: { lang: Lang }) {
  const t = UI[lang];
  return (
    <section id="about" className="bg-parchment py-16 sm:py-20">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 text-center">
        <SectionHeading eyebrow={t.aboutEyebrow} title={t.aboutTitle} />
        <p className="text-lg leading-relaxed text-ink/80">{t.aboutText1}</p>
        <p className="mt-4 text-lg leading-relaxed text-ink/80">{t.aboutText2}</p>
      </div>
    </section>
  );
}
