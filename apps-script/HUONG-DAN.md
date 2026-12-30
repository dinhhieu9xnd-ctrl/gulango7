# Cài phần nhận đặt bàn (Google Sheet + email) cho Gulango 7

Làm 1 lần, khoảng 10 phút, đăng nhập bằng **gulangorestaurant@gmail.com**.

1. Vào https://sheets.new → đặt tên file: **Gulango 7 – Reservations**.
2. Vào https://script.google.com → **Dự án mới** (nếu Chrome đăng nhập nhiều tài khoản, mở từ Sheet có thể báo lỗi — tạo dự án riêng như vậy là ổn). Sửa `SPREADSHEET_ID` trong code thành ID của Sheet (đoạn giữa `/d/` và `/edit` trên link Sheet).
3. Xoá hết nội dung mẫu, dán toàn bộ nội dung file `Code.gs` (trong thư mục này) → bấm **Lưu**.
4. Bấm **Triển khai → Tùy chọn triển khai mới**:
   - Loại: **Ứng dụng web**
   - Thực thi dưới dạng: **Tôi** (gulangorestaurant@gmail.com)
   - Ai có quyền truy cập: **Bất kỳ ai**
   - Bấm **Triển khai** → cấp quyền (chọn tài khoản → Nâng cao → Đi tới… → Cho phép).
5. Sao chép **URL ứng dụng web** (dạng `https://script.google.com/macros/s/…/exec`).
6. Dán URL đó vào `src/config/site.ts`, dòng `reservationEndpoint: ''` → đưa lên GitHub. Form đặt bàn sẽ tự hiện thay cho nút gọi điện.

Mỗi lượt đặt bàn: thêm 1 dòng vào sheet **Reservations** (cột Status = Pending), gửi email báo cho quán và email "đã nhận yêu cầu" cho khách.

Lưu ý: mỗi lần sửa `Code.gs` phải **Triển khai → Quản lý các bản triển khai → Chỉnh sửa → Phiên bản mới** thì thay đổi mới có hiệu lực (URL giữ nguyên).

## Telegram: báo đặt bàn + nút Xác nhận / Từ chối (giống Mây, Gạo)

Mỗi bot Telegram chỉ nối được 1 webhook, nên Gulango 7 dùng **bot riêng** (không dùng chung bot của Mây/Gạo).

1. Telegram → @BotFather → `/newbot` → đặt tên (vd. `Gulango 7 Booking`) và username kết thúc bằng `bot` → nhận **token**.
2. Tạo nhóm Telegram (vd. "Gulango 7 – Đặt bàn"), thêm bot + nhân viên vào nhóm, nhắn 1 tin bất kỳ trong nhóm.
3. Apps Script → ⚙️ Cài đặt dự án → Thuộc tính tập lệnh → thêm `TELEGRAM_BOT_TOKEN` = token. (Không dán token vào code.)
4. Trình biên tập → chọn hàm `setupTelegram` → ▷ Chạy → cấp quyền (lần đầu). Hàm tự tìm nhóm, lưu `TELEGRAM_CHAT_ID`, gửi tin thử, nối webhook.
5. Triển khai → Quản lý tùy chọn triển khai → ✏️ → Phiên bản: **Phiên bản mới** → Triển khai (URL giữ nguyên).

Khi có khách đặt: nhóm nhận tin có nút ✅/❌ → bấm → Sheet cập nhật Status + người xử lý + giờ, khách nhận email xác nhận/từ chối (EN hoặc HU), tin Telegram ghi lại kết quả và ẩn nút.

## Email xin đánh giá Google sau bữa ăn (thêm 14/12/2026)

- Hàm `sendReviewRequests` chạy tự động **10:00 mỗi sáng (giờ Budapest)**: khách có lượt đặt **hôm qua** đã được ✅ xác nhận sẽ nhận 1 email cảm ơn + nút "Write a review / Értékelés írása" (theo ngôn ngữ khách chọn).
- Cột **"Review email"** trong Sheet ghi thời điểm đã gửi (hoặc `skipped` nếu email đó đã nhận trong 30 ngày, hoặc `error: …`).
- Link đánh giá: `REVIEW_URL` = https://g.page/r/CUNEmPgeyROZEBM/review — đổi giờ gửi: `REVIEW_HOUR`, rồi chạy lại `setupReviewTrigger`.
- Xem trước email: chạy `testReviewEmail` (gửi 2 email mẫu EN + HU tới gulangorestaurant@gmail.com).
- Tắt: Apps Script → Trình kích hoạt (biểu tượng đồng hồ) → xoá trigger `sendReviewRequests`.
- Đã chạy `setupReviewTrigger` và triển khai phiên bản 5 ngày 14/12/2026.

## Nối vào trang quản trị chung (quantri-hieu.vercel.app) — thêm 30/12/2026

Để trang quản trị đọc được danh sách đặt bàn của Gulango 7 (chỉ đọc, không sửa Sheet):

1. Mở dự án Apps Script của Gulango 7 (tài khoản gulangorestaurant@gmail.com) → bấm **+** cạnh "Tệp" → **Tập lệnh** → đặt tên `QuanTri` → dán toàn bộ nội dung file `QuanTri.gs` → **Lưu**.
2. ⚙️ **Cài đặt dự án → Thuộc tính tập lệnh → Thêm thuộc tính**: tên `QUANTRI_KEY`, giá trị **giống hệt** `QUANTRI_KEY` đang dùng cho Mây/Gạo (lấy trong Thuộc tính tập lệnh của Mây hoặc Gạo, hoặc Vercel → dự án quantri → Settings → Environment Variables).
3. **Triển khai → Quản lý các bản triển khai → ✏️ → Phiên bản: Phiên bản mới → Triển khai** (URL giữ nguyên, Telegram và form đặt bàn không bị ảnh hưởng).
4. Mở trang quản trị → Đặt bàn → chọn Gulango 7. Nếu báo "Sai khóa QUANTRI_KEY" thì kiểm tra lại bước 2; nếu báo "chưa triển khai" thì làm lại bước 3.
