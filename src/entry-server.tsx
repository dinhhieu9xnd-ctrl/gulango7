// Chỉ dùng lúc build: viết sẵn HTML đầy đủ nội dung cho từng ngôn ngữ (tốt cho Google)
import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import App from './App';
import type { Lang } from './data/menu';

export { SEO, SITE_URL, restaurantJsonLd } from './data/seo';

export function render(lang: Lang): string {
  return renderToString(
    <StrictMode>
      <App initialLang={lang} />
    </StrictMode>,
  );
}
