import { useEffect, useState, type ChangeEvent } from "react";
import { Upload, Users } from "lucide-react";
import * as XLSX from "xlsx"; // Import thư viện xử lý Excel
import { API_CLIENT } from "../../api";
import type { StudentImportRow } from "../../api";

type Student = StudentImportRow;

export default function Students() {
  // Danh sách hiển thị ban đầu (Mock data)
  const [students, setStudents] = useState<Student[]>([
    { studentCode: "SV001", fullName: "Lê Mạnh Thịnh", className: "SE-K20" },
    { studentCode: "SV002", fullName: "Nguyễn Văn A", className: "SE-K20" },
  ]);
  const [statusMessage, setStatusMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    API_CLIENT.getStudents()
      .then((data) => {
        setStudents(data);
        setStatusMessage(`Đã tải ${data.length} học viên từ backend mock.`);
      })
      .catch(() => {
        setErrorMessage("Không tải được danh sách học viên từ backend mock.");
      });
  }, []);

  const handleExcelImport = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (evt) => {
      const bstr = evt.target?.result;
      if (!bstr) return;

      // Đọc cấu trúc workbook từ file Excel
      const wb = XLSX.read(bstr, { type: "binary" });
      // Lấy tên sheet đầu tiên trong file Excel
      const wsname = wb.SheetNames[0];
      const ws = wb.Sheets[wsname];

      // Chuyển đổi dữ liệu từ Sheet thành mảng JSON JSON
      // File Excel mẫu cần có các cột tiêu đề ở hàng đầu tiên: studentCode, fullName, className
      const rawData = XLSX.utils.sheet_to_json<Student>(ws);

      if (rawData.length > 0) {
        // Cập nhật lên giao diện để Admin thấy ngay lập tức
        setStudents(rawData);
        alert(`Đọc thành công ${rawData.length} học viên từ file Excel!`);

        // GỌI API CLIENT: Tiến hành đẩy cục dữ liệu này lên Backend mock
        try {
          const result = await API_CLIENT.uploadStudents(rawData);
          setStudents(result.students);
          setStatusMessage(
            `Đã đồng bộ ${result.imported} học viên lên backend mock.`,
          );
          setErrorMessage("");
        } catch (error) {
          setErrorMessage(
            "Không thể đồng bộ danh sách học viên lên backend mock.",
          );
          console.error("Lỗi kết nối API Client:", error);
        }
      } else {
        alert("File Excel trống hoặc sai định dạng tiêu đề cột!");
      }
    };

    reader.readAsBinaryString(file);
  };

  return (
    <div style={{ padding: "1rem", fontFamily: "sans-serif" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "1.5rem",
        }}
      >
        <h2
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.5rem",
            margin: 0,
            color: "#1D1B20",
          }}
        >
          <Users color="#6750A4" size={28} /> Quản Lý Học Viên
        </h2>

        {/* Nút bấm tải file Excel chuẩn kích thước */}
        <label
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.5rem",
            padding: "10px 24px",
            background: "#6750A4",
            color: "#fff",
            borderRadius: "100px",
            cursor: "pointer",
            fontSize: "14px",
            fontWeight: "600",
            boxShadow: "0 1px 3px rgba(0,0,0,0.15)",
          }}
        >
          <Upload size={16} /> Tải lên file Excel
          <input
            type="file"
            accept=".xlsx, .xls"
            onChange={handleExcelImport}
            style={{ display: "none" }}
          />
        </label>
      </div>

      {statusMessage && (
        <div
          style={{
            marginBottom: "1rem",
            padding: "0.75rem",
            borderRadius: "6px",
            background: "#E8F5E9",
            color: "#1B5E20",
            fontSize: "14px",
          }}
        >
          {statusMessage}
        </div>
      )}

      {errorMessage && (
        <div
          style={{
            marginBottom: "1rem",
            padding: "0.75rem",
            borderRadius: "6px",
            background: "#FCEEEE",
            color: "#BA1A1A",
            fontSize: "14px",
          }}
        >
          {errorMessage}
        </div>
      )}

      {/* Bảng danh sách hiển thị dữ liệu */}
      <div
        style={{
          background: "#fff",
          borderRadius: "12px",
          overflow: "hidden",
          border: "1px solid #CAC4D0",
        }}
      >
        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            textAlign: "left",
          }}
        >
          <thead>
            <tr
              style={{
                background: "#F3EDF7",
                borderBottom: "1px solid #CAC4D0",
              }}
            >
              <th
                style={{
                  padding: "16px",
                  fontSize: "14px",
                  color: "#49454F",
                  fontWeight: "600",
                }}
              >
                Mã Học Viên
              </th>
              <th
                style={{
                  padding: "16px",
                  fontSize: "14px",
                  color: "#49454F",
                  fontWeight: "600",
                }}
              >
                Họ và Tên
              </th>
              <th
                style={{
                  padding: "16px",
                  fontSize: "14px",
                  color: "#49454F",
                  fontWeight: "600",
                }}
              >
                Lớp Học
              </th>
            </tr>
          </thead>
          <tbody>
            {students.map((student, index) => (
              <tr
                key={index}
                style={{
                  borderBottom: "1px solid #CAC4D0",
                  transition: "background 0.2s",
                }}
              >
                <td
                  style={{
                    padding: "16px",
                    fontWeight: "600",
                    color: "#6750A4",
                  }}
                >
                  {student.studentCode}
                </td>
                <td style={{ padding: "16px", color: "#1D1B20" }}>
                  {student.fullName}
                </td>
                <td style={{ padding: "16px" }}>
                  <span
                    style={{
                      background: "#EADDFF",
                      color: "#21005D",
                      padding: "6px 12px",
                      borderRadius: "8px",
                      fontSize: "12px",
                      fontWeight: "500",
                    }}
                  >
                    {student.className}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
