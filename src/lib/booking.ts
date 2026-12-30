// Tính ngày/giờ đặt bàn theo giờ Budapest (giống quy tắc của Mây và Gạo)
import { BOOKING } from '../config/site';

const tz = BOOKING.timezone;

function budapestParts(d: Date) {
  const p = new Intl.DateTimeFormat('en-CA', {
    timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false,
  }).formatToParts(d);
  const get = (t: string) => p.find((x) => x.type === t)?.value ?? '00';
  return { date: `${get('year')}-${get('month')}-${get('day')}`, minutes: Number(get('hour')) % 24 * 60 + Number(get('minute')) };
}

// Danh sách ngày có thể đặt: hôm nay + tối đa maxAdvanceDays ngày
export function bookableDates(now = new Date()): string[] {
  const out: string[] = [];
  for (let i = 0; i <= BOOKING.maxAdvanceDays; i++) {
    out.push(budapestParts(new Date(now.getTime() + i * 86400000)).date);
  }
  return out;
}

// ── Lịch nghỉ lễ (giờ Budapest) ──
// Ngày nghỉ vẫn hiện trên form nhưng không nhận đặt; khách chọn vào sẽ thấy lời báo lịch sự.
export const CLOSED_DAYS: string[] = ['2027-01-01'];
// Dải thông báo trên form hiện tới hết ngày này
export const HOLIDAY_NOTICE_UNTIL = '2027-01-01';
export const isClosedDay = (date: string) => CLOSED_DAYS.includes(date);
export function showHolidayNotice(now = new Date()): boolean {
  return budapestParts(now).date <= HOLIDAY_NOTICE_UNTIL;
}

const toMin = (s: string) => { const [h, m] = s.split(':').map(Number); return h * 60 + m; };
const toStr = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;

// Các khung giờ trong ngày; hôm nay phải cách hiện tại ít nhất minAdvanceMinutes
export function slotsFor(date: string, now = new Date()): string[] {
  if (isClosedDay(date)) return [];
  const all: string[] = [];
  for (let m = toMin(BOOKING.slotStart); m <= toMin(BOOKING.slotEnd); m += BOOKING.slotMinutes) all.push(toStr(m));
  const cur = budapestParts(now);
  if (date !== cur.date) return all;
  return all.filter((s) => toMin(s) >= cur.minutes + BOOKING.minAdvanceMinutes);
}

export function formatDateLabel(iso: string, lang: 'en' | 'hu'): string {
  const [y, m, d] = iso.split('-').map(Number);
  return new Intl.DateTimeFormat(lang === 'hu' ? 'hu-HU' : 'en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' })
    .format(new Date(Date.UTC(y, m - 1, d)));
}
