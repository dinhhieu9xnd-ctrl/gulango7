// Build step: write ready-made HTML for every language so search engines see the full page
// without running JavaScript. Runs after `vite build` (client) and the SSR build below.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const root = process.cwd();
const dist = path.join(root, 'dist');
const ssrEntry = path.join(root, 'dist-ssr', 'entry-server.js');

const { render, SEO, SITE_URL, restaurantJsonLd } = await import(pathToFileURL(ssrEntry).href);
const template = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
const langs = Object.keys(SEO);

const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

for (const lang of langs) {
  const seo = SEO[lang];
  const url = SITE_URL + seo.path;
  const alternates = langs
    .map((l) => `<link rel="alternate" hreflang="${SEO[l].hreflang || l}" href="${SITE_URL + SEO[l].path}" />`)
    .concat(`<link rel="alternate" hreflang="x-default" href="${SITE_URL}/" />`)
    .join('\n    ');

  let html = template
    .replace(/<html lang="[^"]*"/, `<html lang="${seo.hreflang || lang}"`)
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(seo.title)}</title>`)
    .replace(/<meta name="description" content="[^"]*"\s*\/?>/, `<meta name="description" content="${esc(seo.description)}" />`)
    .replace(/<link rel="canonical" href="[^"]*"\s*\/?>/, `<link rel="canonical" href="${url}" />\n    ${alternates}`)
    .replace(/<meta property="og:url" content="[^"]*"\s*\/?>/, `<meta property="og:url" content="${url}" />\n    <meta property="og:locale" content="${seo.ogLocale}" />`)
    .replace(/<meta property="og:title" content="[^"]*"\s*\/?>/, `<meta property="og:title" content="${esc(seo.title)}" />`)
    .replace(/<meta property="og:description" content="[^"]*"\s*\/?>/, `<meta property="og:description" content="${esc(seo.description)}" />`)
    .replace(/<meta name="twitter:title" content="[^"]*"\s*\/?>/, `<meta name="twitter:title" content="${esc(seo.title)}" />`)
    .replace(/<meta name="twitter:description" content="[^"]*"\s*\/?>/, `<meta name="twitter:description" content="${esc(seo.description)}" />`)
    .replace('</head>', `  <script type="application/ld+json">${JSON.stringify(restaurantJsonLd(lang)).replace(/</g, '\\u003c')}</script>\n  </head>`)
    .replace('<div id="root"></div>', `<div id="root">${render(lang)}</div>`);

  const outDir = path.join(dist, seo.path);
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'index.html'), html);
  console.log(`prerendered ${seo.path} (${lang})`);
}

// sitemap.xml with language alternates
const today = new Date().toISOString().slice(0, 10);
const urls = langs
  .map((lang) => {
    const links = langs
      .map((l) => `    <xhtml:link rel="alternate" hreflang="${SEO[l].hreflang || l}" href="${SITE_URL + SEO[l].path}"/>`)
      .join('\n');
    return `  <url>\n    <loc>${SITE_URL + SEO[lang].path}</loc>\n    <lastmod>${today}</lastmod>\n${links}\n  </url>`;
  })
  .join('\n');
fs.writeFileSync(
  path.join(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls}\n</urlset>\n`,
);
fs.writeFileSync(path.join(dist, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);
fs.rmSync(path.join(root, 'dist-ssr'), { recursive: true, force: true });
console.log('sitemap.xml + robots.txt written');
