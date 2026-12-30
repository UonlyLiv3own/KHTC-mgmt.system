# KH–TC WorkFlow · V9 thử nghiệm giao diện

## Chạy trên Windows

Giải nén riêng. Trong thư mục khtc-workflow chứa README.md, mở Terminal rồi chạy lệnh sau nếu máy đã có Python.

    py -m http.server 8769 --bind 127.0.0.1

Mở http://127.0.0.1:8769/public/index.html và giữ cửa sổ Terminal mở. Nhấn Ctrl+C để dừng. Có thể dùng python thay cho py. Không cần cài Node để sử dụng giao diện. Khi triển khai web tĩnh, chọn public làm thư mục gốc. Tệp index.html bên ngoài chuyển tiếp đường dẫn cũ.

## Dùng thử

1. Lần đầu đăng nhập Admin với mật khẩu 123456. Có thể dùng các menu ngay. Đổi mật khẩu trong Tài khoản nếu muốn. Chỉ dùng mật khẩu thử.
2. Vào Quản trị → Bản lưu & dữ liệu mẫu → Nạp dữ liệu mẫu khi chưa có hồ sơ. Có thể bỏ qua bước này để tự nhập.
3. Đăng xuất và đăng nhập lần lượt PC-VT, QL và KT01 đến KT11 trong cùng trình duyệt, cùng địa chỉ và cổng. Mật khẩu ban đầu cho từng tài khoản mới đều là 123456. PC-VT nằm trong 12 cán bộ.
4. Làm theo docs/Kiem-thu.md. Chỉ dùng hồ sơ giả lập.

## Dữ liệu

Dùng cổng 8769 để tách bản thử khỏi các bản cũ dùng cổng 8765, 8766, 8767 hoặc 8768. Ứng dụng lưu dữ liệu trong localStorage và tệp trong IndexedDB. Nếu mở cùng giao thức, máy chủ, cổng và hồ sơ trình duyệt với bản cũ, ứng dụng dùng chung khóa khtc_workflow_db_v1 và tự chuyển dữ liệu phiên bản 1 sang 2 khi mở. Đổi thư mục không cách ly dữ liệu.

Bản lưu quản trị chỉ có một điểm khôi phục trong trình duyệt. Lần tạo kế tiếp ghi đè điểm trước. Xóa dữ liệu trang có thể mất cả bản lưu. Tệp ZIP không chứa dữ liệu trình duyệt. Tránh nhiều tab cùng cập nhật. Chưa có đồng bộ giữa máy, kiểm soát quyền máy chủ hay gửi thư. Cảnh báo và tổng hợp tự động chỉ chạy khi đang mở ứng dụng và đã đăng nhập. Các chỉ số quá hạn, chờ duyệt và chờ bổ sung trong báo cáo tuần ghi nhận tại lúc tổng hợp. Không dùng cho hồ sơ thật.

## Bảo trì

Giao diện dùng HTML, CSS và JavaScript thuần. public/index.html quy định thứ tự nạp các tệp dùng chung phạm vi toàn cục. public/js/app.js khởi động và gắn sự kiện. public/js/shell quản lý điều hướng, phiên đăng nhập và biểu tượng. public/assets/css/giaingan.css dùng bảng màu của BaocaoGiaingan và quy định bố cục thích ứng. public/js/core chứa dữ liệu, quyền, lịch hạn và tác vụ tự động. public/js/shared chứa thành phần giao diện và tệp. public/assets/css tách kiểu cơ bản, trang chủ, di động và in.

| Phân hệ | Thư mục trong public/js | Phạm vi |
|---|---|---|
| M01 | modules/account, modules/admin, core | Tài khoản, quyền và ủy quyền |
| M02 | modules/intake | Tiếp nhận giấy và kiểm tra |
| M03 | modules/handovers, modules/intake, shared | Giao nhận và số hóa |
| M04 | modules/tasks, modules/calendar | Giao việc, việc con, định kỳ |
| M05 | modules/dashboard, modules/tasks | Tiến độ, phối hợp, hạn |
| M06 | modules/reviews | Quy tắc, trình, hàng chờ, quyết định |
| M07 | modules/notifications, core/jobs.js | Thông báo và nhắc hạn |
| M08 | modules/reports | 15 báo cáo và báo cáo tuần |
| M09 | modules/audit, modules/admin, core/jobs.js | Nhật ký và bản lưu |
| M10 | modules/home | Bảng tin, bình luận, xác nhận đọc |

Kiểm tra mô phỏng với Node 20 trở lên bằng các lệnh riêng.

    node tests/check.cjs
    node tests/check.cjs --session
    node tests/check.cjs --ui
    node tests/check.cjs --v9

Các bộ thử dùng đối tượng mô phỏng trình duyệt. Cần kiểm tra trực tiếp việc hiển thị, chọn tệp, lưu bền, in và bố cục điện thoại trước khi nghiệm thu.

## V8 · Thay đổi theo bản góp ý

- Bấm ảnh đại diện để xem vai trò, mở tài khoản hoặc đăng xuất. Tiêu đề hiển thị trên toàn bộ trang sau đăng nhập.
- Trang chủ → Đăng tin. Chọn chữ rồi bấm nút định dạng. Khi dán từ Word, trình soạn thảo chỉ lấy văn bản. Để chỉnh màu hoặc kích thước, chọn phần chữ rồi chọn trong danh sách. Các bài cũ vẫn đọc được.
- Tổng quan của QL hiển thị bốn trạng thái trong một thanh tiến độ. Tỷ lệ hoàn thành bằng số việc đã duyệt chia cho tổng việc chưa hủy. Bấm số liệu để lọc. Nhóm cảnh báo có thể giao nhau.
- Lịch cho phép bấm Hôm nay, Ngày mai hoặc số việc còn lại ở một ngày nhiều việc. Nhật ký chỉ còn ở thanh bên.
- Chuông đếm tin chưa đọc. Phân công thông thường và ưu tiên cao không tạo thông báo giao việc. Việc khẩn chưa đọc được giao trong ngày hiện ở góc trái phía dưới trong 9 giây khi người nhận mở ứng dụng. Đóng khung không đánh dấu đọc. Nhắc quá hạn vẫn áp dụng cho mọi mức.
- Hộp tin có 4 tab. Tất cả đếm số tin, danh sách ghim đếm riêng số việc đang trễ. Các việc đã trình chờ duyệt, tạm dừng, đã hoàn thành, đã hủy hoặc đã chốt mốc cá nhân khi chờ scan không tính vào Trễ hạn. Mở tin bài đăng đánh dấu thông báo đã đọc. Xác nhận đã đọc bài vẫn là thao tác riêng.
- CSS điều chỉnh nằm trong public/assets/css/workspace.css. Trình soạn thảo ở public/js/modules/home/editor.js. Hộp tin và cảnh báo ở public/js/modules/notifications/view.js.

## V9 · Hướng dẫn 5 chức năng

1. Nhấn Ctrl+K (Mac dùng Cmd+K) hoặc bấm kính lúp trên thanh tiêu đề. Gõ tên dự án, mã hồ sơ, tên người phụ trách hoặc một số từ không dấu rồi Enter. Bấm tên nhóm để lọc. Tìm kiếm gồm dữ liệu công việc, dự án có công việc, chứng từ, bài đăng, thông báo, tên tệp và báo cáo trong phạm vi được xem. Không đọc bên trong tệp hoặc OCR.
2. Biểu mẫu nhận giấy, giao việc, cập nhật tiến độ, xin gia hạn, trình kết quả, viết bài, ý kiến trên bài và trao đổi công việc tự lưu khi nhập. Mở lại cùng chức năng trên cùng trình duyệt bằng đúng tài khoản để khôi phục. Mỗi tài khoản có một nháp cho từng biểu mẫu và ngữ cảnh, không có lịch sử nháp. Bỏ nháp để xóa, gửi thành công nháp tự xóa. Tệp cần chọn lại. Nếu đổi thiết bị, cổng hoặc xóa dữ liệu trang, nháp không đi theo. Không nhập đồng thời cùng một nháp trên hai tab.
3. QL hoặc người được ủy quyền quản lý vào Trang chủ → Báo cáo giao ban hoặc Báo cáo → Báo cáo giao ban. Mặc định từ thứ Hai đến hôm nay. Chọn ngày, dự án hoặc chủ trì rồi bấm Tổng hợp. Bấm tên nhóm để mở chi tiết. Excel dùng dạng bảng HTML .xls như các báo cáo cũ, có thể có cảnh báo định dạng. In / PDF mở cửa sổ in để chọn Lưu dưới dạng PDF. Số giao và duyệt tính theo ngày giao và ngày duyệt của việc hiện chưa hủy. Các nhóm tồn phản ánh lúc mở báo cáo, không dựng lại quá khứ. Đơn vị tính của hồ sơ là mã hồ sơ, ngày nhận là lượt đầu.
4. Bấm tên tệp để xem trước. PDF cần trình xem tích hợp của trình duyệt. Ảnh hỗ trợ JPG, JPEG, PNG. DOCX hiển thị tối đa 250 đoạn chữ đầu. XLSX lấy trang có số thứ tự tệp nhỏ nhất, tối đa 100 hàng và cột A–P, không tính lại công thức, không dựng biểu đồ, ngày có thể hiện số. Bản xem nhanh Office cần trình duyệt hỗ trợ DecompressionStream deflate-raw và mỗi phần XML đọc dưới khoảng 8 MB. DOC/XLS cũ hoặc tệp mã hóa cần ứng dụng ngoài nếu được phép tải. Tệp được xử lý tại máy.
5. Gõ @ trong bài đăng, bình luận hoặc trao đổi công việc. Gõ vài chữ rồi chọn tên, ví dụ @KT01. Mỗi người nhận tối đa một tin nhắc trong một lần gửi. Trao đổi công việc chỉ gợi ý và báo cho người đã có quyền xem. Nhắc tên không cấp quyền hay thay đổi phân công. Thông báo nằm trong ứng dụng, không gửi email.

Mã nguồn mới nằm tại public/js/modules/search/view.js, public/js/modules/reports/brief.js và public/js/shared/{drafts,mentions,preview}.js. CSS bổ sung tại public/assets/css/productivity.css. Dữ liệu vẫn cục bộ, quyền giao diện không thay thế bảo mật máy chủ.
