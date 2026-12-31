/**
 * Gulango 7 — nhận đặt bàn từ website (giống Mây/Gạo)
 * - Ghi mỗi lượt đặt vào sheet "Reservations" (Status = Pending)
 * - Gửi Telegram cho quán, có nút ✅ Xác nhận / ❌ Từ chối
 * - Gửi email "đã nhận yêu cầu" cho khách; khi quán bấm nút → cập nhật Sheet + gửi email kết quả cho khách
 * - Email báo cho quán (gulangorestaurant@gmail.com) giữ lại làm bản lưu dự phòng
 * - Sáng hôm sau ngày đặt bàn (đã ✅ xác nhận): gửi 1 email cảm ơn + link đánh giá Google (sendReviewRequests, chạy hằng ngày)
 *
 * Bí mật: TELEGRAM_BOT_TOKEN lưu trong Cài đặt dự án → Thuộc tính tập lệnh (KHÔNG ghi vào code).
 * TELEGRAM_CHAT_ID do hàm setupTelegram() tự tìm và lưu.
 * Cách cài: xem HUONG-DAN.md
 */
const RESTAURANT_EMAIL = 'gulangorestaurant@gmail.com';
const RESTAURANT_PHONE = '+36 30 699 9099';
const SHEET_NAME = 'Reservations';
// Google Sheet "Gulango 7 – Reservations" (tài khoản gulangorestaurant@gmail.com)
const SPREADSHEET_ID = '1HobJXznmhZEmoi5doCFwUeJ3tN9gJjjlopK-d9dIsD8';
// URL Web App đang dùng trên website (Telegram gửi nút bấm về đây)
const WEBAPP_URL = 'https://script.google.com/macros/s/AKfycbzuzfkuykVWCOsuU7T7owd_uH4djoi3FeStUFYtJKeZwntjDeBvyLflNbKqF2cbWx-LIQ/exec';
const TZ = 'Europe/Budapest';
const HEADERS = ['Booking ID', 'Created', 'Date', 'Time', 'Guests', 'Name', 'Email', 'Phone', 'Requests', 'Language', 'Source', 'Status', 'Handled by', 'Handled at', 'Review email'];
const COL = { id: 1, date: 3, time: 4, guests: 5, name: 6, email: 7, phone: 8, lang: 10, status: 12, by: 13, at: 14, review: 15 };
// Link mở thẳng ô viết đánh giá Google của Gulango 7 (lấy từ Google Business Profile → Yêu cầu đánh giá)
const REVIEW_URL = 'https://g.page/r/CUNEmPgeyROZEBM/review';
const REVIEW_HOUR = 10;         // giờ Budapest gửi email xin đánh giá mỗi sáng
const REVIEW_DEDUPE_DAYS = 30;  // khách quen: mỗi email tối đa 1 lần / 30 ngày

// ───────────── Cài đặt (chạy tay trong trình biên tập) ─────────────

// Chạy 1 lần để cấp quyền (Sheet + Gmail + gọi Telegram)
function authorize() {
  SpreadsheetApp.openById(SPREADSHEET_ID).getName();
  MailApp.getRemainingDailyQuota();
  UrlFetchApp.fetch('https://api.telegram.org', { muteHttpExceptions: true });
}

/**
 * Chạy sau khi: (1) đã lưu TELEGRAM_BOT_TOKEN trong Thuộc tính tập lệnh,
 * (2) đã thêm bot vào nhóm Telegram và nhắn 1 tin bất kỳ trong nhóm.
 * Hàm sẽ: tìm chat ID của nhóm → lưu lại → gửi tin thử → nối webhook về Web App.
 */
function setupTelegram() {
  const props = PropertiesService.getScriptProperties();
  if (!props.getProperty('TELEGRAM_BOT_TOKEN')) throw new Error('Chưa có TELEGRAM_BOT_TOKEN trong Thuộc tính tập lệnh');

  tg('deleteWebhook', {});
  let chatId = props.getProperty('TELEGRAM_CHAT_ID');
  if (!chatId) {
    const res = tg('getUpdates', {});
    const chats = (res.result || [])
      .map(u => (u.message || u.my_chat_member || u.channel_post || {}).chat)
      .filter(c => c && (c.type === 'group' || c.type === 'supergroup'));
    if (!chats.length) throw new Error('Chưa thấy nhóm nào. Thêm bot vào nhóm, nhắn 1 tin trong nhóm rồi chạy lại.');
    const chat = chats[chats.length - 1];
    chatId = String(chat.id);
    props.setProperty('TELEGRAM_CHAT_ID', chatId);
    Logger.log('Đã lưu nhóm: ' + chat.title + ' (' + chatId + ')');
  }

  const sent = tg('sendMessage', { chat_id: chatId, text: '✅ Gulango 7 đã kết nối Telegram. Đặt bàn mới từ website sẽ báo vào đây.' });
  Logger.log('Tin thử: ' + (sent.ok ? 'OK' : JSON.stringify(sent)));

  const hook = tg('setWebhook', { url: WEBAPP_URL, allowed_updates: ['callback_query'], drop_pending_updates: true });
  Logger.log('Webhook: ' + (hook.ok ? 'OK' : JSON.stringify(hook)));
}

// ───────────── Web App ─────────────

function doPost(e) {
  try {
    const d = JSON.parse(e.postData.contents);

    // Telegram: quán bấm nút Xác nhận / Từ chối
    if (d.update_id !== undefined) {
      if (d.callback_query) handleCallback(d.callback_query);
      return json({ ok: true });
    }

    // Website: khách đặt bàn
    const required = ['reservationDate', 'reservationTime', 'guests', 'fullName', 'email', 'phone'];
    for (const k of required) {
      if (d[k] === undefined || String(d[k]).trim() === '') return json({ success: false, error: 'Missing ' + k });
    }
    const guests = Number(d.guests);
    if (!(Number.isInteger(guests) && guests >= 1 && guests <= 100)) return json({ success: false, error: 'Invalid guests' });

    const id = 'G7-' + Utilities.formatDate(new Date(), TZ, 'yyMMdd') + '-' + Math.floor(1000 + Math.random() * 9000);
    const lang = d.language === 'hu' ? 'HU' : 'EN';
    getSheet().appendRow([
      id, new Date(), clean(d.reservationDate), clean(d.reservationTime), guests,
      clean(d.fullName), clean(d.email), clean(d.phone), clean(d.specialRequests || ''),
      lang, clean(d.source || 'Website'), 'Pending', '', '', '',
    ]);

    try { sendTelegram(id, d, guests); } catch (err) { console.error('Telegram: ' + err); }
    try { notifyRestaurant(id, d, guests); } catch (err) { console.error('Email quán: ' + err); }
    confirmGuest(id, d, guests);
    return json({ success: true, bookingId: id, status: 'Pending' });
  } catch (err) {
    return json({ success: false, error: String(err) });
  }
}

// ───────────── Telegram ─────────────

function sendTelegram(id, d, guests) {
  const chatId = PropertiesService.getScriptProperties().getProperty('TELEGRAM_CHAT_ID');
  if (!chatId) return;
  const text = [
    '🔔 ĐẶT BÀN MỚI – GULANGO 7',
    '',
    ...dgBlock_(id),
    '🆔 ' + id,
    '📅 ' + d.reservationDate + '  🕐 ' + d.reservationTime,
    '👥 ' + guests + ' khách' + (guests > 10 ? '  ⚠️ NHÓM LỚN – kiểm tra chỗ trước khi xác nhận' : ''),
    '👤 ' + d.fullName,
    '📞 ' + d.phone,
    '✉️ ' + d.email,
    ...noteLines(d.specialRequests),
    '🌐 ' + (d.language === 'hu' ? 'Tiếng Hungary' : 'Tiếng Anh'),
  ].join('\n');
  tg('sendMessage', {
    chat_id: chatId,
    text: text,
    reply_markup: { inline_keyboard: [[
      { text: '✅ Xác nhận', callback_data: 'ok|' + id },
      { text: '❌ Từ chối', callback_data: 'no|' + id },
    ]] },
  });
}

// Dòng cảnh báo đổi giờ / khách quay lại (phần ĐỔI GIỜ cuối file), kèm 1 dòng trống nếu có
function dgBlock_(id) {
  const l = dgTelegramLines_(id);
  return l.length ? l.concat(['']) : [];
}

// Ghi chú của khách: giữ bản gốc + thêm bản dịch tiếng Việt (Google Dịch)
function noteLines(note) {
  note = String(note || '').trim();
  if (!note) return ['💬 -'];
  const out = ['💬 ' + note];
  try {
    const vi = String(LanguageApp.translate(note, '', 'vi') || '').trim();
    if (vi && vi.toLowerCase() !== note.toLowerCase()) out.push('🇻🇳 Dịch: ' + vi);
  } catch (err) {}
  return out;
}

function handleCallback(cq) {
  const chatId = PropertiesService.getScriptProperties().getProperty('TELEGRAM_CHAT_ID');
  const msg = cq.message || {};
  if (!msg.chat || String(msg.chat.id) !== String(chatId)) {
    tg('answerCallbackQuery', { callback_query_id: cq.id, text: 'Không có quyền' });
    return;
  }
  const parts = String(cq.data || '').split('|');
  const action = parts[0];
  const id = parts[1];

  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const sheet = getSheet();
    const last = sheet.getLastRow();
    const ids = last > 1 ? sheet.getRange(2, COL.id, last - 1, 1).getValues() : [];
    const idx = ids.findIndex(r => r[0] === id);
    if (idx < 0) {
      tg('answerCallbackQuery', { callback_query_id: cq.id, text: 'Không tìm thấy ' + id });
      return;
    }
    const rowNum = idx + 2;
    const row = sheet.getRange(rowNum, 1, 1, HEADERS.length).getValues()[0];
    const current = row[COL.status - 1];

    if (current !== 'Pending') {
      tg('answerCallbackQuery', { callback_query_id: cq.id, text: 'Đã xử lý trước đó: ' + current });
      tg('editMessageReplyMarkup', { chat_id: msg.chat.id, message_id: msg.message_id, reply_markup: { inline_keyboard: [] } });
      return;
    }

    const status = action === 'ok' ? 'Confirmed' : 'Declined';
    const who = [cq.from.first_name, cq.from.last_name].filter(Boolean).join(' ') || cq.from.username || 'Telegram';
    const now = new Date();
    sheet.getRange(rowNum, COL.status, 1, 3).setValues([[status, who, now]]);

    const tz = SpreadsheetApp.openById(SPREADSHEET_ID).getSpreadsheetTimeZone();
    const booking = {
      id: id,
      date: fmt(row[COL.date - 1], tz, 'yyyy-MM-dd'),
      time: fmt(row[COL.time - 1], tz, 'HH:mm'),
      guests: row[COL.guests - 1],
      name: row[COL.name - 1],
      email: row[COL.email - 1],
      hu: row[COL.lang - 1] === 'HU',
    };
    let mailNote = '';
    // Đổi giờ (phần ĐỔI GIỜ cuối file): xác nhận đơn mới → tự hủy đơn cũ cùng ngày, gửi 1 email gộp
    let dg = null;
    try { dg = dgOnDecision_(id, status); } catch (err) { console.error('DoiGio: ' + err); }
    try { if (dg) dgSendEmail_(dg); else sendFinalEmail(booking, status); } catch (err) { mailNote = ' (⚠️ không gửi được email cho khách)'; }
    if (dg) mailNote += dg.tgNote;

    const stamp = Utilities.formatDate(now, TZ, 'HH:mm dd/MM');
    const footer = status === 'Confirmed' ? '✅ ĐÃ XÁC NHẬN' : '❌ ĐÃ TỪ CHỐI';
    tg('editMessageText', {
      chat_id: msg.chat.id,
      message_id: msg.message_id,
      text: (msg.text || id) + '\n\n' + footer + ' – ' + who + ' – ' + stamp + mailNote,
    });
    tg('answerCallbackQuery', { callback_query_id: cq.id, text: footer + mailNote });
  } finally {
    lock.releaseLock();
  }
}

function tg(method, payload) {
  const token = PropertiesService.getScriptProperties().getProperty('TELEGRAM_BOT_TOKEN');
  const res = UrlFetchApp.fetch('https://api.telegram.org/bot' + token + '/' + method, {
    method: 'post',
    contentType: 'application/json',
    payload: JSON.stringify(payload),
    muteHttpExceptions: true,
  });
  try { return JSON.parse(res.getContentText()); } catch (e) { return { ok: false }; }
}

// ───────────── Sheet ─────────────

function getSheet() {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAME);
    sh.setFrozenRows(1);
  }
  // Giữ ngày/giờ dạng chữ để Sheet không tự đổi định dạng
  sh.getRange('C:D').setNumberFormat('@');
  if (sh.getLastColumn() < HEADERS.length || sh.getRange(1, 1).getValue() !== HEADERS[0]) {
    sh.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
  }
  return sh;
}

// ───────────── Email ─────────────

function notifyRestaurant(id, d, guests) {
  const body = [
    'Új foglalás / New reservation: ' + id,
    '',
    'Dátum / Date: ' + d.reservationDate + '  ' + d.reservationTime,
    'Vendégek / Guests: ' + guests,
    'Név / Name: ' + d.fullName,
    'Telefon / Phone: ' + d.phone,
    'E-mail: ' + d.email,
    'Kérés / Requests: ' + (d.specialRequests || '-'),
    'Nyelv / Language: ' + (d.language || 'en'),
  ].join('\n');
  MailApp.sendEmail({ to: RESTAURANT_EMAIL, subject: 'Gulango 7 – ' + d.reservationDate + ' ' + d.reservationTime + ' – ' + guests + ' fő – ' + d.fullName, body: body, replyTo: d.email });
}

function signature() {
  return '\n\nGulango 7 – Gulyásleves & Lángos\nRumbach Sebestyén u. 7, 1075 Budapest\n' + RESTAURANT_PHONE;
}

// Email ngay khi khách gửi: đã nhận yêu cầu, chờ xác nhận
function confirmGuest(id, d, guests) {
  const hu = d.language === 'hu';
  const subject = hu ? 'Gulango 7 – Foglalási kérését megkaptuk' : 'Gulango 7 – We received your reservation request';
  const body = hu
    ? 'Kedves ' + d.fullName + '!\n\nKöszönjük foglalási kérését: ' + d.reservationDate + ', ' + d.reservationTime + ', ' + guests + ' fő.\nHamarosan visszaigazoljuk e-mailben.\n\nFoglalási azonosító: ' + id + signature()
    : 'Dear ' + d.fullName + ',\n\nThank you for your reservation request: ' + d.reservationDate + ', ' + d.reservationTime + ', ' + guests + ' guests.\nWe will confirm it by email shortly.\n\nBooking reference: ' + id + signature();
  try { MailApp.sendEmail({ to: d.email, subject: subject, body: body, replyTo: RESTAURANT_EMAIL, name: 'Gulango 7' }); } catch (e) { /* email khách sai thì bỏ qua */ }
}

// Email sau khi quán bấm nút trên Telegram
function sendFinalEmail(b, status) {
  const ok = status === 'Confirmed';
  let subject, body;
  if (b.hu) {
    subject = ok ? 'Gulango 7 – Foglalását visszaigazoltuk' : 'Gulango 7 – Foglalási kérése';
    body = ok
      ? 'Kedves ' + b.name + '!\n\nFoglalását visszaigazoltuk: ' + b.date + ', ' + b.time + ', ' + b.guests + ' fő.\nAz asztalt a foglalási időponttól 20 percig tartjuk.\nHa módosítana vagy lemondaná, kérjük, válaszoljon erre az e-mailre vagy hívjon minket.\n\nFoglalási azonosító: ' + b.id + '\n\nVárjuk szeretettel!' + signature()
      : 'Kedves ' + b.name + '!\n\nSajnos a kért időpontra (' + b.date + ', ' + b.time + ', ' + b.guests + ' fő) nem tudunk asztalt biztosítani.\nHívjon minket a ' + RESTAURANT_PHONE + ' számon, és szívesen keresünk másik időpontot.\n\nFoglalási azonosító: ' + b.id + signature();
  } else {
    subject = ok ? 'Gulango 7 – Your reservation is confirmed' : 'Gulango 7 – About your reservation request';
    body = ok
      ? 'Dear ' + b.name + ',\n\nYour reservation is confirmed: ' + b.date + ', ' + b.time + ', ' + b.guests + ' guests.\nWe hold the table for 20 minutes after the booking time.\nTo change or cancel, simply reply to this email or give us a call.\n\nBooking reference: ' + b.id + '\n\nSee you soon!' + signature()
      : 'Dear ' + b.name + ',\n\nUnfortunately we cannot offer a table for your requested time (' + b.date + ', ' + b.time + ', ' + b.guests + ' guests).\nPlease call us on ' + RESTAURANT_PHONE + ' and we will gladly find another time for you.\n\nBooking reference: ' + b.id + signature();
  }
  MailApp.sendEmail({ to: b.email, subject: subject, body: body, replyTo: RESTAURANT_EMAIL, name: 'Gulango 7' });
}

// ───────────── Xin đánh giá Google sau bữa ăn ─────────────

// Chạy 1 lần trong trình biên tập: tạo lịch chạy sendReviewRequests mỗi sáng lúc REVIEW_HOUR giờ Budapest
function setupReviewTrigger() {
  ScriptApp.getProjectTriggers()
    .filter((t) => t.getHandlerFunction() === 'sendReviewRequests')
    .forEach((t) => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('sendReviewRequests').timeBased().everyDays(1).atHour(REVIEW_HOUR).inTimezone(TZ).create();
  getSheet();
  console.log('Đã đặt lịch gửi email xin đánh giá mỗi ngày lúc ' + REVIEW_HOUR + ':00 (Budapest).');
}

// Khách có lượt đặt bàn HÔM QUA đã được ✅ xác nhận → 1 email cảm ơn kèm link đánh giá.
// Ghi thời điểm gửi vào cột "Review email" để không gửi lại; cùng một email chỉ nhận 1 lần trong REVIEW_DEDUPE_DAYS ngày.
function sendReviewRequests() {
  const sheet = getSheet();
  const last = sheet.getLastRow();
  if (last < 2) return;
  const rows = sheet.getRange(2, 1, last - 1, HEADERS.length).getValues();
  const now = new Date();
  const yesterday = Utilities.formatDate(new Date(now.getTime() - 86400000), TZ, 'yyyy-MM-dd');
  const cutoff = now.getTime() - REVIEW_DEDUPE_DAYS * 86400000;

  // Email đã nhận thư xin đánh giá gần đây
  const recent = new Set();
  rows.forEach((r) => {
    const sent = r[COL.review - 1];
    if (sent instanceof Date && sent.getTime() >= cutoff) recent.add(String(r[COL.email - 1]).trim().toLowerCase());
  });

  let sentCount = 0;
  rows.forEach((r, i) => {
    if (r[COL.status - 1] !== 'Confirmed') return;
    if (fmt(r[COL.date - 1], TZ, 'yyyy-MM-dd') !== yesterday) return;
    if (r[COL.review - 1] !== '') return;
    const email = String(r[COL.email - 1]).trim();
    const cell = sheet.getRange(i + 2, COL.review);
    if (recent.has(email.toLowerCase())) { cell.setValue('skipped (sent < ' + REVIEW_DEDUPE_DAYS + 'd)'); return; }
    try {
      sendReviewEmail({ name: r[COL.name - 1], email: email, hu: r[COL.lang - 1] === 'HU' });
      cell.setValue(new Date());
      recent.add(email.toLowerCase());
      sentCount++;
    } catch (err) {
      cell.setValue('error: ' + String(err).slice(0, 80));
    }
  });
  console.log('Đã gửi ' + sentCount + ' email xin đánh giá cho ngày ' + yesterday);
}

function sendReviewEmail(b) {
  const esc = (v) => String(v).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const t = b.hu ? {
    subject: 'Köszönjük, hogy a Gulango 7-et választotta',
    hello: 'Kedves ' + b.name + '!',
    p1: 'Köszönjük, hogy tegnap nálunk járt. Decemberben nyitottunk, és minden értékelés segít, hogy mások is ránk találjanak.',
    p2: 'Ha van egy perce, örülnénk, ha megírná a Google-ön, milyen volt:',
    button: 'Értékelés írása',
    p3: 'Ha valami nem volt rendben, egyszerűen válaszoljon erre az e-mailre – közvetlenül hozzánk érkezik.',
    note: 'Ez egy egyszeri üzenet a látogatásával kapcsolatban.',
    bye: 'Köszönjük, és reméljük, hamarosan újra látjuk!',
  } : {
    subject: 'Thank you for choosing Gulango 7',
    hello: 'Dear ' + b.name + ',',
    p1: 'Thank you for joining us yesterday. We opened in December, and every review helps other guests find us.',
    p2: 'If you have a minute, we would love to hear how it was on Google:',
    button: 'Write a review',
    p3: 'If anything wasn’t right, simply reply to this email – it comes straight to us.',
    note: 'This is a one-time message about your visit.',
    bye: 'Thank you, and we hope to see you again soon!',
  };
  const body = [t.hello, '', t.p1, '', t.p2, REVIEW_URL, '', t.p3, '', t.bye].join('\n') + signature() + '\n\n' + t.note;
  const htmlBody =
    '<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.55;color:#2A1912;max-width:520px">' +
    '<p>' + esc(t.hello) + '</p><p>' + esc(t.p1) + '</p><p>' + esc(t.p2) + '</p>' +
    '<p style="margin:22px 0"><a href="' + REVIEW_URL + '" style="background:#9A2B22;color:#ffffff;text-decoration:none;padding:12px 22px;border-radius:999px;font-weight:bold;display:inline-block">' + esc(t.button) + '</a></p>' +
    '<p>' + esc(t.p3) + '</p><p>' + esc(t.bye) + '</p>' +
    '<p style="color:#5B3320">Gulango 7 – Gulyásleves &amp; Lángos<br>Rumbach Sebestyén u. 7, 1075 Budapest<br>' + esc(RESTAURANT_PHONE) + '</p>' +
    '<p style="font-size:12px;color:#6b5a52">' + esc(t.note) + '</p></div>';
  MailApp.sendEmail({ to: b.email, subject: t.subject, body: body, htmlBody: htmlBody, replyTo: RESTAURANT_EMAIL, name: 'Gulango 7' });
}

// Gửi thử 1 email xin đánh giá tới email của quán để xem trước (chạy tay)
function testReviewEmail() {
  sendReviewEmail({ name: 'Gulango 7 (test)', email: RESTAURANT_EMAIL, hu: false });
  sendReviewEmail({ name: 'Gulango 7 (teszt)', email: RESTAURANT_EMAIL, hu: true });
}

// ───────────── Tiện ích ─────────────

function fmt(v, tz, pattern) { return v instanceof Date ? Utilities.formatDate(v, tz, pattern) : String(v); }
function clean(v) { return String(v).replace(/^[=+\-@]/, "'$&").slice(0, 500); }
function json(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

// Cấu hình cho Gulango 7 (dùng các hằng số trong Code.gs)
const DG_CFG = {
  name: 'Gulango 7',
  tz: TZ,
  sheetTz: () => SpreadsheetApp.openById(SPREADSHEET_ID).getSpreadsheetTimeZone(),
  sheet: () => getSheet(),
  cols: { id: COL.id, date: COL.date, time: COL.time, guests: COL.guests, name: COL.name, email: COL.email, phone: COL.phone, lang: COL.lang, status: COL.status, by: COL.by, at: COL.at },
  windowMin: 180,
  cancelledValue: 'Cancelled',
  phone: RESTAURANT_PHONE,
  signature: ['Gulango 7 – Gulyásleves & Lángos', 'Rumbach Sebestyén u. 7, 1075 Budapest', RESTAURANT_PHONE],
  send: (o) => MailApp.sendEmail({ to: o.to, subject: o.subject, body: o.body, htmlBody: o.htmlBody, replyTo: RESTAURANT_EMAIL, name: 'Gulango 7' }),
};

// ═════════════════════════════════════════════════════════════════════
// ĐỔI GIỜ ĐẶT BÀN (thêm 31/12/2026)
// Khách đặt lại lần 2 CÙNG NGÀY, trùng CẢ SĐT và email, giờ cách nhau ≤ 3 tiếng,
// đơn cũ còn hiệu lực và chưa tới giờ  →  coi là ĐỔI GIỜ:
//   • Tin Telegram đơn mới ghi "🔁 ĐỔI GIỜ – thay cho đơn …"
//   • Quán bấm ✅ đơn mới → đơn cũ tự chuyển Cancelled, khách nhận 1 email
//     (đã hủy bàn cũ + xác nhận bàn mới)
//   • Quán bấm ❌ đơn mới → đơn cũ giữ nguyên, email báo khách bàn cũ vẫn giữ
// Trùng một phần (chỉ SĐT hoặc chỉ email, hoặc cùng ngày nhưng cách xa) → chỉ cảnh báo, KHÔNG tự hủy.
// Khác ngày → khách quay lại, xử lý bình thường (Telegram ghi "⭐ Khách quay lại").
// ═════════════════════════════════════════════════════════════════════

let dgTzCache_ = null;
function dgSheetTz_() { return dgTzCache_ || (dgTzCache_ = DG_CFG.sheetTz()); }

function dgNormPhone_(v) { const d = String(v || '').replace(/\D/g, ''); return d.length >= 7 ? d.slice(-9) : ''; }
function dgNormEmail_(v) { return String(v || '').trim().toLowerCase(); }

function dgDate_(v) {
  if (v instanceof Date) return Utilities.formatDate(v, dgSheetTz_(), 'yyyy-MM-dd');
  const s = String(v || '').trim();
  let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (m) return m[1] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[3]).slice(-2);
  m = s.match(/^(\d{1,2})[\/.](\d{1,2})[\/.](\d{4})/);
  if (m) return m[3] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[1]).slice(-2);
  return s;
}

function dgTime_(v) {
  if (v instanceof Date) return Utilities.formatDate(v, dgSheetTz_(), 'HH:mm');
  const m = String(v || '').match(/(\d{1,2}):(\d{2})/);
  return m ? ('0' + m[1]).slice(-2) + ':' + m[2] : String(v || '');
}

function dgMinutes_(t) { const m = String(t).match(/^(\d{2}):(\d{2})$/); return m ? Number(m[1]) * 60 + Number(m[2]) : NaN; }

function dgRows_() {
  const sh = DG_CFG.sheet();
  const last = sh.getLastRow();
  if (last < 2) return [];
  const c = DG_CFG.cols;
  const width = Math.max.apply(null, Object.keys(c).map((k) => c[k]));
  return sh.getRange(2, 1, last - 1, width).getValues().map((r, i) => ({
    row: i + 2,
    id: String(r[c.id - 1]).trim(),
    date: dgDate_(r[c.date - 1]),
    time: dgTime_(r[c.time - 1]),
    guests: r[c.guests - 1],
    name: String(r[c.name - 1] || ''),
    email: String(r[c.email - 1] || '').trim(),
    phone: String(r[c.phone - 1] || ''),
    lang: String(r[c.lang - 1] || ''),
    status: String(r[c.status - 1] || '').trim(),
  }));
}

function dgActive_(s) { return /^(pending|confirmed)$/i.test(String(s).trim()); }

// Phân tích đơn newId so với các đơn ĐẶT TRƯỚC nó trong Sheet
function dgAnalyze_(newId) {
  const rows = dgRows_();
  const idx = rows.findIndex((r) => r.id === String(newId));
  if (idx < 0) return null;
  const me = rows[idx];
  const myEmail = dgNormEmail_(me.email), myPhone = dgNormPhone_(me.phone), myMin = dgMinutes_(me.time);
  const nowStr = Utilities.formatDate(new Date(), DG_CFG.tz, 'yyyy-MM-dd HH:mm');
  let replace = null;
  const warn = [];
  let returning = 0;
  for (let i = 0; i < idx; i++) {
    const o = rows[i];
    if (!o.id || o.id === me.id) continue;
    const emailEq = myEmail && dgNormEmail_(o.email) === myEmail;
    const phoneEq = myPhone && dgNormPhone_(o.phone) === myPhone;
    if (!emailEq && !phoneEq) continue;
    if (o.date !== me.date) {
      if (/^confirmed$/i.test(o.status) && o.date < me.date) returning++;
      continue;
    }
    if (!dgActive_(o.status)) continue;
    const gap = Math.abs(dgMinutes_(o.time) - myMin);
    const notPassed = (o.date + ' ' + o.time) > nowStr;
    if (emailEq && phoneEq && gap <= DG_CFG.windowMin && notPassed) replace = o; // giữ đơn gần nhất (đặt sau cùng)
    else warn.push(o);
  }
  return { me: me, replace: replace, warn: warn.filter((w) => w !== replace), returning: returning };
}

function dgStatusVi_(s) { return /^confirmed$/i.test(s) ? 'đã xác nhận' : /^pending$/i.test(s) ? 'chờ xác nhận' : s; }

// Các dòng thêm vào tin Telegram của đơn mới
function dgTelegramLines_(newId) {
  try {
    const a = dgAnalyze_(newId);
    if (!a) return [];
    const out = [];
    if (a.replace) {
      out.push('🔁 ĐỔI GIỜ – thay cho đơn ' + a.replace.id + ' lúc ' + a.replace.time + ' cùng ngày (' + dgStatusVi_(a.replace.status) + ')');
      out.push('→ Bấm ✅ Xác nhận đơn này thì đơn cũ tự hủy, khách nhận 1 email. Bấm ❌ thì đơn cũ giữ nguyên.');
    }
    a.warn.forEach((w) => out.push('⚠️ Khách này đã có đơn ' + w.id + ' ngày ' + w.date + ' lúc ' + w.time + ' (' + dgStatusVi_(w.status) + ') – kiểm tra trước khi xác nhận. Đơn cũ KHÔNG tự hủy.'));
    if (a.returning > 0) out.push('⭐ Khách quay lại – đã có ' + a.returning + ' lần đặt bàn trước');
    return out;
  } catch (err) {
    console.error('DoiGio Telegram: ' + err);
    return [];
  }
}

// Gọi khi quán bấm nút cho đơn newId (status 'Confirmed' / 'Declined').
// Trả về null nếu không phải đổi giờ (khi đó gửi email như cũ).
function dgOnDecision_(newId, status) {
  const a = dgAnalyze_(newId);
  if (!a || !a.replace) return null;
  const ok = /^confirmed$/i.test(status);
  if (ok) {
    const sh = DG_CFG.sheet();
    sh.getRange(a.replace.row, DG_CFG.cols.status).setValue(DG_CFG.cancelledValue);
    if (DG_CFG.cols.by) sh.getRange(a.replace.row, DG_CFG.cols.by).setValue('Tự hủy – đổi sang ' + a.me.id);
    if (DG_CFG.cols.at) sh.getRange(a.replace.row, DG_CFG.cols.at).setValue(new Date());
  }
  return {
    me: a.me, old: a.replace, ok: ok,
    tgNote: ok ? '\n🔁 Đã tự hủy đơn cũ ' + a.replace.id + ' (' + a.replace.time + ')' : '\n🔁 Đơn cũ ' + a.replace.id + ' (' + a.replace.time + ') vẫn giữ nguyên',
  };
}

// Email duy nhất gửi khách khi đổi giờ
function dgSendEmail_(dg) {
  const me = dg.me, old = dg.old, R = DG_CFG.name;
  const hu = /^hu$/i.test(me.lang);
  let subject, lines;
  if (hu) {
    subject = dg.ok ? R + ' – Foglalása módosult: ' + me.date + ', ' + me.time : R + ' – Az új időpontról';
    lines = dg.ok ? [
      'Kedves ' + me.name + '!', '',
      'Megkaptuk az új foglalását, és visszaigazoljuk: ' + me.date + ', ' + me.time + ', ' + me.guests + ' fő.',
      'A korábbi foglalását ugyanerre a napra (' + old.time + ', azonosító: ' + old.id + ') töröltük, így egy asztal vár Önre.',
      'Ha mégis mindkét foglalást meg szeretné tartani, kérjük, válaszoljon erre az e-mailre.', '',
      'Foglalási azonosító: ' + me.id, '', 'Várjuk szeretettel!',
    ] : [
      'Kedves ' + me.name + '!', '',
      'Sajnos az új időpontra (' + me.date + ', ' + me.time + ') nem tudunk asztalt biztosítani.',
      'Korábbi foglalása (' + old.date + ', ' + old.time + ', ' + old.guests + ' fő, azonosító: ' + old.id + ') továbbra is érvényes.',
      'Ha más időpontot szeretne, hívjon minket a ' + DG_CFG.phone + ' számon.',
    ];
  } else {
    subject = dg.ok ? R + ' – Your reservation has been changed to ' + me.date + ', ' + me.time : R + ' – About your new time request';
    lines = dg.ok ? [
      'Dear ' + me.name + ',', '',
      'We received your new reservation and it is confirmed: ' + me.date + ', ' + me.time + ', ' + me.guests + ' guests.',
      'Your earlier booking for the same day (' + old.time + ', reference ' + old.id + ') has been cancelled, so you have one table with us.',
      'If you meant to keep both bookings, simply reply to this email.', '',
      'Booking reference: ' + me.id, '', 'See you soon!',
    ] : [
      'Dear ' + me.name + ',', '',
      'Unfortunately we cannot offer a table at your new requested time (' + me.date + ', ' + me.time + ').',
      'Your original reservation (' + old.date + ', ' + old.time + ', ' + old.guests + ' guests, reference ' + old.id + ') is still valid.',
      'If you would like another time, please call us on ' + DG_CFG.phone + '.',
    ];
  }
  const esc = (v) => String(v).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const body = lines.join('\n') + '\n\n' + DG_CFG.signature.join('\n');
  const htmlBody = '<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.55;color:#222;max-width:560px">' +
    lines.map((l) => (l === '' ? '' : '<p style="margin:0 0 10px">' + esc(l) + '</p>')).join('') +
    '<p style="margin-top:18px;color:#555">' + DG_CFG.signature.map(esc).join('<br>') + '</p></div>';
  DG_CFG.send({ to: me.email, subject: subject, body: body, htmlBody: htmlBody });
}
