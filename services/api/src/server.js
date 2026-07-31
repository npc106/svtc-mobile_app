const http = require("node:http");
const { URL } = require("node:url");
const { adminStudents, adminUser, classes, notifications, sessions, student } = require("./mock-data");

const PORT = Number(process.env.PORT || 4000);
const API_PREFIX = "/api/v1";
const MOCK_ADMIN_TOKEN = "mock-admin-access-token";

function sendJson(res, statusCode, payload) {
  const body = payload === undefined ? "" : JSON.stringify(payload);
  res.writeHead(statusCode, {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET,POST,PATCH,PUT,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Content-Type": "application/json; charset=utf-8"
  });
  res.end(body);
}

function sendNoContent(res) {
  res.writeHead(204, {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET,POST,PATCH,PUT,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization"
  });
  res.end();
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
      if (body.length > 1024 * 1024) {
        req.destroy();
        reject(new Error("Request body too large"));
      }
    });
    req.on("end", () => {
      if (!body) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(body));
      } catch (error) {
        reject(error);
      }
    });
    req.on("error", reject);
  });
}

function isAuthenticated(req) {
  const auth = req.headers.authorization || "";
  return auth.startsWith("Bearer ");
}

function isAdminAuthenticated(req) {
  const auth = req.headers.authorization || "";
  return auth === `Bearer ${MOCK_ADMIN_TOKEN}`;
}

function requireAuth(req, res) {
  if (isAuthenticated(req)) {
    return true;
  }

  sendJson(res, 401, {
    code: "UNAUTHORIZED",
    message: "Missing or invalid bearer token."
  });
  return false;
}

function requireAdminAuth(req, res) {
  if (isAdminAuthenticated(req)) {
    return true;
  }

  sendJson(res, 401, {
    code: "ADMIN_UNAUTHORIZED",
    message: "Missing or invalid admin token."
  });
  return false;
}

function dashboard() {
  return {
    studentName: student.fullName,
    upcomingSession: sessions[0] || null,
    classes,
    unreadNotifications: notifications.filter((item) => !item.read).length
  };
}

function authResponse() {
  return {
    accessToken: "mock-access-token",
    refreshToken: "mock-refresh-token",
    student
  };
}

function adminAuthResponse() {
  return {
    accessToken: MOCK_ADMIN_TOKEN,
    admin: adminUser
  };
}

function adminSessionList() {
  return sessions.map((session) => ({
    id: session.id,
    title: session.title,
    room: session.room || session.meetingUrl || "Online",
    instructor: session.instructorName,
    time: `${session.startAt} - ${session.endAt}`,
    status: session.status
  }));
}

function filterSessions(searchParams) {
  const classId = searchParams.get("classId");
  return sessions.filter((session) => !classId || session.classId === classId);
}

async function handleApi(req, res, url) {
  const method = req.method || "GET";
  const pathname = url.pathname;

  if (method === "OPTIONS") {
    sendNoContent(res);
    return;
  }

  if (pathname === "/health" && method === "GET") {
    sendJson(res, 200, {
      status: "ok",
      service: "svtc-api",
      timestamp: new Date().toISOString()
    });
    return;
  }

  if (pathname === `${API_PREFIX}/auth/google` && method === "POST") {
    const body = await readJsonBody(req);
    if (!body.idToken || !body.deviceId) {
      sendJson(res, 400, {
        code: "BAD_REQUEST",
        message: "idToken and deviceId are required."
      });
      return;
    }
    sendJson(res, 200, authResponse());
    return;
  }

  if (pathname === `${API_PREFIX}/auth/refresh` && method === "POST") {
    sendJson(res, 200, authResponse());
    return;
  }

  if (pathname === `${API_PREFIX}/auth/logout` && method === "POST") {
    sendNoContent(res);
    return;
  }

  if (pathname === `${API_PREFIX}/admin/auth/login` && method === "POST") {
    const body = await readJsonBody(req);
    if (body.username === "admin" && body.password === "admin123") {
      sendJson(res, 200, adminAuthResponse());
      return;
    }

    sendJson(res, 401, {
      code: "INVALID_ADMIN_CREDENTIALS",
      message: "Tên đăng nhập hoặc mật khẩu không đúng."
    });
    return;
  }

  if (pathname === `${API_PREFIX}/admin/auth/logout` && method === "POST") {
    sendNoContent(res);
    return;
  }

  if (pathname.startsWith(`${API_PREFIX}/admin`) && !requireAdminAuth(req, res)) {
    return;
  }

  if (pathname === `${API_PREFIX}/admin/me` && method === "GET") {
    sendJson(res, 200, adminUser);
    return;
  }

  if (pathname === `${API_PREFIX}/admin/students` && method === "GET") {
    sendJson(res, 200, adminStudents);
    return;
  }

  if (pathname === `${API_PREFIX}/admin/students/import` && method === "POST") {
    const body = await readJsonBody(req);
    const incomingStudents = Array.isArray(body.students) ? body.students : [];
    const imported = incomingStudents.map((item, index) => ({
      id: item.id || `student-import-${Date.now()}-${index + 1}`,
      studentCode: item.studentCode || `SV-IMPORT-${index + 1}`,
      fullName: item.fullName || "Chưa có tên",
      className: item.className || "Chưa xếp lớp",
      email: item.email || null,
      status: item.status || "inactive"
    }));

    adminStudents.splice(0, adminStudents.length, ...imported);
    sendJson(res, 200, {
      imported: imported.length,
      failed: 0,
      students: adminStudents
    });
    return;
  }

  if (pathname === `${API_PREFIX}/admin/sessions` && method === "GET") {
    sendJson(res, 200, adminSessionList());
    return;
  }

  if (pathname === `${API_PREFIX}/admin/notifications` && method === "POST") {
    const body = await readJsonBody(req);
    if (!body.title || !body.content) {
      sendJson(res, 400, {
        code: "BAD_REQUEST",
        message: "title and content are required."
      });
      return;
    }

    const notification = {
      id: `admin-noti-${Date.now()}`,
      type: "class_announcement",
      title: body.title,
      body: body.content,
      sessionId: null,
      createdAt: new Date().toISOString(),
      read: false
    };
    notifications.unshift(notification);
    sendJson(res, 201, {
      delivered: 1,
      notification
    });
    return;
  }

  if (pathname.startsWith(API_PREFIX) && !requireAuth(req, res)) {
    return;
  }

  if (pathname === `${API_PREFIX}/me` && method === "GET") {
    sendJson(res, 200, student);
    return;
  }

  if (pathname === `${API_PREFIX}/me/dashboard` && method === "GET") {
    sendJson(res, 200, dashboard());
    return;
  }

  if (pathname === `${API_PREFIX}/me/preferences` && method === "PATCH") {
    const body = await readJsonBody(req);
    student.notificationPreferences = {
      ...student.notificationPreferences,
      ...body
    };
    sendJson(res, 200, student);
    return;
  }

  const deviceMatch = pathname.match(new RegExp(`^${API_PREFIX}/me/devices/([^/]+)$`));
  if (deviceMatch && method === "PUT") {
    await readJsonBody(req);
    sendNoContent(res);
    return;
  }

  if (pathname === `${API_PREFIX}/me/classes` && method === "GET") {
    sendJson(res, 200, classes);
    return;
  }

  if (pathname === `${API_PREFIX}/me/sessions` && method === "GET") {
    sendJson(res, 200, filterSessions(url.searchParams));
    return;
  }

  const sessionMatch = pathname.match(new RegExp(`^${API_PREFIX}/me/sessions/([^/]+)$`));
  if (sessionMatch && method === "GET") {
    const session = sessions.find((item) => item.id === sessionMatch[1]);
    if (!session) {
      sendJson(res, 404, {
        code: "SESSION_NOT_FOUND",
        message: "Session not found or not visible."
      });
      return;
    }
    sendJson(res, 200, session);
    return;
  }

  if (pathname === `${API_PREFIX}/me/notifications` && method === "GET") {
    sendJson(res, 200, {
      items: notifications,
      page: 1,
      hasNextPage: false
    });
    return;
  }

  if (pathname === `${API_PREFIX}/me/notifications/unread-count` && method === "GET") {
    sendJson(res, 200, {
      count: notifications.filter((item) => !item.read).length
    });
    return;
  }

  const notificationReadMatch = pathname.match(
    new RegExp(`^${API_PREFIX}/me/notifications/([^/]+)/read$`)
  );
  if (notificationReadMatch && method === "PATCH") {
    const notification = notifications.find((item) => item.id === notificationReadMatch[1]);
    if (notification) {
      notification.read = true;
    }
    sendNoContent(res);
    return;
  }

  sendJson(res, 404, {
    code: "NOT_FOUND",
    message: "Route not found."
  });
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);

  handleApi(req, res, url).catch((error) => {
    sendJson(res, 500, {
      code: "INTERNAL_SERVER_ERROR",
      message: error.message
    });
  });
});

server.listen(PORT, () => {
  console.log(`SVTC API listening on http://localhost:${PORT}`);
});
