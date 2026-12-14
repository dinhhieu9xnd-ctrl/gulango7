import { CalendarDays, MapPin, Phone, UtensilsCrossed } from 'lucide-react';
import type { Lang } from '../data/menu';
import { UI } from '../data/i18n';
import { SITE } from '../config/site';

// Chính sách quyền riêng tư — cùng nội dung như web Mây và Gạo
export function PrivacyModal({ lang, onClose }: { lang: Lang; onClose: () => void }) {
  const t = UI[lang];
  const hu = lang === 'hu';
  return (
    <div className="modal-bg fixed inset-0 z-50 flex items-center justify-center bg-ink/60 p-4" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="modal-card max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-cream p-6 sm:p-8 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <h3 className="text-2xl font-bold text-forest">{t.privacyTitle}</h3>
        <div className="mt-4 space-y-3 text-sm leading-relaxed text-ink/80">
          {hu ? (
            <>
              <p><strong>Gulango 7</strong> ({SITE.address.full}) tiszteletben tartja látogatói és vendégei személyes adatainak védelmét.</p>
              <h4 className="pt-2 font-bold text-forest">1. Az adatkezelés célja</h4>
              <p>Az online asztalfoglalási űrlapon megadott adatokat (név, e-mail, telefonszám, foglalási adatok) kizárólag az asztalfoglalási kérelmek feldolgozására, kapcsolatfelvételre és a visszajelzés elküldésére használjuk fel. A látogatás utáni napon egyszer küldhetünk egy rövid e-mailt, amelyben véleményét kérjük; erre nem kell válaszolnia.</p>
              <h4 className="pt-2 font-bold text-forest">2. Az adatok tárolása és biztonsága</h4>
              <p>Személyes adatait biztonságosan tároljuk, és harmadik félnek nem adjuk át, kivéve ha azt törvényi kötelezettség írja elő.</p>
              <h4 className="pt-2 font-bold text-forest">3. Az Ön jogai</h4>
              <p>Bármikor kérheti személyes adatainak helyesbítését, törlését vagy a kezelésükre vonatkozó tájékoztatást a <strong>{SITE.email}</strong> e-mail címen.</p>
              <h4 className="pt-2 font-bold text-forest">4. Sütik és hirdetésmérés</h4>
              <p>A Google Ads segítségével mérjük, hogy hirdetéseink után hányan foglalnak asztalt. Hirdetési sütiket csak az Ön hozzájárulásával használunk; ha elutasítja, a Google csak sütik nélküli, névtelen jelzéseket kap. Döntését bármikor megváltoztathatja az oldal alján a „Süti beállítások” linkre kattintva.</p>
            </>
          ) : (
            <>
              <p><strong>Gulango 7</strong> ({SITE.address.full}) respects the privacy of our visitors and guests.</p>
              <h4 className="pt-2 font-bold text-forest">1. Purpose of data collection</h4>
              <p>The information provided in our online reservation form (name, email, phone number, booking details) is used solely to process reservation requests, manage seating and communicate booking status with you. The day after your visit we may send you one short email asking for your feedback; you don’t need to reply to it.</p>
              <h4 className="pt-2 font-bold text-forest">2. Data storage & security</h4>
              <p>Your personal information is stored securely and is never shared with third parties, except as required by applicable law.</p>
              <h4 className="pt-2 font-bold text-forest">3. Your rights</h4>
              <p>You may request access to, correction of, or deletion of your personal data at any time by contacting us at <strong>{SITE.email}</strong>.</p>
              <h4 className="pt-2 font-bold text-forest">4. Cookies & ad measurement</h4>
              <p>We use Google Ads to measure how many table reservations come from our ads. Advertising cookies are only used with your consent; if you decline, Google receives only anonymous signals without cookies. You can change your choice at any time via “Cookie settings” at the bottom of the page.</p>
            </>
          )}
        </div>
        <div className="mt-6 text-right">
          <button type="button" onClick={onClose} className="rounded-full bg-forest px-6 py-2 text-sm font-bold text-cream">{t.close}</button>
        </div>
      </div>
    </div>
  );
}

// Thanh cookie — chỉ hiện khi web có gắn Meta Pixel hoặc thẻ Google Ads
export function CookieBanner({ lang, onChoice }: { lang: Lang; onChoice: (accepted: boolean) => void }) {
  const t = UI[lang];
  return (
    <div className="fixed inset-x-0 bottom-16 md:bottom-0 z-40 p-3" role="dialog" aria-live="polite">
      <div className="mx-auto max-w-3xl rounded-2xl border border-paprika/20 bg-cream px-4 py-3 shadow-2xl flex flex-col sm:flex-row sm:items-center gap-3">
        <p className="flex-1 text-sm text-ink/80">{t.cookieText}</p>
        <div className="flex gap-2">
          <button type="button" onClick={() => onChoice(false)} className="flex-1 sm:flex-none rounded-full border border-forest/30 px-4 py-2 text-xs font-bold uppercase text-forest">{t.decline}</button>
          <button type="button" onClick={() => onChoice(true)} className="flex-1 sm:flex-none rounded-full bg-forest px-4 py-2 text-xs font-bold uppercase text-cream">{t.accept}</button>
        </div>
      </div>
    </div>
  );
}

// Thanh nút nhanh trên điện thoại: Đặt bàn · Thực đơn · Bản đồ · Gọi
export function MobileBar({ lang }: { lang: Lang }) {
  const t = UI[lang];
  const item = 'flex flex-col items-center justify-center gap-0.5 text-[11px] font-bold';
  return (
    <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 grid grid-cols-4 h-16 bg-cream border-t border-paprika/20 shadow-[0_-4px_16px_rgba(0,0,0,0.06)]">
      <a href="#reserve" className={`${item} bg-paprika text-cream`}><CalendarDays size={20} />{t.nav.reserve}</a>
      <a href="#menu" className={`${item} text-forest`}><UtensilsCrossed size={20} />{t.nav.menu}</a>
      <a href={SITE.mapsUrl} target="_blank" rel="noopener noreferrer" className={`${item} text-forest`}><MapPin size={20} />{t.nav.map}</a>
      <a href={`tel:${SITE.phone.raw}`} className={`${item} text-forest`}><Phone size={20} />{t.call}</a>
    </nav>
  );
}
