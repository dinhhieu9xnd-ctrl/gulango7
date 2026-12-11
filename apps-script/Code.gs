/**
 * Gulango 7 — nhận đặt bàn từ website
 * - Ghi mỗi lượt đặt vào sheet "Reservations"
 * - Gửi email báo cho quán + email xác nhận đã nhận yêu cầu cho khách
 * Cách cài: xem HUONG-DAN.md
 */
const RESTAURANT_EMAIL = 'gulangorestaurant@gmail.com';
const SHEET_NAME = 'Reservations';
// Google Sheet "Gulango 7 – Reservations" (tài khoản gulangorestaurant@gmail.com)
const SPREADSHEET_ID = '1HobJXznmhZEmoi5doCFwUeJ3tN9gJjjlopK-d9dIsD8';
const HEADERS = ['Booking ID', 'Created', 'Date', 'Time', 'Guests', 'Name', 'Email', 'Phone', 'Requests', 'Language', 'Source', 'Status'];

// Chạy hàm này 1 lần để cấp quyền (Sheet + Gmail) cho script
function authorize() {
  SpreadsheetApp.openById(SPREADSHEET_ID).getName();
  MailApp.getRemainingDailyQuota();
}

function doPost(e) {
  try {
    const d = JSON.parse(e.postData.contents);
    const required = ['reservationDate', 'reservationTime', 'guests', 'fullName', 'email', 'phone'];
    for (const k of required) {
      if (d[k] === undefined || String(d[k]).trim() === '') return json({ success: false, error: 'Missing ' + k });
    }
    const guests = Number(d.guests);
    if (!(guests >= 1 && guests <= 10)) return json({ success: false, error: 'Invalid guests' });

    const id = 'G7-' + Utilities.formatDate(new Date(), 'Europe/Budapest', 'yyMMdd') + '-' + Math.floor(1000 + Math.random() * 9000);
    const sheet = getSheet();
    sheet.appendRow([
      id, new Date(), d.reservationDate, d.reservationTime, guests,
      clean(d.fullName), clean(d.email), clean(d.phone), clean(d.specialRequests || ''),
      d.language === 'hu' ? 'HU' : 'EN', clean(d.source || 'Website'), 'Pending',
    ]);

    notifyRestaurant(id, d, guests);
    confirmGuest(id, d, guests);
    return json({ success: true, bookingId: id, status: 'Pending' });
  } catch (err) {
    return json({ success: false, error: String(err) });
  }
}

function getSheet() {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAME);
    sh.appendRow(HEADERS);
    sh.setFrozenRows(1);
  }
  return sh;
}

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

function confirmGuest(id, d, guests) {
  const hu = d.language === 'hu';
  const subject = hu ? 'Gulango 7 – Foglalási kérését megkaptuk' : 'Gulango 7 – We received your reservation request';
  const body = hu
    ? 'Kedves ' + d.fullName + '!\n\nKöszönjük foglalási kérését: ' + d.reservationDate + ', ' + d.reservationTime + ', ' + guests + ' fő.\nHamarosan visszaigazoljuk. Az asztalt a foglalási időponttól 20 percig tartjuk.\n\nFoglalási azonosító: ' + id + '\n\nGulango 7\nRumbach Sebestyén u. 7, 1075 Budapest\n+36 30 699 9099'
    : 'Dear ' + d.fullName + ',\n\nThank you for your reservation request: ' + d.reservationDate + ', ' + d.reservationTime + ', ' + guests + ' guests.\nWe will confirm it shortly. Your table is held for 20 minutes after the booking time.\n\nBooking reference: ' + id + '\n\nGulango 7\nRumbach Sebestyén u. 7, 1075 Budapest\n+36 30 699 9099';
  try { MailApp.sendEmail({ to: d.email, subject: subject, body: body, replyTo: RESTAURANT_EMAIL, name: 'Gulango 7' }); } catch (e) { /* email khách sai thì bỏ qua */ }
}

function clean(v) { return String(v).replace(/^[=+\-@]/, "'$&").slice(0, 500); }
function json(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
