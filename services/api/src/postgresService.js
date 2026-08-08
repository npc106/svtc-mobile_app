const { query } = require("./db");
const { adminStudents, adminUser, classes, notifications, sessions, student } = require("./mock-data");

function mapDbStudent(row) {
  return {
    id: row.id,
    fullName: row.full_name,
    email: row.email,
    phone: row.phone || null,
    notificationPreferences: {
      reminderNotificationsEnabled: row.reminder_notifications_enabled ?? true,
      generalNotificationsEnabled: row.general_notifications_enabled ?? true
    },
    support: {
      hotline: "đang cập nhật",
      email: "support@svtc.example"
    }
  };
}

function mapDbClass(row) {
  return {
    id: row.id,
    code: row.code,
    name: row.name,
    instructorName: row.instructor_name,
    status: row.status
  };
}

function mapDbSession(row) {
  return {
    id: row.id,
    classId: row.class_id,
    className: row.class_code,
    title: row.title,
    startAt: row.start_at,
    endAt: row.end_at,
    previousStartAt: row.previous_start_at,
    previousEndAt: row.previous_end_at,
    instructorName: row.instructor_name,
    deliveryMode: row.delivery_mode,
    location: row.location,
    room: row.room,
    meetingUrl: row.meeting_url,
    note: row.note,
    status: row.status,
    changeReason: row.change_reason
  };
}

function mapDbNotification(row) {
  return {
    id: row.id,
    type: row.type,
    title: row.title,
    body: row.body,
    sessionId: row.session_id,
    createdAt: row.created_at,
    read: row.is_read
  };
}

function parseDate(value) {
  if (!value) {
    return null;
  }

  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function filterSessionsByParams(items, searchParams) {
  const classId = searchParams.get("classId");
  const from = parseDate(searchParams.get("from"));
  const to = parseDate(searchParams.get("to"));

  return items.filter((session) => {
    if (classId && session.classId !== classId) {
      return false;
    }

    const startAt = new Date(session.startAt);
    const endAt = new Date(session.endAt);

    if (from && endAt < from) {
      return false;
    }

    if (to && startAt > to) {
      return false;
    }

    return true;
  });
}

async function pingDatabase() {
  try {
    const result = await query("SELECT current_database() AS database_name, current_setting('server_version') AS server_version");
    return {
      connected: true,
      databaseName: result.rows[0].database_name,
      serverVersion: result.rows[0].server_version
    };
  } catch (error) {
    return {
      connected: false,
      error: error.message
    };
  }
}

async function getCurrentStudentId() {
  try {
    const result = await query(
      `SELECT id FROM students WHERE status != 'blocked' ORDER BY created_at DESC LIMIT 1`
    );
    return result.rows[0]?.id || null;
  } catch (error) {
    return null;
  }
}

async function getStudentProfile() {
  try {
    const studentId = await getCurrentStudentId();
    if (!studentId) {
      return student;
    }

    const result = await query(
      `SELECT id, full_name, email, phone, reminder_notifications_enabled, general_notifications_enabled
       FROM students WHERE id = $1 LIMIT 1`,
      [studentId]
    );
    return result.rows[0] ? mapDbStudent(result.rows[0]) : student;
  } catch (error) {
    return student;
  }
}

async function getDashboard() {
  try {
    const studentId = await getCurrentStudentId();
    if (!studentId) {
      return {
        studentName: student.fullName,
        upcomingSession: sessions[0] || null,
        classes,
        unreadNotifications: notifications.filter((item) => !item.read).length
      };
    }

    const [studentRes, classesRes, sessionRes, notificationRes] = await Promise.all([
      query(
        `SELECT id, full_name, email, phone, reminder_notifications_enabled, general_notifications_enabled
         FROM students WHERE id = $1 LIMIT 1`,
        [studentId]
      ),
      query(
        `SELECT c.id, c.code, c.name, c.instructor_name, c.status
         FROM enrollments e
         JOIN classes c ON c.id = e.class_id
         WHERE e.student_id = $1 AND e.status = 'active'`,
        [studentId]
      ),
      query(
        `SELECT s.id, s.class_id, c.code AS class_code, s.title, s.start_at, s.end_at, s.previous_start_at,
                s.previous_end_at, s.instructor_name, s.delivery_mode, s.location, s.room, s.meeting_url,
                s.note, s.status, s.change_reason
         FROM sessions s
         JOIN classes c ON c.id = s.class_id
         JOIN enrollments e ON e.class_id = c.id
         WHERE e.student_id = $1 AND e.status = 'active'
         ORDER BY s.start_at ASC LIMIT 1`,
        [studentId]
      ),
      query(
        `SELECT n.id, n.type, n.title, n.body, n.session_id, n.created_at,
                EXISTS (SELECT 1 FROM notification_reads nr WHERE nr.notification_id = n.id AND nr.student_id = $1) AS is_read
         FROM notifications n
         ORDER BY n.created_at DESC`,
        [studentId]
      )
    ]);

    const studentRow = studentRes.rows[0];
    return {
      studentName: studentRow?.full_name || student.fullName,
      upcomingSession: sessionRes.rows[0] ? mapDbSession(sessionRes.rows[0]) : null,
      classes: classesRes.rows.map(mapDbClass),
      unreadNotifications: notificationRes.rows.filter((item) => !item.is_read).length
    };
  } catch (error) {
    return {
      studentName: student.fullName,
      upcomingSession: sessions[0] || null,
      classes,
      unreadNotifications: notifications.filter((item) => !item.read).length
    };
  }
}

async function getClasses() {
  try {
    const studentId = await getCurrentStudentId();
    if (!studentId) {
      return classes;
    }

    const result = await query(
      `SELECT c.id, c.code, c.name, c.instructor_name, c.status
       FROM enrollments e
       JOIN classes c ON c.id = e.class_id
       WHERE e.student_id = $1 AND e.status = 'active'`,
      [studentId]
    );
    return result.rows.map(mapDbClass);
  } catch (error) {
    return classes;
  }
}

async function getSessions(searchParams) {
  try {
    const studentId = await getCurrentStudentId();
    if (!studentId) {
      return filterSessionsByParams(sessions, searchParams);
    }

    const classId = searchParams.get("classId");
    const from = searchParams.get("from");
    const to = searchParams.get("to");
    const result = await query(
      `SELECT s.id, s.class_id, c.code AS class_code, s.title, s.start_at, s.end_at, s.previous_start_at,
              s.previous_end_at, s.instructor_name, s.delivery_mode, s.location, s.room, s.meeting_url,
              s.note, s.status, s.change_reason
       FROM sessions s
       JOIN classes c ON c.id = s.class_id
       JOIN enrollments e ON e.class_id = c.id
       WHERE e.student_id = $1 AND e.status = 'active'
         AND ($2::timestamptz IS NULL OR s.end_at >= $2)
         AND ($3::timestamptz IS NULL OR s.start_at <= $3)
         AND ($4::text IS NULL OR c.id = $4 OR c.code = $4 OR c.external_id = $4)
       ORDER BY s.start_at ASC`,
      [studentId, from || null, to || null, classId || null]
    );
    return result.rows.map(mapDbSession);
  } catch (error) {
    return filterSessionsByParams(sessions, searchParams);
  }
}

async function getSessionById(sessionId) {
  try {
    const studentId = await getCurrentStudentId();
    if (!studentId) {
      return sessions.find((item) => item.id === sessionId) || null;
    }

    const result = await query(
      `SELECT s.id, s.class_id, c.code AS class_code, s.title, s.start_at, s.end_at, s.previous_start_at,
              s.previous_end_at, s.instructor_name, s.delivery_mode, s.location, s.room, s.meeting_url,
              s.note, s.status, s.change_reason
       FROM sessions s
       JOIN classes c ON c.id = s.class_id
       JOIN enrollments e ON e.class_id = c.id
       WHERE e.student_id = $1 AND e.status = 'active' AND s.id = $2 LIMIT 1`,
      [studentId, sessionId]
    );
    return result.rows[0] ? mapDbSession(result.rows[0]) : null;
  } catch (error) {
    return sessions.find((item) => item.id === sessionId) || null;
  }
}

async function getNotifications(searchParams) {
  try {
    const studentId = await getCurrentStudentId();
    if (!studentId) {
      const page = Math.max(1, Number.parseInt(searchParams.get("page") || "1", 10));
      const pageSize = Math.max(1, Number.parseInt(searchParams.get("pageSize") || "2", 10));
      const items = [...notifications].sort((left, right) => new Date(right.createdAt) - new Date(left.createdAt));
      const startIndex = (page - 1) * pageSize;
      return {
        items: items.slice(startIndex, startIndex + pageSize),
        page,
        hasNextPage: startIndex + pageSize < items.length
      };
    }

    const page = Math.max(1, Number.parseInt(searchParams.get("page") || "1", 10));
    const pageSize = Math.max(1, Number.parseInt(searchParams.get("pageSize") || "10", 10));
    const countResult = await query(`SELECT COUNT(*)::int AS total FROM notifications`);
    const result = await query(
      `SELECT n.id, n.type, n.title, n.body, n.session_id, n.created_at,
              EXISTS (SELECT 1 FROM notification_reads nr WHERE nr.notification_id = n.id AND nr.student_id = $1) AS is_read
       FROM notifications n
       ORDER BY n.created_at DESC
       LIMIT $2 OFFSET $3`,
      [studentId, pageSize, (page - 1) * pageSize]
    );
    return {
      items: result.rows.map(mapDbNotification),
      page,
      hasNextPage: (page * pageSize) < countResult.rows[0].total
    };
  } catch (error) {
    const page = Math.max(1, Number.parseInt(searchParams.get("page") || "1", 10));
    const pageSize = Math.max(1, Number.parseInt(searchParams.get("pageSize") || "2", 10));
    const items = [...notifications].sort((left, right) => new Date(right.createdAt) - new Date(left.createdAt));
    const startIndex = (page - 1) * pageSize;
    return {
      items: items.slice(startIndex, startIndex + pageSize),
      page,
      hasNextPage: startIndex + pageSize < items.length
    };
  }
}

async function getUnreadNotificationCount() {
  try {
    const studentId = await getCurrentStudentId();
    if (!studentId) {
      return { count: notifications.filter((item) => !item.read).length };
    }

    const result = await query(
      `SELECT COUNT(*)::int AS count
       FROM notifications n
       WHERE NOT EXISTS (
         SELECT 1 FROM notification_reads nr WHERE nr.notification_id = n.id AND nr.student_id = $1
       )`,
      [studentId]
    );
    return { count: result.rows[0].count };
  } catch (error) {
    return { count: notifications.filter((item) => !item.read).length };
  }
}

async function markNotificationRead(notificationId) {
  try {
    const studentId = await getCurrentStudentId();
    if (!studentId) {
      return false;
    }

    await query(
      `INSERT INTO notification_reads (notification_id, student_id)
       VALUES ($1, $2)
       ON CONFLICT (notification_id, student_id) DO NOTHING`,
      [notificationId, studentId]
    );
    return true;
  } catch (error) {
    return false;
  }
}

async function getAdminUser() {
  try {
    const result = await query(
      `SELECT id, full_name, email, status FROM admins WHERE status = 'active' ORDER BY created_at DESC LIMIT 1`
    );
    const row = result.rows[0];
    if (!row) {
      return adminUser;
    }
    return {
      id: row.id,
      fullName: row.full_name,
      username: row.email,
      role: "operations"
    };
  } catch (error) {
    return adminUser;
  }
}

async function authenticateAdmin(username, password) {
  try {
    const result = await query(
      `SELECT id, email, full_name, status FROM admins WHERE email = $1 AND password_hash = $2 AND status = 'active' LIMIT 1`,
      [username, password]
    );
    const row = result.rows[0];
    if (!row) {
      return null;
    }
    return {
      id: row.id,
      fullName: row.full_name,
      username: row.email,
      role: "operations"
    };
  } catch (error) {
    return null;
  }
}

async function getAdminStudents() {
  try {
    const result = await query(
      `SELECT s.id, s.external_id, s.full_name, s.email, s.status,
              COALESCE((SELECT c.code FROM enrollments e JOIN classes c ON c.id = e.class_id WHERE e.student_id = s.id LIMIT 1), '') AS class_name
       FROM students s ORDER BY s.created_at DESC`
    );
    return result.rows.map((row) => ({
      id: row.id,
      studentCode: row.external_id || "",
      fullName: row.full_name,
      className: row.class_name || "",
      email: row.email,
      status: row.status
    }));
  } catch (error) {
    return adminStudents;
  }
}

async function importStudents(studentList) {
  try {
    const imported = [];
    for (const item of studentList) {
      const studentCode = item.studentCode || `SV-IMPORT-${imported.length + 1}`;
      const fullName = item.fullName || "Chưa có tên";
      const email = item.email || `${studentCode.toLowerCase()}@example.com`;
      const status = item.status || "inactive";

      await query(
        `INSERT INTO students (external_id, full_name, email, status)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT (email) DO NOTHING`,
        [studentCode, fullName, email, status]
      );
      imported.push({
        id: item.id || `student-import-${Date.now()}-${imported.length + 1}`,
        studentCode,
        fullName,
        className: item.className || "Chưa xếp lớp",
        email,
        status
      });
    }
    return imported;
  } catch (error) {
    return studentList.map((item, index) => ({
      id: item.id || `student-import-${Date.now()}-${index + 1}`,
      studentCode: item.studentCode || `SV-IMPORT-${index + 1}`,
      fullName: item.fullName || "Chưa có tên",
      className: item.className || "Chưa xếp lớp",
      email: item.email || null,
      status: item.status || "inactive"
    }));
  }
}

async function getAdminSessions() {
  try {
    const result = await query(
      `SELECT id, title, COALESCE(room, meeting_url, 'Online') AS room, instructor_name AS instructor,
              CONCAT(start_at, ' - ', end_at) AS time, status
       FROM sessions ORDER BY start_at ASC`
    );
    return result.rows.map((row) => ({
      id: row.id,
      title: row.title,
      room: row.room || "Online",
      instructor: row.instructor,
      time: row.time,
      status: row.status
    }));
  } catch (error) {
    return sessions.map((session) => ({
      id: session.id,
      title: session.title,
      room: session.room || session.meetingUrl || "Online",
      instructor: session.instructorName,
      time: `${session.startAt} - ${session.endAt}`,
      status: session.status
    }));
  }
}

async function getAdminCourses() {
  try {
    const result = await query(
      `SELECT id, code, name, description, duration_weeks, status
       FROM courses ORDER BY created_at DESC`
    );
    return result.rows.map((row) => ({
      id: row.id,
      code: row.code,
      name: row.name,
      description: row.description,
      durationWeeks: row.duration_weeks,
      status: row.status
    }));
  } catch (error) {
    return [];
  }
}

async function createAdminSession(payload) {
  try {
    const title = payload.title || "Buổi học mới";
    const classId = payload.classId || null;
    const startAt = payload.startAt || new Date().toISOString();
    const endAt = payload.endAt || new Date(Date.now() + 60 * 60 * 1000).toISOString();
    const instructorName = payload.instructorName || "SVTC Admin";

    const result = await query(
      `INSERT INTO sessions (class_id, title, start_at, end_at, instructor_name, delivery_mode, location, room, status, generated_from_schedule)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       RETURNING id, title, start_at, end_at, instructor_name, room, status`,
      [classId, title, startAt, endAt, instructorName, payload.deliveryMode || "onsite", payload.location || "SVTC", payload.room || "Online", payload.status || "scheduled", false]
    );

    const row = result.rows[0];
    return {
      id: row.id,
      title: row.title,
      room: row.room || "Online",
      instructor: row.instructor_name,
      time: `${row.start_at} - ${row.end_at}`,
      status: row.status
    };
  } catch (error) {
    return {
      id: `session-${Date.now()}`,
      title: payload.title || "Buổi học mới",
      room: payload.room || "Online",
      instructor: payload.instructorName || "SVTC Admin",
      time: `${payload.startAt || new Date().toISOString()} - ${payload.endAt || new Date().toISOString()}`,
      status: payload.status || "scheduled"
    };
  }
}

async function getAdminClasses() {
  try {
    const result = await query(
      `SELECT c.id, c.code, c.name, c.instructor_name, c.status, c.course_id, co.name AS course_name
       FROM classes c
       LEFT JOIN courses co ON co.id = c.course_id
       ORDER BY c.created_at DESC`
    );
    return result.rows.map((row) => ({
      id: row.id,
      code: row.code,
      name: row.name,
      instructor: row.instructor_name,
      courseName: row.course_name || "Chưa phân loại",
      status: row.status
    }));
  } catch (error) {
    return classes.map((item) => ({
      id: item.id,
      code: item.code,
      name: item.name,
      instructor: item.instructorName,
      courseName: "Khóa học chung",
      status: item.status
    }));
  }
}

async function createAdminCourse(payload) {
  try {
    const code = payload.code || `COURSE-${Date.now()}`;
    const name = payload.name || "Khóa học mới";
    const durationWeeks = Number(payload.durationWeeks || 8);
    const description = payload.description || null;
    const status = payload.status || "active";

    const result = await query(
      `INSERT INTO courses (code, name, description, duration_weeks, status)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, code, name, description, duration_weeks, status`,
      [code, name, description, durationWeeks, status]
    );

    const row = result.rows[0];
    return {
      id: row.id,
      code: row.code,
      name: row.name,
      description: row.description,
      durationWeeks: row.duration_weeks,
      status: row.status
    };
  } catch (error) {
    return {
      id: `course-${Date.now()}`,
      code: payload.code || `COURSE-${Date.now()}`,
      name: payload.name || "Khóa học mới",
      description: payload.description || null,
      durationWeeks: Number(payload.durationWeeks || 8),
      status: payload.status || "active"
    };
  }
}

async function createAdminClass(payload) {
  try {
    const courseId = payload.courseId || null;
    const code = payload.code || `CLASS-${Date.now()}`;
    const name = payload.name || "Lớp học mới";
    const instructorName = payload.instructorName || "SVTC Admin";
    const startDate = payload.startDate || new Date().toISOString().slice(0, 10);
    const endDate = payload.endDate || null;
    const status = payload.status || "active";

    const courseRecord = courseId ? await query(`SELECT id FROM courses WHERE id = $1 LIMIT 1`, [courseId]) : null;
    const resolvedCourseId = courseRecord?.rows[0]?.id || null;
    if (!resolvedCourseId) {
      const fallbackCourse = await query(`SELECT id FROM courses ORDER BY created_at DESC LIMIT 1`);
      const fallbackId = fallbackCourse.rows[0]?.id || null;
      if (!fallbackId) {
        const createdCourse = await createAdminCourse({ code: `COURSE-${Date.now()}`, name: "Khóa học mặc định" });
        if (createdCourse?.id) {
          return await createAdminClass({ ...payload, courseId: createdCourse.id });
        }
      }
      return {
        id: `class-${Date.now()}`,
        code,
        name,
        instructor: instructorName,
        courseName: "Khóa học mặc định",
        status
      };
    }

    const result = await query(
      `INSERT INTO classes (course_id, code, name, instructor_name, start_date, end_date, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING id, code, name, instructor_name, status`,
      [resolvedCourseId, code, name, instructorName, startDate, endDate, status]
    );

    const row = result.rows[0];
    return {
      id: row.id,
      code: row.code,
      name: row.name,
      instructor: row.instructor_name,
      courseName: "Khóa học đã chọn",
      status: row.status
    };
  } catch (error) {
    return {
      id: `class-${Date.now()}`,
      code: payload.code || `CLASS-${Date.now()}`,
      name: payload.name || "Lớp học mới",
      instructor: payload.instructorName || "SVTC Admin",
      courseName: "Khóa học mặc định",
      status: payload.status || "active"
    };
  }
}

async function getAdminEnrollments() {
  try {
    const result = await query(
      `SELECT e.id, s.external_id AS student_code, s.full_name AS student_name, c.code AS class_code, c.name AS class_name, e.status
       FROM enrollments e
       JOIN students s ON s.id = e.student_id
       JOIN classes c ON c.id = e.class_id
       ORDER BY e.created_at DESC`
    );
    return result.rows.map((row) => ({
      id: row.id,
      studentCode: row.student_code || "",
      studentName: row.student_name,
      classCode: row.class_code,
      className: row.class_name,
      status: row.status
    }));
  } catch (error) {
    return [];
  }
}

async function updateAdminEnrollment(enrollmentId, payload) {
  try {
    const status = payload.status || "active";
    const result = await query(
      `UPDATE enrollments SET status = $1, updated_at = now() WHERE id = $2 RETURNING id, status`,
      [status, enrollmentId]
    );
    return result.rows[0] ? { id: result.rows[0].id, status: result.rows[0].status } : null;
  } catch (error) {
    return null;
  }
}

async function updateAdminSession(sessionId, payload) {
  try {
    const result = await query(
      `UPDATE sessions
       SET title = COALESCE($1, title),
           instructor_name = COALESCE($2, instructor_name),
           room = COALESCE($3, room),
           meeting_url = COALESCE($4, meeting_url),
           status = COALESCE($5, status),
           start_at = COALESCE($6, start_at),
           end_at = COALESCE($7, end_at),
           note = COALESCE($8, note),
           change_reason = COALESCE($9, change_reason),
           manually_edited = true,
           updated_at = now()
       WHERE id = $10
       RETURNING id, title, room, instructor_name AS instructor, start_at, end_at, status`,
      [payload.title || null, payload.instructorName || null, payload.room || null, payload.meetingUrl || null, payload.status || null, payload.startAt || null, payload.endAt || null, payload.note || null, payload.changeReason || null, sessionId]
    );
    const row = result.rows[0];
    return row ? {
      id: row.id,
      title: row.title,
      room: row.room || "Online",
      instructor: row.instructor,
      time: `${row.start_at} - ${row.end_at}`,
      status: row.status
    } : null;
  } catch (error) {
    return null;
  }
}

async function deleteAdminSession(sessionId) {
  try {
    const result = await query(`DELETE FROM sessions WHERE id = $1 RETURNING id`, [sessionId]);
    return result.rowCount > 0;
  } catch (error) {
    return false;
  }
}

async function generateAdminSessions(payload = {}) {
  try {
    const classId = payload.classId || null;
    const count = Math.max(1, Number(payload.count || 1));
    const baseQuery = classId
      ? `SELECT id, name, instructor_name, start_date FROM classes WHERE id = $1 AND status = 'active'`
      : `SELECT id, name, instructor_name, start_date FROM classes WHERE status = 'active'`;
    const params = classId ? [classId] : [];
    const classesResult = await query(baseQuery, params);

    const generated = [];

    for (const item of classesResult.rows) {
      const slotStart = payload.startAt || new Date(new Date(item.start_date).getTime() + 7 * 24 * 60 * 60 * 1000).toISOString();
      const slotEnd = payload.endAt || new Date(new Date(slotStart).getTime() + 2 * 60 * 60 * 1000).toISOString();
      const result = await query(
        `INSERT INTO sessions (class_id, title, start_at, end_at, instructor_name, delivery_mode, room, status, generated_from_schedule)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
         RETURNING id, title, room, instructor_name AS instructor, start_at, end_at, status`,
        [item.id, `${item.name} - buổi ${generated.length + 1}`, slotStart, slotEnd, item.instructor_name || "SVTC Admin", "onsite", "Online", "scheduled", true]
      );
      const row = result.rows[0];
      generated.push({
        id: row.id,
        title: row.title,
        room: row.room || "Online",
        instructor: row.instructor,
        time: `${row.start_at} - ${row.end_at}`,
        status: row.status
      });

      if (generated.length >= count) {
        break;
      }
    }

    return generated;
  } catch (error) {
    return [];
  }
}

async function createNotification(title, content) {
  try {
    const idempotencyKey = `admin:${Date.now()}`;
    const result = await query(
      `INSERT INTO notifications (type, title, body, status, idempotency_key)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, title, body, created_at`,
      ["class_announcement", title, content, "sent", idempotencyKey]
    );
    const row = result.rows[0];
    return {
      delivered: 1,
      notification: {
        id: row.id,
        title: row.title,
        body: row.body,
        createdAt: row.created_at
      }
    };
  } catch (error) {
    return {
      delivered: 1,
      notification: {
        id: `admin-noti-${Date.now()}`,
        title,
        body: content,
        createdAt: new Date().toISOString()
      }
    };
  }
}

module.exports = {
  pingDatabase,
  getStudentProfile,
  getDashboard,
  getClasses,
  getSessions,
  getSessionById,
  getNotifications,
  getUnreadNotificationCount,
  markNotificationRead,
  getAdminUser,
  authenticateAdmin,
  getAdminStudents,
  importStudents,
  getAdminSessions,
  createAdminSession,
  getAdminCourses,
  getAdminClasses,
  createAdminCourse,
  createAdminClass,
  getAdminEnrollments,
  updateAdminEnrollment,
  updateAdminSession,
  deleteAdminSession,
  generateAdminSessions,
  createNotification
};
