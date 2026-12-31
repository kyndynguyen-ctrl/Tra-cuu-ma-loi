# Tra cứu mã lỗi PDF (PWA)

Ứng dụng HTML/CSS/JavaScript thuần, chạy trên GitHub Pages. PDF được đọc ngay trên trình duyệt bằng PDF.js; các bản ghi trích xuất được lưu trong IndexedDB.

## Chạy trên máy

Do ES Modules và Service Worker cần HTTP(S), không mở `index.html` bằng `file://`. Có thể dùng:
- VS Code + Live Server, hoặc
- `python -m http.server 8080` rồi mở `http://localhost:8080`.

## Đưa lên GitHub Pages

1. Tạo repository GitHub và đưa toàn bộ file/thư mục trong project lên nhánh `main`.
2. Vào **Settings → Pages**.
3. Chọn **Deploy from a branch**, branch `main`, folder `/ (root)`, nhấn Save.
4. Mở URL GitHub Pages được cấp. Chờ Service Worker cài đặt cache lần đầu khi có mạng.

## Cài lên iPhone

1. Mở URL GitHub Pages bằng Safari.
2. Nhấn nút **Chia sẻ** (hình vuông có mũi tên).
3. Chọn **Thêm vào MH chính** → **Thêm**.
4. Mở ứng dụng từ biểu tượng trên màn hình chính.

## Nhập và tra cứu

1. Nhấn **Thêm PDF**, chọn một hoặc nhiều service manual.
2. Chờ quá trình đọc trang hoàn tất; giữ Safari mở trong lúc nhập.
3. Chọn model ở đầu trang hoặc chọn **Tất cả model**.
4. Nhập mã lỗi (ví dụ `010-327`) hoặc từ khóa để lọc.

## Giới hạn quan trọng

- Thuật toán gom dòng dựa trên tọa độ Y và thứ tự X, sau đó nhận diện mã lỗi theo mẫu `NNN-NNN`/`OF-NN`. Đây là bộ trích xuất tổng quát; PDF có bố cục nhiều cột, font mã hóa đặc biệt hoặc bản scan có thể cần tinh chỉnh.
- Nhiều service manual chỉ có mô tả mã ở mục lục, còn nguyên nhân/cách khắc phục nằm ở trang FIP chi tiết. Bản hiện tại hiển thị mô tả trích xuất và ghi rõ khi chưa thể tách nguyên nhân/biện pháp; không tự bịa hướng dẫn sửa chữa.
- PDF scan cần OCR; PDF.js text extraction không tự OCR ảnh.
- Để giữ ngoại tuyến, cần mở ứng dụng online ít nhất một lần để cache app và thư viện PDF.js. Các PDF do người dùng chọn không được cache tự động; bản ghi đã trích xuất vẫn tra cứu offline.
- Không nhúng PDF vào repository để tránh công khai tài liệu kỹ thuật có thể có bản quyền.
- Nếu đổi đường dẫn repo (project site), các đường dẫn tương đối vẫn hoạt động.

## Cấu trúc

- `index.html`
- `manifest.json`
- `sw.js`
- `LICENSE`
- `.gitignore`
- `css/style.css`
- `js/app.js`
- `js/pdfParser.js`
- `js/searchEngine.js`
- `js/storage.js`
- `icons/icon-192.png`
- `icons/icon-512.png`
