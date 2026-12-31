// Thông tin quán — sửa ở đây là cả web cập nhật theo.
export const SITE = {
  name: 'Gulango 7',
  tagline: 'Gulyásleves & Lángos',
  googleName: 'Gulango 7 – Gulyásleves & Lángos',

  // Chưa mua tên miền: đổi thành tên miền thật khi đã mua (không có dấu / ở cuối).
  url: 'https://gulangobudapest.com',

  address: {
    street: 'Rumbach Sebestyén u. 7',
    postalCode: '1075',
    city: 'Budapest',
    district: 'VII.',
    country: 'HU',
    full: 'Rumbach Sebestyén u. 7, 1075 Budapest',
  },
  mapsUrl: 'https://www.google.com/maps?cid=11030381047217407043',
  mapsEmbedUrl: 'https://maps.google.com/maps?q=Gulango+7+%E2%80%93+Guly%C3%A1sleves+%26+L%C3%A1ngos,+Rumbach+Sebesty%C3%A9n+u.+7,+1075+Budapest&ll=47.4973364,19.0592845&z=17&output=embed',

  phone: { display: '+36 30 699 9099', raw: '+36306999099' },
  email: 'gulangorestaurant@gmail.com',

  hours: { opens: '11:00', closes: '22:30', kitchenLast: '22:00' },

  // Mạng xã hội: bật `enabled: true` khi tài khoản đã được tạo.
  social: {
    facebook: { url: 'https://www.facebook.com/gulangobudapest', enabled: false },
    instagram: { url: 'https://www.instagram.com/gulangobudapest', enabled: false },
    tiktok: { url: 'https://www.tiktok.com/@gulangobudapest', enabled: false },
  },

  // Meta Pixel: để trống thì web không tải Pixel và không hiện thanh cookie.
  metaPixelId: '',

  // Google Ads (tài khoản May T8): đo "đặt bàn thành công" cho chiến dịch Gulango 7.
  // Để trống googleAdsId thì web không tải thẻ Google.
  googleAdsId: 'AW-17399915375',
  googleAdsBookingLabel: '8OdvCJHbqcwdEO_G9uhA',

  // Đặt bàn: dán URL Web App của Google Apps Script (xem apps-script/HUONG-DAN.md).
  // Để trống thì phần đặt bàn hiện nút gọi điện thay cho form.
  reservationEndpoint: 'https://script.google.com/macros/s/AKfycbzuzfkuykVWCOsuU7T7owd_uH4djoi3FeStUFYtJKeZwntjDeBvyLflNbKqF2cbWx-LIQ/exec',

  serviceChargePercent: 13,
};

// Quy tắc đặt bàn — giống Mây và Gạo
export const BOOKING = {
  slotStart: '11:00',
  slotEnd: '21:30', // khung đặt cuối; quán đóng 22:30, bếp nhận món đến 22:00 (từ 31/12/2026)
  slotMinutes: 30,
  minAdvanceMinutes: 60,
  maxAdvanceDays: 3,
  maxGuestsOnline: 10, // tới 10 khách: chọn trong danh sách
  maxGuestsGroup: 100, // trên 10: khách tự nhập số (nhóm lớn, quán xác nhận lại)
  holdTableMinutes: 20,
  timezone: 'Europe/Budapest',
};
