import { useEffect, useMemo, useRef, useState } from 'react';
import { CalendarX2, CheckCircle2, Mail, Phone } from 'lucide-react';
import type { Lang } from '../data/menu';
import { UI } from '../data/i18n';
import { BOOKING, SITE } from '../config/site';
import { bookableDates, formatDateLabel, slotsFor, isClosedDay, showHolidayNotice } from '../lib/booking';
import { trackEvent } from '../lib/metaPixel';
import { trackBookingConversion } from '../lib/googleTag';
import { track, isBlocked } from '../lib/quantri';
import { SectionHeading } from './Ornament';

interface Props { lang: Lang; onOpenPrivacy: () => void }

const emptyForm = { date: '', time: '', guests: 2, big: false, groupCount: '', name: '', email: '', phone: '', notes: '', consent: false };

export function Reservation({ lang, onOpenPrivacy }: Props) {
  const t = UI[lang];
  const f = t.form;
  const online = SITE.reservationEndpoint.trim() !== '';

  // Ngày giờ chỉ tính trên trình duyệt (tránh lệch giữa HTML dựng sẵn và trình duyệt)
  const [dates, setDates] = useState<string[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sending, setSending] = useState(false);
  const [serverError, setServerError] = useState('');
  const [done, setDone] = useState<{ id: string } | null>(null);
  const [holiday, setHoliday] = useState(false);

  useEffect(() => {
    const d = bookableDates();
    setDates(d);
    setHoliday(showHolidayNotice());
    const first = d.find((x) => slotsFor(x).length > 0) ?? d[0];
    setForm((p) => ({ ...p, date: first, time: slotsFor(first)[0] ?? '' }));
  }, []);

  const slots = useMemo(() => (form.date ? slotsFor(form.date) : []), [form.date]);

  const set = <K extends keyof typeof emptyForm>(k: K, v: (typeof emptyForm)[K]) => {
    setForm((p) => ({ ...p, [k]: v }));
    setErrors((e) => { const c = { ...e }; delete c[k as string]; return c; });
  };

  const pickDate = (d: string) => setForm((p) => ({ ...p, date: d, time: slotsFor(d)[0] ?? '' }));

  const minGroup = BOOKING.maxGuestsOnline + 1;
  const guestCount = form.big ? Number(form.groupCount) : form.guests;

  const closed = !!form.date && isClosedDay(form.date);

  const validate = () => {
    const e: Record<string, string> = {};
    if (closed) return false;
    if (form.big && !(Number.isInteger(guestCount) && guestCount >= minGroup && guestCount <= BOOKING.maxGuestsGroup)) {
      e.groupCount = f.errGuests(minGroup, BOOKING.maxGuestsGroup);
    }
    if (!form.time) e.time = f.errRequired;
    if (!form.name.trim()) e.name = f.errRequired;
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) e.email = f.errEmail;
    if (form.phone.replace(/[^\d]/g, '').length < 8) e.phone = f.errPhone;
    if (!form.consent) e.consent = f.errConsent;
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  // Đếm "mở form đặt bàn" lần đầu khách chạm vào form (gửi về trang quản trị chung)
  const opened = useRef(false);
  const trackOpen = () => { if (!opened.current) { opened.current = true; track('booking_open', { source: 'inline' }); } };

  const submit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    setServerError('');
    if (!validate()) return;
    if (isBlocked()) { setServerError(f.errServer); return; }
    setSending(true);
    try {
      const payload = {
        reservationDate: form.date,
        reservationTime: form.time,
        guests: guestCount,
        fullName: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        specialRequests: form.notes.trim(),
        language: lang,
        source: 'Website',
      };
      // text/plain để gửi thẳng tới Google Apps Script không bị chặn CORS
      const res = await fetch(SITE.reservationEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.success) throw new Error(data?.error || 'failed');
      trackEvent('Lead', { content_name: 'Table reservation', num_guests: guestCount });
      trackBookingConversion();
      track('booking_submit', { guests: guestCount });
      setDone({ id: data.bookingId || '' });
      setForm((p) => ({ ...emptyForm, date: p.date, time: slotsFor(p.date)[0] ?? '' }));
    } catch {
      setServerError(f.errServer);
    } finally {
      setSending(false);
    }
  };

  const field = 'mt-1 w-full rounded-lg border border-ink/20 bg-white px-3 py-2.5 text-ink focus:border-forest focus:outline-none focus:ring-2 focus:ring-forest/20 placeholder:text-ink/65';
  const label = 'block text-sm font-semibold text-ink/80';
  const err = (k: string) => errors[k] && <p className="mt-1 text-xs text-paprika">{errors[k]}</p>;

  return (
    <section id="reserve" className="folk-bg py-16 sm:py-20">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <div className="reveal"><SectionHeading eyebrow={t.reserveEyebrow} title={t.reserveTitle} /></div>
        <p className="-mt-4 mb-8 text-center text-ink/70">{t.reserveIntro(BOOKING.holdTableMinutes)}</p>

        {!online ? (
          <div className="rounded-2xl bg-cream border border-paprika/20 p-6 sm:p-8 text-center shadow-sm">
            <p className="text-ink/80">{f.offline}</p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <a href={`tel:${SITE.phone.raw}`} className="inline-flex items-center gap-2 rounded-full bg-paprika px-6 py-3 font-bold text-cream hover:bg-paprika-dark"><Phone size={18} /> {SITE.phone.display}</a>
              <a href={`mailto:${SITE.email}`} className="inline-flex items-center gap-2 rounded-full border-2 border-forest px-6 py-3 font-bold text-forest hover:bg-forest hover:text-cream"><Mail size={18} /> {SITE.email}</a>
            </div>
          </div>
        ) : (
          <form onSubmit={submit} onFocus={trackOpen} noValidate className="reveal rounded-2xl bg-paper border border-paprika/20 p-5 sm:p-8 shadow-[0_30px_50px_-30px_rgba(42,25,18,0.55)] space-y-5">
            {holiday && (
              <p className="rounded-xl border border-forest/25 bg-forest/5 px-4 py-3 text-sm text-ink/85">
                <span className="font-bold text-forest">{f.holidayTitle}</span> {f.holidayText}
              </p>
            )}
            <div>
              <span className={label}>{f.date}</span>
              <div className="mt-2 flex flex-wrap gap-2">
                {dates.map((d, i) => (
                  <button key={d} type="button" onClick={() => pickDate(d)} aria-pressed={form.date === d}
                    className={`rounded-lg px-3 py-2 text-sm font-semibold border ${form.date === d ? (isClosedDay(d) ? 'bg-ink/70 text-cream border-ink/70' : 'bg-forest text-cream border-forest') : isClosedDay(d) ? 'bg-white border-ink/15 text-ink/60' : 'bg-white border-ink/20 text-ink hover:border-forest'}`}>
                    {i === 0 ? f.today : i === 1 ? f.tomorrow : formatDateLabel(d, lang)}
                    {isClosedDay(d) && <span className="ml-1.5 text-xs font-normal">· {f.closedTag}</span>}
                  </button>
                ))}
              </div>
            </div>

            {closed ? (
              <div className="rounded-xl border border-paprika/25 bg-cream px-5 py-5 text-center">
                <CalendarX2 className="mx-auto text-paprika" size={28} aria-hidden="true" />
                <p className="mt-2 font-bold text-ink">{f.closedTitle(formatDateLabel(form.date, lang))}</p>
                <p className="mt-1 text-sm text-ink/75">{f.closedText}</p>
              </div>
            ) : (<>
            <div className="grid gap-5 sm:grid-cols-2">
              <label className={label}>{f.time}
                <select className={field} value={form.time} onChange={(e) => set('time', e.target.value)} disabled={slots.length === 0}>
                  {slots.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
                {slots.length === 0 && form.date && <p className="mt-1 text-xs text-paprika">{f.noSlots}</p>}
                {err('time')}
              </label>
              <div>
                <label className={label}>{f.guests}
                  <select className={field} value={form.big ? 'big' : String(form.guests)}
                    onChange={(e) => {
                      const v = e.target.value;
                      if (v === 'big') set('big', true);
                      else { set('big', false); set('guests', Number(v)); }
                    }}>
                    {Array.from({ length: BOOKING.maxGuestsOnline }, (_, i) => i + 1).map((n) => <option key={n} value={n}>{n}</option>)}
                    <option value="big">{f.moreGuests(BOOKING.maxGuestsOnline)}</option>
                  </select>
                </label>
                {form.big && (
                  <label className={`${label} mt-3`}>{f.groupCount}
                    <input type="number" inputMode="numeric" min={minGroup} max={BOOKING.maxGuestsGroup} className={field}
                      value={form.groupCount} onChange={(e) => set('groupCount', e.target.value)} placeholder={String(minGroup)} autoFocus />
                    {err('groupCount')}
                    <p className="mt-1 text-xs font-normal text-ink/70">{f.bigGroup} <a href={`tel:${SITE.phone.raw}`} className="font-semibold text-forest underline">{SITE.phone.display}</a></p>
                  </label>
                )}
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <label className={`${label} sm:col-span-2`}>{f.name}
                <input className={field} value={form.name} onChange={(e) => set('name', e.target.value)} autoComplete="name" />{err('name')}
              </label>
              <label className={label}>{f.email}
                <input type="email" className={field} value={form.email} onChange={(e) => set('email', e.target.value)} autoComplete="email" />{err('email')}
              </label>
              <label className={label}>{f.phone}
                <input type="tel" className={field} value={form.phone} onChange={(e) => set('phone', e.target.value)} autoComplete="tel" placeholder="+36 …" />{err('phone')}
              </label>
              <label className={`${label} sm:col-span-2`}>{f.notes}
                <textarea rows={3} className={field} value={form.notes} onChange={(e) => set('notes', e.target.value)} placeholder={f.notesPh} />
              </label>
            </div>

            <div>
              <label className="flex items-start gap-3 text-sm text-ink/80">
                <input type="checkbox" checked={form.consent} onChange={(e) => set('consent', e.target.checked)} className="mt-1 h-4 w-4 accent-forest" />
                <span>{f.consent} <button type="button" onClick={onOpenPrivacy} className="font-semibold text-forest underline">{f.privacy}</button></span>
              </label>
              {err('consent')}
            </div>

            </>)}

            {serverError && <p className="rounded-lg bg-paprika/10 px-4 py-3 text-sm text-paprika">{serverError}</p>}

            <button type="submit" disabled={sending || closed} className="btn-lift w-full rounded-full bg-paprika py-3.5 font-bold text-cream hover:bg-paprika-dark disabled:opacity-60">
              {sending ? f.sending : f.submit}
            </button>
          </form>
        )}
      </div>

      {done && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 p-4" role="dialog" aria-modal="true">
          <div className="w-full max-w-md rounded-2xl bg-cream p-7 text-center shadow-2xl">
            <CheckCircle2 className="mx-auto h-12 w-12 text-forest" />
            <h3 className="mt-3 text-2xl font-bold text-forest">{t.success.title}</h3>
            <p className="mt-2 text-ink/80">{t.success.text}</p>
            {done.id && <p className="mt-3 text-sm text-ink/70">{t.success.ref}: <strong>{done.id}</strong></p>}
            <button type="button" onClick={() => setDone(null)} className="mt-6 rounded-full bg-forest px-8 py-2.5 font-bold text-cream">{t.success.close}</button>
          </div>
        </div>
      )}
    </section>
  );
}
