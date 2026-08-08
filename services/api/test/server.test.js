const test = require("node:test");
const assert = require("node:assert/strict");
const { spawn } = require("node:child_process");
const path = require("node:path");

let child;

async function waitForServer(port) {
  const startedAt = Date.now();
  while (Date.now() - startedAt < 5000) {
    try {
      const res = await fetch(`http://127.0.0.1:${port}/health`);
      if (res.ok) {
        return;
      }
    } catch {
      // ignore and retry
    }

    await new Promise((resolve) => setTimeout(resolve, 100));
  }

  throw new Error("Server did not start in time");
}

async function request(pathname, init = {}) {
  const res = await fetch(`http://127.0.0.1:4101${pathname}`, {
    ...init,
    headers: {
      Authorization: "Bearer mock-access-token",
      ...(init.headers || {})
    }
  });

  const body = await res.text();
  return {
    status: res.status,
    body: body ? JSON.parse(body) : undefined
  };
}

async function requestAdmin(pathname, init = {}) {
  return request(pathname, {
    ...init,
    headers: {
      Authorization: "Bearer mock-admin-access-token",
      ...(init.headers || {})
    }
  });
}

test.before(async () => {
  child = spawn(process.execPath, ["src/server.js"], {
    cwd: path.resolve(__dirname, ".."),
    env: { ...process.env, PORT: "4101" },
    stdio: ["ignore", "pipe", "pipe"]
  });

  child.stdout.on("data", (chunk) => {
    // keep output quiet in tests
  });

  child.stderr.on("data", (chunk) => {
    // keep output quiet in tests
  });

  await waitForServer(4101);
});

test.after(() => {
  if (child) {
    child.kill("SIGTERM");
  }
});

test("filters sessions by date range and class", async () => {
  const response = await request("/api/v1/me/sessions?from=2026-07-06T00:00:00.000Z&to=2026-07-07T23:59:59.999Z&classId=class-001");

  assert.equal(response.status, 200);
  assert.deepEqual(response.body.map((item) => item.id), ["session-001"]);
});

test("paginates notifications", async () => {
  const response = await request("/api/v1/me/notifications?page=2");

  assert.equal(response.status, 200);
  assert.equal(response.body.items.length, 1);
  assert.equal(response.body.page, 2);
  assert.equal(response.body.hasNextPage, false);
});

test("admin courses endpoint returns courses", async () => {
  const response = await requestAdmin("/api/v1/admin/courses");

  assert.equal(response.status, 200);
  assert.ok(Array.isArray(response.body));
});

test("admin can create a session", async () => {
  const response = await requestAdmin("/api/v1/admin/sessions", {
    method: "POST",
    body: JSON.stringify({
      title: "Buổi kiểm tra admin",
      classId: "class-001",
      startAt: "2026-08-10T10:00:00.000Z",
      endAt: "2026-08-10T12:00:00.000Z",
      instructorName: "Admin Test"
    })
  });

  assert.equal(response.status, 201);
  assert.equal(response.body.title, "Buổi kiểm tra admin");
});
