// Cấu hình URL mặc định hướng tới Mock Server hoặc Backend thật sau này
const BASE_URL = 'http://localhost:3000/api'; 

export interface StudentImportRow {
  id?: string;
  studentCode: string;
  fullName: string;
  className: string;
}

export const API_CLIENT = {
  // 1. Phân hệ Xác thực (Authentication)
  login: async (username: string, password: string) => {
    // Gọi endpoint đăng nhập hệ thống
    const res = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });
    return res.json();
  },

  // 2. Phân hệ Lịch học (Sessions / Schedule)
  getSchedule: async () => {
    // Lấy danh sách lịch học từ backend về hiển thị
    const res = await fetch(`${BASE_URL}/sessions`);
    return res.json();
  },

  // 3. Phân hệ Thông báo (Notifications)
  sendNotification: async (title: string, content: string) => {
    // Đẩy thông báo hệ thống xuống thiết bị học viên
    const res = await fetch(`${BASE_URL}/notifications`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, content }),
    });
    return res.json();
  },

  // 4. Phân hệ Học viên - Upload danh sách từ file Excel
  uploadStudents: async (studentList: StudentImportRow[]) => {
    // Gửi mảng dữ liệu học viên đã đọc từ Excel lên lưu vào Database
    const res = await fetch(`${BASE_URL}/students/import`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ students: studentList }),
    });
    return res.json();
  }
};
