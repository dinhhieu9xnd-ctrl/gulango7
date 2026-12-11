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
