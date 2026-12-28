# DESIGN.md — Gulango 7 (gulangobudapest.com)

Bộ quy tắc thiết kế đã được duyệt (phong cách "Quán Hungary ấm cúng", 14/12/2026). Mọi lần sửa web (người hay AI) giữ đúng file này. Không tự đổi màu, font, bố cục nếu không được yêu cầu.

## Thương hiệu
- Tên: **Gulango 7 – Gulyásleves & Lángos**, Rumbach Sebestyén u. 7, Budapest (khu Do Thái, quận VII).
- Tinh thần: quán Hungary ấm cúng: gỗ óc chó, đèn hổ phách, tường đĩa, menu giấy in, ảnh thật.
- Khách: khách du lịch + người địa phương, đa số xem bằng **điện thoại**. Mục tiêu chính: xem menu → đặt bàn / chỉ đường / gọi.
- Ngôn ngữ: EN ở `/` (mặc định), HU ở `/hu/`. Mọi chữ mới phải có cả EN và HU (`src/data/i18n.ts`).
- Ảnh: chỉ dùng ảnh Gulango (món Hung). Không dùng ảnh món Việt của Mây/Gạo. Không để lộ chữ/biển "Remma's".

## Màu (`src/index.css`)
| Token | Mã | Dùng cho |
|---|---|---|
| `walnut` / `walnut-2` / `wood` | #2A1912 / #3B2419 / #5B3320 | Header, footer, nền tối |
| `paprika` / `paprika-dark` | #9A2B22 / #7A1F18 | Tường đĩa, nút "Reserve", điểm nhấn |
| `forest` / `forest-dark` | #2E5A3A / #23452C | Khối liên hệ, nút xác nhận |
| `cream` / `parchment` / `paper` | #F3E5CC / #EAD7B5 / #FBF4E6 | Nền sáng, giấy menu |
| `gold` | #E7A64C | Điểm nhấn trên nền **tối (walnut)** |
| `gold-light` | #F2C27A | Chữ vàng trên nền **đỏ (paprika) hoặc xanh (forest)**; gold thường ở đó chỉ đạt 3.6–3.8:1 |
| `ink` | #2A1912 | Chữ chính trên nền sáng |

## Chữ
- Tiêu đề: **Alegreya**. Nội dung: **Alegreya Sans**.
- Cỡ chữ tối thiểu 11px cho mọi chữ có nghĩa.
- Đoạn văn `text-wrap: pretty`, tiêu đề `text-wrap: balance` (đã đặt trong `index.css`).

## Độ tương phản (≥ 4.5:1 chữ thường, ≥ 3:1 chữ lớn)
- Trên nền sáng (cream/paper): chữ phụ dùng tối thiểu `text-ink/65`; placeholder ô nhập `text-ink/65`.
- Trên nền tối: chữ phụ tối thiểu `text-cream/70` (walnut). Trên forest dùng `text-cream/80` trở lên.
- Chữ vàng trên nền đỏ/xanh dùng `text-gold-light`, không dùng `text-gold`.

## Chuyển động
- Một khoảnh khắc chính: đĩa rơi + đung đưa ở tường đĩa; các mục hiện dần khi cuộn. Ease-out, không bounce lặp.
- Luôn tôn trọng `prefers-reduced-motion`.
- Component có hiệu ứng hiện dần (`.reveal`) **phải khai báo ngoài component cha** (bài học lỗi 14/12: ô ảnh "Inside Gulango 7" bị dựng lại và kẹt ở trạng thái ẩn).

## Giữ nguyên có chủ đích
- Ánh đèn hổ phách (radial glow) và sọc trang trí: đây là phần "đèn quán" của concept. Bộ dò Impeccable báo `radial-spotlight-glow` / `repeating-stripes-gradient`, bỏ qua.
- Bộ dò báo `low-contrast` ở `section.plate-wall` là **báo nhầm**: nó đo chữ trên màu ánh đèn, trong khi nền thật là paprika. Thực tế chữ kem trên paprika đạt 6.2:1, gold-light đạt 4.7:1.

## Đo lường & cookie
- Thẻ Google Ads (AW-17399915375) + Consent Mode v2 nâng cao, thanh cookie nhỏ ở mép dưới. Không xoá.
- Không xoá `public/google2be4d0e864770146.html` (xác minh Search Console).

## Kiểm tra trước khi đẩy code
```bash
npm run build && (cd dist && python3 -m http.server 4190 &)
npx impeccable detect --viewport 390x844 http://localhost:4190/ http://localhost:4190/hu/
```
Chỉ được còn các cảnh báo đã chấp nhận ở trên.
