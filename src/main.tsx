import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import App from './App';
import './index.css';
import { languageFromPath } from './lib/language';
import { initQuantri } from './lib/quantri';

initQuantri();

const rootEl = document.getElementById('root')!;
const app = (
  <StrictMode>
    <App initialLang={languageFromPath(window.location.pathname)} />
  </StrictMode>
);

// Trang đã được dựng sẵn lúc build; gắn vào HTML có sẵn thay vì vẽ lại
if (rootEl.hasChildNodes()) hydrateRoot(rootEl, app);
else createRoot(rootEl).render(app);
