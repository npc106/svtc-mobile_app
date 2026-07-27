# Hướng dẫn Tích hợp Đọc file Excel và Cấu hình API Client cho Web Admin

Tài liệu này ghi lại chi tiết các bước thực hiện nhằm nâng cấp màn hình Quản lý học viên (đọc file Excel thay vì CSV) và chuẩn bị hạ tầng kết nối API Client từ Web Admin tới Backend thật.

---

## 1. Chúng ta đang làm gì?

1. **Cài đặt thư viện xử lý Excel (`xlsx`):** Thư viện này giúp trình duyệt có thể đọc trực tiếp cấu trúc dòng/cột của file Excel `.xlsx` mà không cần tốn tài nguyên server.
2. **Nâng cấp giao diện học viên (`Students.tsx`):** Thay thế bộ lọc `.csv` thành `.xlsx`, viết hàm chuyển đổi dữ liệu từ file Excel thành một mảng đối tượng JSON (mã học viên, họ tên, lớp).
3. **Xây dựng tầng API Client chung (`api.ts`):** Tạo một cấu hình tập trung sử dụng `fetch` của JavaScript để quản lý việc gọi các endpoint (Đăng nhập, lấy lịch học, gửi thông báo, upload học viên) dựa theo đúng tài liệu hợp đồng `services/api/openapi.yaml`.

---

## 2. Các bước thực hiện chi tiết

### Bước 2.1: Cài đặt thư viện đọc Excel
Mở Terminal tại thư mục `apps/admin` và chạy lệnh sau để cài đặt thư viện:
```bash
cd apps/admin
npm install xlsx
///////////////////////////////////////////////////////////

# Tài Liệu Công Đoạn Phát Triển Web Admin & Hướng Dẫn Vận Hành Thực Tế

Tài liệu này tổng hợp lại những gì chúng ta đã làm, những thành phần hiện tại đang bị khuyết do cấu trúc hạ tầng chung chưa triển khai, và danh sách các vị trí cần sửa đổi/thay thế để chuyển đổi từ giao diện giả lập (Mock) sang vận hành thực tế.

---

## 1. Nhật ký công đoạn đã thực hiện (Web Admin Frontend)
* **Khởi tạo:** Thiết lập thành công dự án React + TypeScript sử dụng công cụ build Vite (siêu nhẹ, không tốn tài nguyên ổ cứng).
* **Chuẩn hóa giao diện (Design System):** Chuyển đổi toàn bộ giao diện mặc định sang phong cách **Material 3** (Sử dụng bảng màu tím chủ đạo `#6750A4`, bo góc Pill-shape tròn 100px cho menu, bo góc 12-16px cho bảng và container), đảm bảo đồng bộ nhận diện với Mobile App.
* **Xây dựng các phân hệ chức năng (Giao diện & Logic Local):**
  * **Xác thực:** Dựng màn hình `Login.tsx` xử lý chuyển trạng thái đăng nhập nội bộ.
  * **Quản lý học viên:** Tích hợp thư viện `xlsx` giúp đọc trực tiếp tệp Excel (.xlsx), chuyển dữ liệu thành JSON và cập nhật thẳng lên bảng hiển thị trên trình duyệt.
  * **Lịch học & Thông báo:** Dựng sẵn cấu trúc hiển thị danh sách buổi học (Sessions) và form soạn thảo thông báo hệ thống.
* **Chuẩn bị tầng API Client:** Viết sẵn file trung gian `src/api.ts` chứa các hàm gọi hàm `fetch` tương ứng với các nhóm tính năng trong tài liệu thiết kế `openapi.yaml`.

---

## 2. Những gì CÒN THIẾU (Do các phân hệ khác chưa triển khai)
Vì hệ thống hiện tại hoàn toàn chưa cấu hình Database và Backend Runtime, phân hệ Web Admin đang bị khuyết các phần logic nền tảng sau:

1. **Lưu trữ dữ liệu vĩnh viễn:** Khi Admin F5 (tải lại trang) hoặc bấm "Tải lên file Excel", dữ liệu học viên chỉ thay đổi tạm thời trên RAM trình duyệt. Khi tắt tab, dữ liệu sẽ biến mất vì chưa có cơ sở dữ liệu (PostgreSQL) để lưu lại.
2. **Cơ chế phân quyền & Bảo mật (Token):** Hiện tại nhập tài khoản/mật khẩu bất kỳ đều có thể vào được trang quản trị. Chưa có hệ thống Backend để kiểm tra tài khoản và trả về mã Token (JWT) để lưu trữ bảo mật.
3. **Kênh truyền tải Push Notification:** Nút "Gửi thông báo" mới chỉ kích hoạt lệnh hiện thông báo báo tin (Alert) trên trình duyệt, chưa thể đẩy thông báo xuống thiết bị di động thật của học viên vì chưa cấu hình cổng Firebase Cloud Messaging (FCM).

---

## 3. Hướng dẫn sửa đổi / Thay thế để vận hành thực tế (Khi có Backend)

Khi phân hệ Backend API (`services/api`) và Database được dựng lên thành công, bạn cần tiến hành thay thế và sửa đổi các vị trí sau trong mã nguồn Web Admin:

### Thay đổi 1: Cấu hình địa chỉ IP/Domain của Server thật
* **Tệp cần sửa:** `apps/admin/src/api.ts`
* **Nội dung sửa:** Thay đổi giá trị biến `BASE_URL` từ cổng chạy thử local sang địa chỉ IP hoặc Domain chính thức của server backend.
  ```typescript
  // Trước (Mock / Thử nghiệm local)
  const BASE_URL = 'http://localhost:3000/api'; 

  // Sau (Khi triển khai server thật hoặc chạy Docker)
  const BASE_URL = '[https://api.svtc-app.edu.vn/api](https://api.svtc-app.edu.vn/api)';

###Thay đổi 2: Mở khóa kết nối API ở màn hình Học viên

// TRƯỚC: Chỉ log ra kiểm tra
// await API_CLIENT.uploadStudents(rawData);
console.log('Dữ liệu sẵn sàng đẩy lên API:', rawData);

// SAU: Mở khóa để chạy thật
try {
  await API_CLIENT.uploadStudents(rawData);
  alert("Đã đồng bộ danh sách học viên lên hệ thống dữ liệu đám mây!");
} catch(err) {
  alert("Lỗi đồng bộ dữ liệu API!");
}

###Thay đổi 3: Kết nối dữ liệu thật cho màn hình Lịch học (Schedule)
Tệp cần sửa: apps/admin/src/pages/Schedule/Schedule.tsx

Nội dung sửa: Thay vì dùng mảng biến cứng sessions chứa dữ liệu nháp, cần sử dụng React Hook useEffect để tự động kích hoạt hàm API_CLIENT.getSchedule() ngay khi Admin truy cập vào trang để load dữ liệu cập nhật mới nhất từ Database.

###Thay đổi 4: Xử lý lưu Token đăng nhập (Bảo mật)
Tệp cần sửa: apps/admin/src/App.tsx và apps/admin/src/pages/Login/Login.tsx

Nội dung sửa: Sửa hàm handleSubmit ở trang Login để hứng chuỗi Token (JWT) trả về từ Backend sau khi đăng nhập thành công, thực hiện lưu mã này vào localStorage hoặc sessionStorage của trình duyệt để duy trì phiên làm việc cho Admin mà không bắt họ phải đăng nhập lại khi F5.