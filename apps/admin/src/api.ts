const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:4000/api/v1';
const ADMIN_TOKEN_KEY = 'svtc_admin_access_token';

export interface AdminUser {
  id: string;
  fullName: string;
  username: string;
  role: string;
}

export interface AdminLoginResponse {
  accessToken: string;
  admin: AdminUser;
}

export interface StudentImportRow {
  id?: string;
  studentCode: string;
  fullName: string;
  className: string;
  email?: string | null;
  status?: string;
}

export interface AdminSessionItem {
  id: string;
  title: string;
  room: string;
  instructor: string;
  time: string;
  status: string;
}

export interface AdminCourseItem {
  id: string;
  code: string;
  name: string;
  description?: string | null;
  durationWeeks: number;
  status: string;
}

export interface AdminClassItem {
  id: string;
  code: string;
  name: string;
  instructor: string;
  courseName: string;
  status: string;
}

export interface AdminEnrollmentItem {
  id: string;
  studentCode: string;
  studentName: string;
  classCode: string;
  className: string;
  status: string;
}

export interface SendNotificationResponse {
  delivered: number;
  notification: {
    id: string;
    title: string;
    body: string;
    createdAt: string;
  };
}

interface ApiErrorPayload {
  message?: string;
}

export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

function getStoredAdminToken() {
  return localStorage.getItem(ADMIN_TOKEN_KEY);
}

function storeAdminToken(token: string) {
  localStorage.setItem(ADMIN_TOKEN_KEY, token);
}

function clearAdminToken() {
  localStorage.removeItem(ADMIN_TOKEN_KEY);
}

async function parseJson<T>(res: Response): Promise<T> {
  if (res.status === 204) {
    return undefined as T;
  }

  return (await res.json()) as T;
}

async function request<T>(path: string, init: RequestInit = {}) {
  const headers = new Headers(init.headers);
  const token = getStoredAdminToken();

  if (!headers.has('Content-Type') && init.body) {
    headers.set('Content-Type', 'application/json');
  }

  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const res = await fetch(`${BASE_URL}${path}`, {
    ...init,
    headers,
  });

  if (!res.ok) {
    const payload = await parseJson<ApiErrorPayload>(res).catch(() => undefined);
    throw new ApiError(payload?.message ?? 'Không thể kết nối API.', res.status);
  }

  return parseJson<T>(res);
}

export const API_CLIENT = {
  login: async (username: string, password: string) => {
    const response = await request<AdminLoginResponse>('/admin/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
    storeAdminToken(response.accessToken);
    return response;
  },

  logout: async () => {
    await request<void>('/admin/auth/logout', { method: 'POST' }).catch(() => undefined);
    clearAdminToken();
  },

  getStoredAdminToken,

  getCurrentAdmin: () => request<AdminUser>('/admin/me'),

  getStudents: () => request<StudentImportRow[]>('/admin/students'),

  getCourses: () => request<AdminCourseItem[]>('/admin/courses'),

  createCourse: (payload: Record<string, unknown>) =>
    request<AdminCourseItem>('/admin/courses', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getClasses: () => request<AdminClassItem[]>('/admin/classes'),

  createClass: (payload: Record<string, unknown>) =>
    request<AdminClassItem>('/admin/classes', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getEnrollments: () => request<AdminEnrollmentItem[]>('/admin/enrollments'),

  updateEnrollment: (id: string, status: string) =>
    request<{ id: string; status: string }>('/admin/enrollments', {
      method: 'PATCH',
      body: JSON.stringify({ id, status }),
    }),

  uploadStudents: (studentList: StudentImportRow[]) =>
    request<{ imported: number; failed: number; students: StudentImportRow[] }>('/admin/students/import', {
      method: 'POST',
      body: JSON.stringify({ students: studentList }),
    }),

  getSchedule: () => request<AdminSessionItem[]>('/admin/sessions'),

  createSession: (payload: Record<string, unknown>) =>
    request<AdminSessionItem>('/admin/sessions', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateSession: (id: string, payload: Record<string, unknown>) =>
    request<AdminSessionItem>(`/admin/sessions/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  deleteSession: (id: string) =>
    request<{ deleted: boolean }>(`/admin/sessions/${id}`, { method: 'DELETE' }),

  generateSchedule: (payload: Record<string, unknown>) =>
    request<AdminSessionItem[]>('/admin/schedule/generate', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  sendNotification: (title: string, content: string) =>
    request<SendNotificationResponse>('/admin/notifications', {
      method: 'POST',
      body: JSON.stringify({ title, content }),
    }),
};
