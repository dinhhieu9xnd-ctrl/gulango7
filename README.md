# Gulango 7 – website

Web một trang song ngữ (EN mặc định tại `/`, HU tại `/hu/`) cho Gulango 7 – Gulyásleves & Lángos, Rumbach Sebestyén u. 7, Budapest.

## Sửa thông tin thường gặp
- Thông tin quán (giờ, SĐT, email, link MXH, Meta Pixel, địa chỉ nhận đặt bàn, tên miền): `src/config/site.ts`
- Thực đơn và giá: `src/data/menu.ts`
- Chữ trên giao diện EN/HU: `src/data/i18n.ts`
- Tiêu đề và mô tả cho Google: `src/data/seo.ts`

## Đặt bàn
Form gửi tới Google Apps Script → Google Sheet + email. Cài đặt: `apps-script/HUONG-DAN.md`.
Khi `reservationEndpoint` còn trống, web hiện nút gọi điện/email thay cho form.

## Build
`npm run build` → `dist/` (Vite + React, HTML dựng sẵn cho từng ngôn ngữ, sitemap.xml, robots.txt). Deploy bằng Vercel (Framework: Vite).
