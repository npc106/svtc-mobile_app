const student = {
  id: "student-001",
  fullName: "Nguyễn Văn A",
  email: "hocvien@example.com",
  phone: "0900 000 000",
  notificationPreferences: {
    reminderNotificationsEnabled: true,
    generalNotificationsEnabled: true
  },
  support: {
    hotline: "đang cập nhật",
    email: "support@svtc.example"
  }
};

const classes = [
  {
    id: "class-001",
    code: "SVTC-KNGT-01",
    name: "Kỹ năng giao tiếp",
    instructorName: "Nguyễn Minh Anh",
    status: "active"
  },
  {
    id: "class-002",
    code: "SVTC-THUD-02",
    name: "Tin học ứng dụng",
    instructorName: "Trần Quốc Bảo",
    status: "active"
  }
];

const sessions = [
  {
    id: "session-001",
    classId: "class-001",
    className: "SVTC-KNGT-01",
    title: "Kỹ năng giao tiếp buổi 05",
    startAt: "2026-07-06T01:00:00.000Z",
    endAt: "2026-07-06T03:00:00.000Z",
    previousStartAt: null,
    previousEndAt: null,
    instructorName: "Nguyễn Minh Anh",
    deliveryMode: "onsite",
    location: "Cơ sở SVTC",
    room: "Phòng A2",
    meetingUrl: null,
    note: "Mang theo tài liệu buổi trước.",
    status: "scheduled",
    changeReason: null
  },
  {
    id: "session-002",
    classId: "class-002",
    className: "SVTC-THUD-02",
    title: "Tin học ứng dụng buổi 03",
    startAt: "2026-07-08T12:00:00.000Z",
    endAt: "2026-07-08T14:00:00.000Z",
    previousStartAt: null,
    previousEndAt: null,
    instructorName: "Trần Quốc Bảo",
    deliveryMode: "online",
    location: null,
    room: null,
    meetingUrl: "https://meet.google.com/svtc-demo",
    note: "Link học online sẽ mở trước giờ học 15 phút.",
    status: "scheduled",
    changeReason: null
  },
  {
    id: "session-003",
    classId: "class-001",
    className: "SVTC-KNGT-01",
    title: "Kỹ năng phỏng vấn",
    startAt: "2026-07-10T11:30:00.000Z",
    endAt: "2026-07-10T13:30:00.000Z",
    previousStartAt: "2026-07-10T10:30:00.000Z",
    previousEndAt: "2026-07-10T12:30:00.000Z",
    instructorName: "Lê Hoàng Nam",
    deliveryMode: "onsite",
    location: "Cơ sở SVTC",
    room: "Phòng B1",
    meetingUrl: null,
    note: "Chuẩn bị CV cá nhân để thực hành.",
    status: "rescheduled",
    changeReason: "Giảng viên có lịch công tác, buổi học đã được đổi giờ."
  }
];

const notifications = [
  {
    id: "noti-001",
    type: "session_rescheduled",
    title: "Đổi lịch",
    body: "Kỹ năng phỏng vấn chuyển sang 18:30 thứ 6.",
    sessionId: "session-003",
    createdAt: "2026-07-03T02:00:00.000Z",
    read: false
  },
  {
    id: "noti-002",
    type: "session_reminder",
    title: "Nhắc lịch",
    body: "Kỹ năng giao tiếp bắt đầu sau 24 giờ.",
    sessionId: "session-001",
    createdAt: "2026-07-02T02:00:00.000Z",
    read: false
  },
  {
    id: "noti-003",
    type: "class_announcement",
    title: "Thông báo lớp",
    body: "Vui lòng mang tài liệu buổi 05.",
    sessionId: "session-001",
    createdAt: "2026-06-20T02:00:00.000Z",
    read: true
  }
];

const adminUser = {
  id: "admin-001",
  fullName: "SVTC Admin",
  username: "admin",
  role: "operations"
};

const adminStudents = [
  {
    id: "student-001",
    studentCode: "SV001",
    fullName: "Lê Mạnh Thịnh",
    className: "SE-K20",
    email: "thinh@example.com",
    status: "active"
  },
  {
    id: "student-002",
    studentCode: "SV002",
    fullName: "Nguyễn Văn A",
    className: "SE-K20",
    email: "hocvien@example.com",
    status: "inactive"
  }
];

module.exports = {
  adminStudents,
  adminUser,
  student,
  classes,
  sessions,
  notifications
};
