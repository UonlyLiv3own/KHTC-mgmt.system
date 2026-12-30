# Thử quy trình trên một máy

Dùng mã hồ sơ và mã công việc để tìm lại đúng bản ghi khi đổi tài khoản.

| Bước | Thao tác | Kết quả cần kiểm tra |
|---|---|---|
| 1 | PC-VT nhập hồ sơ giấy, đánh dấu thiếu thành phần | Hồ sơ chờ bổ sung, chưa vào hàng phân công. Văn thư trả giấy bên ngoài. |
| 2 | Nhận bổ sung trên hồ sơ cũ rồi xác nhận hợp lệ | Giữ mã hồ sơ và lịch sử kiểm tra. |
| 3 | PC-VT chọn bàn giao khi chưa scan. QL phân công KT01 | QL chỉ xem và giao việc. Phân công chưa làm đổi người giữ giấy. |
| 4 | PC-VT giao bản chính cho KT01. KT01 báo sai lệch và ghi lý do | Người giữ vẫn là PC-VT. Giao lại rồi xác nhận đúng mới đổi sang KT01. |
| 5 | KT01 tiếp nhận việc, trình khi thiếu cả tệp lẫn giải trình, rồi nhập giải trình | Lần đầu bị chặn. Lần sau lưu kết quả, chuyển chờ số hóa. |
| 6 | QL mở Phê duyệt → Chờ số hóa | Chưa có nút duyệt. |
| 7 | KT01 giao lại giấy cho PC-VT. PC-VT xác nhận nhận đủ rồi tải PDF và xác nhận chất lượng | Mốc xử lý cá nhân tính theo mốc muộn hơn giữa trình và xác nhận nhận lại. Sau scan chuyển chờ duyệt, không cần nộp lại. |
| 8 | QL yêu cầu làm lại, thử bỏ trống lý do rồi nhập lý do | Phải có lý do. Hạn gợi ý bằng ba ngày làm việc theo cấu hình ban đầu. |
| 9 | KT01 trình lần hai. QL xem các vòng rồi duyệt | Lưu riêng kết quả và phản hồi từng vòng, chuyển hoàn thành. |
| 10 | Lặp lại với hồ sơ đã scan từ đầu, rồi thử việc trực tiếp không có hồ sơ | Bỏ qua chờ số hóa khi đã đủ điều kiện. |
| 11 | QL đăng tin và ghim. KT01 bình luận, xác nhận đọc. QL sửa nội dung | Kiểm tra phiên bản và trạng thái đọc sau sửa. |
| 12 | So sánh bộ lọc báo cáo với danh sách việc. Kiểm tra lịch, thông báo, nhật ký Admin | So cùng kỳ, cùng người chủ trì và đúng phạm vi quyền. |
| 13 | Tải lại trang, mở PDF đã lưu, thử in và thu hẹp cửa sổ | Xác minh tệp vẫn mở, chữ không bị cắt và có thể dùng menu trên màn hình nhỏ. |

## Các tình huống riêng của V8

- Đăng nhập Admin lần đầu. Bấm Công việc, Lịch rồi Trang chủ khi chưa đổi mật khẩu. Đường dẫn và nội dung phải thay đổi đồng thời. Trên màn hình hẹp, bấm ảnh đại diện để đăng xuất.
- Thử tải ảnh đại diện và làm mới trang. Admin và QL đều được đăng tin theo ZIP mới. Admin chỉ được đính kèm khi đăng tin, không được tải lên chứng từ. Tin được lưu trữ thay cho xóa hẳn. Kiểm tra lượt thích, đọc, bình luận và xóa ý kiến của mình.
- PC-VT kiểm tra hồ sơ có danh mục nhưng bỏ sót một dòng. Phần mềm phải yêu cầu chọn đủ. Thử nhập số lượng âm hoặc ngày nhận ở tương lai.
- Bấm Chờ tôi nhận giấy và Bản chính tôi giữ tại Trang chủ trước và sau khi xác nhận. Đối chiếu số trên trang chủ với danh sách.
- Chọn một việc có người phối hợp. So sánh tổng số việc cá nhân với danh sách sau khi bấm vào thẻ. Thử chọn khoảng ngày ngược.
- Thử gửi hai yêu cầu gia hạn liên tiếp và chọn ngày sớm hơn hạn cũ.

## Phạm vi bản dùng thử

Bản này ghép chức năng của khtc-workflow(1).zip với luồng xử lý V6. Để thử độc lập hãy dùng cổng 8769. Bản mới không tự chuyển dữ liệu từ cổng cũ. Nếu chạy cùng địa chỉ và cổng cũ, trình duyệt có thể cập nhật trực tiếp dữ liệu cũ khi mở. Chỉ dùng dữ liệu giả. Kiểm thử tự động dùng môi trường mô phỏng, chưa thay thế kiểm tra trình duyệt.

## Kiểm tra trực tiếp V8

1. Mở hai tab cùng địa chỉ trên một trình duyệt. Đăng nhập QL và KT01 riêng từng tab. Nếu trình duyệt sao chép phiên, đăng xuất ở tab thứ hai và chọn KT01. Không nhập đồng thời hai biểu mẫu.
2. QL giao một việc thường và một việc khẩn cho KT01. Kiểm tra khung nổi chỉ dành cho việc khẩn. Đóng khung rồi xem số chưa đọc. Bấm tin để mở việc và kiểm tra lại số này.
3. QL đăng bài có chữ đậm, màu, danh sách và tệp. KT01 bấm tin trong chuông. So sánh nội dung với bản gốc rồi xác nhận đã đọc trên bài. Thử sửa bài và kiểm tra xác nhận phiên bản mới.
4. Nạp mẫu ở hồ sơ trình duyệt trống để thử tab Trễ hạn. Bấm đánh dấu tất cả đã đọc và kiểm tra danh sách ghim vẫn còn. Kiểm tra một việc không còn trễ sau khi trình đủ điều kiện.
5. Kiểm tra menu ảnh đại diện, thanh tiêu đề và lịch ở cửa sổ rộng 390px và 1366px. Dùng Esc đóng bảng tài khoản.

## V9 · Kiểm tra trên trình duyệt

- QL giao KT01 việc có tên “Đối chiếu Rạch Xuyên Tâm” kèm tệp mẫu. Tìm “rach xuyen” từ KT01 và KT02 không liên quan. Chỉ KT01 trong hai tài khoản này thấy việc và tệp.
- KT01 nhập giải trình trong Trình hoàn thành, đóng rồi mở lại. Nội dung phải còn. Đính kèm tệp rồi đóng, mở lại và kiểm tra tệp cần chọn lại. Gửi thành công, kiểm tra nháp đã xóa.
- QL mở báo cáo giao ban, thử lọc chủ trì, mở các nhóm rồi so tổng với danh sách. In PDF và mở bảng Excel để đối chiếu.
- Dùng lần lượt PDF, JPG, DOCX và XLSX thật không chứa dữ liệu nội bộ. Kiểm tra xem nhanh rồi đóng để trở về đúng công việc. Thử tệp XLS cũ để xem thông báo giới hạn.
- KT01 gõ @QL hai lần trong trao đổi và thử @KT02 ngoài phạm vi việc. QL nhận một thông báo, KT02 không nhận. Thử nhắc KT02 trong một bài đăng chung và kiểm tra chuông trên tài khoản KT02.
