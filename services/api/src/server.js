const http = require("node:http");
const { URL } = require("node:url");
const {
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
} = require("./postgresService");
const { verifyGoogleIdToken } = require("./authService");
const { adminUser, student } = require("./mock-data");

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

function parseDate(value) {
  if (!value) {
    return null;
  }

  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

async function handleApi(req, res, url) {
  const method = req.method || "GET";
  const pathname = url.pathname;

  if (method === "OPTIONS") {
    sendNoContent(res);
    return;
  }

  if (pathname === "/health" && method === "GET") {
    const dbStatus = await pingDatabase();
    sendJson(res, 200, {
      status: "ok",
      service: "svtc-api",
      database: dbStatus,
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

    const verifiedStudent = await verifyGoogleIdToken(body.idToken);
    if (!verifiedStudent) {
      sendJson(res, 401, {
        code: "INVALID_GOOGLE_ID_TOKEN",
        message: "Google ID token không hợp lệ hoặc email chưa được kích hoạt."
      });
      return;
    }

    sendJson(res, 200, {
      accessToken: "mock-access-token",
      refreshToken: "mock-refresh-token",
      student: {
        id: verifiedStudent.id,
        fullName: verifiedStudent.fullName,
        email: verifiedStudent.email,
        phone: verifiedStudent.phone || null,
        notificationPreferences: {
          reminderNotificationsEnabled: verifiedStudent.reminderNotificationsEnabled ?? true,
          generalNotificationsEnabled: verifiedStudent.generalNotificationsEnabled ?? true
        },
        support: {
          hotline: "đang cập nhật",
          email: "support@svtc.example"
        }
      }
    });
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
    const adminUserFromDb = await authenticateAdmin(body.username, body.password);
    if (adminUserFromDb) {
      sendJson(res, 200, {
        accessToken: MOCK_ADMIN_TOKEN,
        admin: adminUserFromDb
      });
      return;
    }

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
    sendJson(res, 200, await getAdminUser());
    return;
  }

  if (pathname === `${API_PREFIX}/admin/courses` && method === "GET") {
    sendJson(res, 200, await getAdminCourses());
    return;
  }

  if (pathname === `${API_PREFIX}/admin/courses` && method === "POST") {
    const body = await readJsonBody(req);
    sendJson(res, 201, await createAdminCourse(body));
    return;
  }

  if (pathname === `${API_PREFIX}/admin/classes` && method === "GET") {
    sendJson(res, 200, await getAdminClasses());
    return;
  }

  if (pathname === `${API_PREFIX}/admin/classes` && method === "POST") {
    const body = await readJsonBody(req);
    sendJson(res, 201, await createAdminClass(body));
    return;
  }

  if (pathname === `${API_PREFIX}/admin/enrollments` && method === "GET") {
    sendJson(res, 200, await getAdminEnrollments());
    return;
  }

  if (pathname === `${API_PREFIX}/admin/enrollments` && method === "PATCH") {
    const body = await readJsonBody(req);
    const id = body.id || null;
    if (!id) {
      sendJson(res, 400, { code: "BAD_REQUEST", message: "id is required." });
      return;
    }
    const updated = await updateAdminEnrollment(id, body);
    sendJson(res, 200, updated || { id, status: body.status || "active" });
    return;
  }

  if (pathname === `${API_PREFIX}/admin/students` && method === "GET") {
    sendJson(res, 200, await getAdminStudents());
    return;
  }

  if (pathname === `${API_PREFIX}/admin/students/import` && method === "POST") {
    const body = await readJsonBody(req);
    const incomingStudents = Array.isArray(body.students) ? body.students : [];
    const imported = await importStudents(incomingStudents);
    const persistedStudents = await getAdminStudents();
    sendJson(res, 200, {
      imported: imported.length,
      failed: 0,
      students: persistedStudents
    });
    return;
  }

  if (pathname === `${API_PREFIX}/admin/sessions` && method === "GET") {
    sendJson(res, 200, await getAdminSessions());
    return;
  }

  if (pathname === `${API_PREFIX}/admin/sessions` && method === "POST") {
    const body = await readJsonBody(req);
    const created = await createAdminSession(body);
    sendJson(res, 201, created);
    return;
  }

  const sessionUpdateMatch = pathname.match(new RegExp(`^${API_PREFIX}/admin/sessions/([^/]+)$`));
  if (sessionUpdateMatch && method === "PATCH") {
    const body = await readJsonBody(req);
    const updated = await updateAdminSession(sessionUpdateMatch[1], body);
    sendJson(res, 200, updated || { id: sessionUpdateMatch[1] });
    return;
  }

  const sessionDeleteMatch = pathname.match(new RegExp(`^${API_PREFIX}/admin/sessions/([^/]+)$`));
  if (sessionDeleteMatch && method === "DELETE") {
    const deleted = await deleteAdminSession(sessionDeleteMatch[1]);
    sendJson(res, deleted ? 200 : 404, { deleted });
    return;
  }

  if (pathname === `${API_PREFIX}/admin/schedule/generate` && method === "POST") {
    const body = await readJsonBody(req);
    sendJson(res, 201, await generateAdminSessions(body));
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

    const response = await createNotification(body.title, body.content);
    sendJson(res, 201, response);
    return;
  }

  if (pathname.startsWith(API_PREFIX) && !requireAuth(req, res)) {
    return;
  }

  if (pathname === `${API_PREFIX}/me` && method === "GET") {
    sendJson(res, 200, await getStudentProfile());
    return;
  }

  if (pathname === `${API_PREFIX}/me/dashboard` && method === "GET") {
    sendJson(res, 200, await getDashboard());
    return;
  }

  if (pathname === `${API_PREFIX}/me/preferences` && method === "PATCH") {
    const body = await readJsonBody(req);
    const current = await getStudentProfile();
    current.notificationPreferences = {
      ...current.notificationPreferences,
      ...body
    };
    sendJson(res, 200, current);
    return;
  }

  const deviceMatch = pathname.match(new RegExp(`^${API_PREFIX}/me/devices/([^/]+)$`));
  if (deviceMatch && method === "PUT") {
    await readJsonBody(req);
    sendNoContent(res);
    return;
  }

  if (pathname === `${API_PREFIX}/me/classes` && method === "GET") {
    sendJson(res, 200, await getClasses());
    return;
  }

  if (pathname === `${API_PREFIX}/me/sessions` && method === "GET") {
    sendJson(res, 200, await getSessions(url.searchParams));
    return;
  }

  const sessionMatch = pathname.match(new RegExp(`^${API_PREFIX}/me/sessions/([^/]+)$`));
  if (sessionMatch && method === "GET") {
    const session = await getSessionById(sessionMatch[1]);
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
    sendJson(res, 200, await getNotifications(url.searchParams));
    return;
  }

  if (pathname === `${API_PREFIX}/me/notifications/unread-count` && method === "GET") {
    sendJson(res, 200, await getUnreadNotificationCount());
    return;
  }

  const notificationReadMatch = pathname.match(
    new RegExp(`^${API_PREFIX}/me/notifications/([^/]+)/read$`)
  );
  if (notificationReadMatch && method === "PATCH") {
    await markNotificationRead(notificationReadMatch[1]);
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
