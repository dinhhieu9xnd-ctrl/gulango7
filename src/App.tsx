import { useEffect, useState } from 'react';
import type { Lang } from './data/menu';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { Signature } from './components/Signature';
import { MenuSection } from './components/MenuSection';
import { About } from './components/About';
import { Reservation } from './components/Reservation';
import { Contact } from './components/Contact';
import { Footer } from './components/Footer';
import { Stories } from './components/Stories';
import { Space } from './components/Space';
import { useReveal } from './lib/reveal';
import { CookieBanner, MobileBar, PrivacyModal } from './components/Overlays';
import { applyLanguageToPage, getPreferredLanguage, saveLanguage } from './lib/language';
import { getConsent, initPixel, pixelEnabled, setConsent } from './lib/metaPixel';

export default function App({ initialLang = 'en' as Lang }: { initialLang?: Lang }) {
  const [lang, setLangState] = useState<Lang>(initialLang);
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [showCookieBanner, setShowCookieBanner] = useState(false);
  useReveal();

  const setLang = (l: Lang) => {
    setLangState(l);
    saveLanguage(l);
    applyLanguageToPage(l);
  };

  useEffect(() => {
    const preferred = getPreferredLanguage(initialLang);
    if (preferred !== initialLang) setLang(preferred);
    else applyLanguageToPage(initialLang);

    // Cookie/Pixel chỉ khi đã cấu hình mã Pixel
    if (pixelEnabled()) {
      const c = getConsent();
      if (c === 'granted') initPixel();
      if (c === null) setShowCookieBanner(true);
    }
  }, []);

  const chooseCookies = (accepted: boolean) => {
    setConsent(accepted ? 'granted' : 'denied');
    setShowCookieBanner(false);
  };

  return (
    <>
      <Header lang={lang} onLang={setLang} />
      <main>
        <Hero lang={lang} />
        <Signature lang={lang} />
        <Stories lang={lang} />
        <Space lang={lang} />
        <MenuSection lang={lang} />
        <About lang={lang} />
        <Reservation lang={lang} onOpenPrivacy={() => setPrivacyOpen(true)} />
        <Contact lang={lang} />
      </main>
      <Footer lang={lang} onOpenPrivacy={() => setPrivacyOpen(true)} onOpenCookies={() => setShowCookieBanner(true)} />
      <MobileBar lang={lang} />
      {privacyOpen && <PrivacyModal lang={lang} onClose={() => setPrivacyOpen(false)} />}
      {showCookieBanner && <CookieBanner lang={lang} onChoice={chooseCookies} />}
    </>
  );
}
