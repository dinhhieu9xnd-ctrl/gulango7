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
    try { sendFinalEmail(booking, status); } catch (err) { mailNote = ' (⚠️ không gửi được email cho khách)'; }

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
