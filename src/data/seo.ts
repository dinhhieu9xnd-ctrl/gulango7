// Nội dung cho Google: tiêu đề, mô tả, dữ liệu có cấu trúc (schema.org).
import { SITE } from '../config/site';
import type { Lang } from './menu';

export const SITE_URL = SITE.url;

export const SEO: Record<Lang, { title: string; description: string; path: string; ogLocale: string }> = {
  en: {
    title: 'Gulango 7 – Goulash Soup & Lángos | Hungarian Restaurant in Budapest',
    description:
      'Traditional Hungarian restaurant on Rumbach Sebestyén utca, Budapest District VII: goulash soup, lángos, beef pörkölt, chicken paprikash and Hungarian wines. Open daily 11:00–22:30.',
    path: '/',
    ogLocale: 'en_US',
  },
  hu: {
    title: 'Gulango 7 – Gulyásleves & Lángos | Magyar étterem Budapesten',
    description:
      'Hagyományos magyar étterem a Rumbach Sebestyén utcában, Budapest VII. kerületében: gulyásleves, lángos, marhapörkölt, csirkepaprikás és magyar borok. Nyitva minden nap 11:00–22:30.',
    path: '/hu/',
    ogLocale: 'hu_HU',
  },
};

export function restaurantJsonLd(lang: Lang) {
  const sameAs = Object.values(SITE.social).filter((s) => s.enabled).map((s) => s.url);
  return {
    '@context': 'https://schema.org',
    '@type': 'Restaurant',
    '@id': `${SITE_URL}/#restaurant`,
    name: SITE.googleName,
    alternateName: SITE.name,
    url: `${SITE_URL}${SEO[lang].path}`,
    description: SEO[lang].description,
    image: [`${SITE_URL}/og-gulango7.jpg`],
    logo: `${SITE_URL}/logo.png`,
    telephone: SITE.phone.raw,
    email: SITE.email,
    address: {
      '@type': 'PostalAddress',
      streetAddress: SITE.address.street,
      addressLocality: SITE.address.city,
      postalCode: SITE.address.postalCode,
      addressCountry: SITE.address.country,
    },
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
        opens: SITE.hours.opens,
        closes: SITE.hours.closes,
      },
    ],
    servesCuisine: ['Hungarian'],
    priceRange: '$$',
    acceptsReservations: true,
    hasMenu: `${SITE_URL}${SEO[lang].path}#menu`,
    hasMap: SITE.mapsUrl,
    ...(sameAs.length ? { sameAs } : {}),
  };
}
