/**
 * Gulango 7 — cho trang quản trị chung (quantri-hieu.vercel.app) đọc danh sách đặt bàn.
 * Giống file QuanTri của Mây và Gạo: chỉ ĐỌC Sheet, không sửa gì.
 *
 * Trang quản trị gọi:  <URL Web App>?key=...&from=YYYY-MM-DD&to=YYYY-MM-DD
 *  - key  : phải trùng thuộc tính QUANTRI_KEY (Cài đặt dự án → Thuộc tính tập lệnh)
 *  - from : ngày bắt đầu (tính cả ngày này)
 *  - to   : ngày kết thúc (KHÔNG tính ngày này)
 * Trả về: { ok: true, rows: [{ id, date, time, guests, name, email, phone, note, status, lang, created }] }
 */
function doGet(e) {
  const p = (e && e.parameter) || {};
  const want = PropertiesService.getScriptProperties().getProperty('QUANTRI_KEY');
  if (!want || p.key !== want) return json({ ok: false, error: 'Sai khóa QUANTRI_KEY (kiểm tra Thuộc tính tập lệnh của Gulango 7)' });

  const isDay = (s) => /^\d{4}-\d\d-\d\d$/.test(s || '');
  const from = isDay(p.from) ? p.from : '0000-00-00';
  const to = isDay(p.to) ? p.to : '9999-99-99';

  const sh = getSheet();
  const last = sh.getLastRow();
  if (last < 2) return json({ ok: true, rows: [] });

  const tz = SpreadsheetApp.openById(SPREADSHEET_ID).getSpreadsheetTimeZone();
  const values = sh.getRange(2, 1, last - 1, HEADERS.length).getValues();
  const rows = [];
  for (const r of values) {
    if (!r[COL.id - 1]) continue;
    const date = fmt(r[COL.date - 1], tz, 'yyyy-MM-dd');
    if (date < from || date >= to) continue;
    rows.push({
      id: String(r[COL.id - 1]),
      date: date,
      time: fmt(r[COL.time - 1], tz, 'HH:mm'),
      guests: r[COL.guests - 1],
      name: String(r[COL.name - 1]),
      email: String(r[COL.email - 1]),
      phone: String(r[COL.phone - 1]),
      note: String(r[8] || ''),          // cột "Requests"
      lang: String(r[COL.lang - 1]),
      status: String(r[COL.status - 1] || 'Pending'),
      by: String(r[COL.by - 1] || ''),
      created: fmt(r[1], tz, "yyyy-MM-dd'T'HH:mm"),
    });
  }
  rows.sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  return json({ ok: true, rows: rows });
}
