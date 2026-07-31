BEGIN;

INSERT INTO system_settings (
  brand_name,
  center_name,
  center_address,
  hotline,
  support_email,
  timezone
) VALUES (
  'SVTC',
  'SVTC',
  'Dang cap nhat',
  'Dang cap nhat',
  'support@svtc.example',
  'Asia/Ho_Chi_Minh'
) ON CONFLICT DO NOTHING;

INSERT INTO admins (
  email,
  password_hash,
  full_name,
  status
) VALUES (
  'admin@svtc.example',
  'replace_with_bcrypt_hash',
  'SVTC Admin',
  'active'
) ON CONFLICT (email) DO NOTHING;

INSERT INTO students (
  external_id,
  full_name,
  email,
  phone,
  status
) VALUES
  ('SV001', 'Le Manh Thinh', 'thinh@example.com', '0900000001', 'active'),
  ('SV002', 'Nguyen Van A', 'hocvien@example.com', '0900000002', 'inactive')
ON CONFLICT (email) DO NOTHING;

INSERT INTO courses (
  code,
  name,
  description,
  duration_weeks,
  status
) VALUES (
  'SVTC-KNGT',
  'Ky nang giao tiep',
  'Khoa hoc demo cho MVP',
  6,
  'active'
) ON CONFLICT (code) DO NOTHING;

INSERT INTO classes (
  course_id,
  external_id,
  code,
  name,
  instructor_name,
  start_date,
  end_date,
  default_delivery_mode,
  default_location,
  room,
  status
)
SELECT
  courses.id,
  'CLASS-001',
  'SVTC-KNGT-01',
  'Ky nang giao tiep lop 01',
  'Nguyen Minh Anh',
  DATE '2026-07-06',
  DATE '2026-08-17',
  'onsite',
  'Co so SVTC',
  'Phong A2',
  'active'
FROM courses
WHERE courses.code = 'SVTC-KNGT'
ON CONFLICT (code) DO NOTHING;

INSERT INTO class_weekly_schedules (
  class_id,
  day_of_week,
  start_time,
  end_time,
  delivery_mode,
  room
)
SELECT
  classes.id,
  1,
  TIME '08:00',
  TIME '10:00',
  'onsite',
  'Phong A2'
FROM classes
WHERE classes.code = 'SVTC-KNGT-01'
ON CONFLICT (class_id, day_of_week, start_time) DO NOTHING;

INSERT INTO enrollments (
  student_id,
  class_id,
  status
)
SELECT
  students.id,
  classes.id,
  'active'
FROM students
CROSS JOIN classes
WHERE students.email = 'thinh@example.com'
  AND classes.code = 'SVTC-KNGT-01'
ON CONFLICT (student_id, class_id) DO NOTHING;

INSERT INTO sessions (
  class_id,
  external_id,
  title,
  start_at,
  end_at,
  instructor_name,
  delivery_mode,
  location,
  room,
  note,
  status,
  generated_from_schedule,
  schedule_key
)
SELECT
  classes.id,
  'SESSION-001',
  'Ky nang giao tiep buoi 05',
  TIMESTAMPTZ '2026-07-06 01:00:00+00',
  TIMESTAMPTZ '2026-07-06 03:00:00+00',
  'Nguyen Minh Anh',
  'onsite',
  'Co so SVTC',
  'Phong A2',
  'Mang theo tai lieu buoi truoc.',
  'scheduled',
  true,
  classes.id || ':2026-07-06:08:00'
FROM classes
WHERE classes.code = 'SVTC-KNGT-01'
ON CONFLICT (external_id) DO NOTHING;

INSERT INTO notifications (
  class_id,
  session_id,
  type,
  title,
  body,
  status,
  idempotency_key
)
SELECT
  classes.id,
  sessions.id,
  'session_reminder',
  'Nhac lich',
  'Ky nang giao tiep bat dau sau 24 gio.',
  'sent',
  'seed:session-reminder:SESSION-001'
FROM classes
JOIN sessions ON sessions.class_id = classes.id
WHERE classes.code = 'SVTC-KNGT-01'
  AND sessions.external_id = 'SESSION-001'
ON CONFLICT (idempotency_key) DO NOTHING;

COMMIT;
