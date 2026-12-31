# Tra cứu mã lỗi PDF (PWA)

Ứng dụng web tiến bộ (PWA) viết bằng HTML/CSS/JavaScript thuần, hoạt động mượt mà trên GitHub Pages và hỗ trợ cài đặt lên điện thoại để tra cứu ngoại tuyến (offline). Toàn bộ tệp PDF được đọc và phân tích trực tiếp ngay trên trình duyệt bằng thư viện PDF.js; các bản ghi mã lỗi trích xuất được lưu trữ an toàn trong IndexedDB của thiết bị.

## Tính năng nổi bật

- **Bảo mật & Riêng tư tuyệt đối:** Tệp PDF được xử lý cục bộ trên trình duyệt, không tải lên bất kỳ máy chủ bên ngoài nào.
- **Hoạt động ngoại tuyến (Offline):** Tự động lưu bộ nhớ đệm ứng dụng qua Service Worker, cho phép tra cứu mã lỗi ngay cả khi không có kết nối mạng.
- **Tìm kiếm thông minh:** Hỗ trợ lọc theo dòng máy (Model), tìm kiếm nhanh theo mã lỗi (ví dụ `010-327`, `OF-01`) hoặc từ khóa tiếng Việt/tiếng Anh không dấu.
- **Tương thích di động (PWA):** Dễ dàng thêm vào màn hình chính trên iPhone (Safari) hoặc Android (Chrome) như một ứng dụng độc lập.

## Chạy trên máy (Local Development)

Do ES Modules và Service Worker yêu cầu giao thức HTTP(S), không mở trực tiếp tệp `index.html` bằng `file://`. Có thể khởi chạy máy chủ cục bộ bằng một trong hai cách sau:
- Sử dụng tiện ích **Live Server** trên VS Code, hoặc
- Chạy lệnh `python -m http.server 8080` trong thư mục dự án và mở trình duyệt tại `http://localhost:8080`.

## Đưa lên GitHub Pages

1. Tạo một repository mới trên GitHub và tải toàn bộ tệp/thư mục của dự án lên nhánh `main`.
2. Truy cập mục **Settings → Pages** trong repository.
3. Ở phần **Build and deployment**, chọn **Deploy from a branch**, chọn nhánh `main`, thư mục `/ (root)` và nhấn **Save**.
4. Mở đường dẫn GitHub Pages được cấp. Chờ vài giây ở lần truy cập đầu tiên khi có mạng để Service Worker hoàn tất lưu bộ nhớ đệm.

## Cài đặt lên iPhone (iOS)

1. Mở đường dẫn GitHub Pages bằng trình duyệt **Safari**.
2. Nhấn vào nút **Chia sẻ** (biểu tượng ô vuông có mũi tên hướng lên ở thanh công cụ).
3. Cuộn xuống chọn **Thêm vào MH chính (Add to Home Screen)** → nhấn **Thêm**.
4. Mở ứng dụng trực tiếp từ biểu tượng mới trên màn hình chính.

## Hướng dẫn nhập và tra cứu

1. Nhấn nút **＋ Thêm PDF**, chọn một hoặc nhiều tệp tài liệu kỹ thuật (Service Manual).
2. Chờ quá trình đọc và lập chỉ mục hoàn tất (lưu ý giữ màn hình sáng/mở trình duyệt trong lúc xử lý).
3. Chọn dòng máy tại danh sách **Model / Tài liệu** ở đầu trang hoặc để mặc định **Tất cả model**.
4. Nhập mã lỗi (ví dụ `010-327`) hoặc từ khóa mô tả để lọc kết quả tức thì.

## Giới hạn quan trọng & Lưu ý bản quyền

- **Cơ chế trích xuất:** Thuật toán gom dòng dựa trên tọa độ Y và thứ tự X, sau đó nhận diện mã lỗi theo mẫu `NNN-NNN` hoặc `OF-NN`. Đây là bộ trích xuất tổng quát; các tệp PDF có bố cục nhiều cột phức tạp, font mã hóa đặc biệt hoặc tệp dạng ảnh scan có thể chưa nhận diện chính xác.
- **Chi tiết sửa chữa:** Nhiều tài liệu kỹ thuật chỉ liệt kê tên mã lỗi ở bảng mục lục, còn nguyên nhân và cách khắc phục nằm ở các trang FIP chi tiết phía sau. Ứng dụng chỉ hiển thị đúng nội dung trích xuất được và ghi chú rõ nếu chưa tách được nguyên nhân/biện pháp (không tự động tạo nội dung giả định).
- **Tài liệu dạng ảnh (Scan):** Tệp PDF dạng ảnh cần được nhận dạng ký tự (OCR) trước khi nhập; thư viện PDF.js chỉ đọc được lớp văn bản có sẵn.
- **Lưu trữ ngoại tuyến:** Cần mở ứng dụng khi có mạng ít nhất một lần để lưu bộ nhớ đệm giao diện và thư viện PDF.js. Các tệp PDF gốc do người dùng chọn không bị lưu trùng lặp vào cache để tiết kiệm dung lượng; chỉ dữ liệu mã lỗi đã trích xuất được lưu trong IndexedDB.
- **Tuân thủ bản quyền trên GitHub:** Tuyệt đối không tải các tệp PDF tài liệu kỹ thuật có bản quyền của hãng lên repository công khai này.
- **Tính linh hoạt đường dẫn:** Dự án sử dụng đường dẫn tương đối (`./`), hoạt động ổn định kể cả khi bạn đổi tên repository trên GitHub.

## Cấu trúc thư mục

- `index.html`: Giao diện chính của ứng dụng
- `manifest.json`: Tệp cấu hình ứng dụng web tiến bộ (PWA)
- `sw.js`: Service Worker quản lý bộ nhớ đệm và chế độ ngoại tuyến
- `LICENSE`: Giấy phép mã nguồn mở MIT
- `.gitignore`: Danh sách tệp bỏ qua khi đẩy mã lên GitHub
- `css/style.css`: Định dạng giao diện người dùng
- `js/app.js`: Xử lý sự kiện giao diện và luồng hoạt động chính
- `js/pdfParser.js`: Bộ đọc và phân tích cấu trúc văn bản từ tệp PDF
- `js/searchEngine.js`: Bộ lọc và tìm kiếm mã lỗi
- `js/storage.js`: Quản lý lưu trữ dữ liệu cục bộ bằng IndexedDB
- `icons/icon-192.png` & `icons/icon-512.png`: Biểu tượng ứng dụng
