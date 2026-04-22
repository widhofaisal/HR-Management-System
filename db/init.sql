-- ============================================================
-- HRD System – Initial Schema & Seed Data
-- This file is auto-run by PostgreSQL on first container start
-- ============================================================

-- Enable pgcrypto for bcrypt password hashing
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ----------------------------------------------------------------
-- USERS  (HRD, Team Leader, Team Member logins)
-- ----------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
  id            SERIAL PRIMARY KEY,
  nik           VARCHAR(20)  UNIQUE NOT NULL,
  nama          VARCHAR(100) NOT NULL,
  email         VARCHAR(100) UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role          VARCHAR(20)  NOT NULL CHECK (role IN ('hrd', 'team-leader', 'team-member')),
  departemen    VARCHAR(50),
  posisi        VARCHAR(50),
  created_at    TIMESTAMPTZ  DEFAULT NOW(),
  updated_at    TIMESTAMPTZ  DEFAULT NOW()
);

-- ----------------------------------------------------------------
-- EMPLOYEES  (karyawan yang sedang probation)
-- ----------------------------------------------------------------
CREATE TABLE IF NOT EXISTS employees (
  id               SERIAL PRIMARY KEY,
  nik              VARCHAR(20)  UNIQUE NOT NULL,
  nama             VARCHAR(100) NOT NULL,
  departemen       VARCHAR(50)  NOT NULL,
  posisi           VARCHAR(50)  NOT NULL,
  email            VARCHAR(100),
  tanggal_masuk    DATE,
  mulai_probation  DATE         NOT NULL,
  akhir_probation  DATE,
  status           VARCHAR(20)  NOT NULL DEFAULT 'pending'
                   CHECK (status IN ('pending', 'lulus', 'tidak-lulus', 'warning')),
  team_leader_id   INTEGER      REFERENCES users(id) ON DELETE SET NULL,
  created_by       INTEGER      REFERENCES users(id) ON DELETE SET NULL,
  created_at       TIMESTAMPTZ  DEFAULT NOW(),
  updated_at       TIMESTAMPTZ  DEFAULT NOW()
);

-- ----------------------------------------------------------------
-- PENILAIAN  (hasil evaluasi probation)
-- ----------------------------------------------------------------
CREATE TABLE IF NOT EXISTS penilaian (
  id                   SERIAL PRIMARY KEY,
  employee_id          INTEGER      NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  team_leader_id       INTEGER      NOT NULL REFERENCES users(id),
  tanggal_penilaian    TIMESTAMPTZ  DEFAULT NOW(),
  nilai_total          DECIMAL(4,2),
  status               VARCHAR(20)  DEFAULT 'submitted'
                       CHECK (status IN ('draft', 'submitted')),
  catatan_team_leader  TEXT,
  catatan_hrd          TEXT,
  approved_by          INTEGER      REFERENCES users(id),
  created_at           TIMESTAMPTZ  DEFAULT NOW(),
  updated_at           TIMESTAMPTZ  DEFAULT NOW()
);

-- ----------------------------------------------------------------
-- PENILAIAN_DETAIL  (skor per aspek)
-- ----------------------------------------------------------------
CREATE TABLE IF NOT EXISTS penilaian_detail (
  id            SERIAL PRIMARY KEY,
  penilaian_id  INTEGER     NOT NULL REFERENCES penilaian(id) ON DELETE CASCADE,
  kategori      VARCHAR(100) NOT NULL,
  aspek         VARCHAR(255) NOT NULL,
  nilai         SMALLINT    NOT NULL CHECK (nilai >= 1 AND nilai <= 10),
  alasan        TEXT,        -- wajib diisi jika nilai < 6
  created_at    TIMESTAMPTZ  DEFAULT NOW()
);

-- ----------------------------------------------------------------
-- SEED DATA
-- Default password for all demo accounts: password123
-- ----------------------------------------------------------------

-- HRD user
INSERT INTO users (nik, nama, email, password_hash, role, departemen, posisi)
VALUES (
  'HRD001',
  'Siti Nurhaliza',
  'siti.nurhaliza@sumbermasan.co.id',
  crypt('password123', gen_salt('bf', 10)),
  'hrd',
  'Human Resources',
  'HR Manager'
) ON CONFLICT (nik) DO NOTHING;

-- Team Leader users
INSERT INTO users (nik, nama, email, password_hash, role, departemen, posisi)
VALUES
  (
    'TL001',
    'Ahmad Hidayat',
    'ahmad.hidayat@sumbermasan.co.id',
    crypt('password123', gen_salt('bf', 10)),
    'team-leader',
    'Production',
    'Production Supervisor'
  ),
  (
    'TL002',
    'Baskara Putra',
    'baskara.putra@sumbermasan.co.id',
    crypt('password123', gen_salt('bf', 10)),
    'team-leader',
    'Quality Control',
    'QC Supervisor'
  )
ON CONFLICT (nik) DO NOTHING;

-- Team Member (sample karyawan yang bisa login untuk lihat hasil sendiri)
INSERT INTO users (nik, nama, email, password_hash, role, departemen, posisi)
VALUES
  (
    'EMP001',
    'Budi Santoso',
    'budi.santoso@sumbermasan.co.id',
    crypt('password123', gen_salt('bf', 10)),
    'team-member',
    'Production',
    'Production Operator'
  ),
  (
    'EMP009',
    'Indah Permata',
    'indah.permata@sumbermasan.co.id',
    crypt('password123', gen_salt('bf', 10)),
    'team-member',
    'Production',
    'Production Operator'
  )
ON CONFLICT (nik) DO NOTHING;

-- ----------------------------------------------------------------
-- SEED: Employees
-- ----------------------------------------------------------------
INSERT INTO employees (nik, nama, departemen, posisi, email, mulai_probation, akhir_probation, status, team_leader_id, created_by)
SELECT
  e.nik, e.nama, e.departemen, e.posisi, e.email,
  e.mulai_probation::DATE,
  (e.mulai_probation::DATE + INTERVAL '90 days')::DATE,
  e.status,
  (SELECT id FROM users WHERE nik = 'TL001'),
  (SELECT id FROM users WHERE nik = 'HRD001')
FROM (VALUES
  ('EMP001', 'Budi Santoso',     'Production',     'Operator',    'budi@example.com',   '2025-01-01', 'lulus'),
  ('EMP002', 'Siti Nurhaliza',   'Quality Control', 'Inspector',  'sn@example.com',     '2025-01-05', 'lulus'),
  ('EMP003', 'Ahmad Wijaya',     'Warehouse',      'Staff',       'aw@example.com',     '2025-01-10', 'tidak-lulus'),
  ('EMP004', 'Dewi Kartika',     'Production',     'Operator',    'dk@example.com',     '2025-01-15', 'lulus'),
  ('EMP005', 'Eko Prasetyo',     'Maintenance',    'Technician',  'ep@example.com',     '2025-01-20', 'lulus'),
  ('EMP006', 'Fitri Handayani',  'Administration', 'Admin',       'fh@example.com',     '2025-01-25', 'lulus'),
  ('EMP007', 'Galih Nugroho',    'Production',     'Operator',    'gn@example.com',     '2025-02-01', 'warning'),
  ('EMP008', 'Hendra Kusuma',    'Quality Control', 'Inspector',  'hk@example.com',     '2025-02-05', 'lulus'),
  ('EMP009', 'Indah Permata',    'Production',     'Operator',    'ip@example.com',     '2025-02-10', 'pending'),
  ('EMP010', 'Joko Widodo',      'Warehouse',      'Staff',       'jw@example.com',     '2025-02-15', 'pending'),
  ('EMP011', 'Kartika Sari',     'Production',     'Operator',    'ks@example.com',     '2025-02-20', 'lulus'),
  ('EMP012', 'Lukman Hakim',     'Maintenance',    'Technician',  'lh@example.com',     '2025-02-25', 'lulus'),
  ('EMP013', 'Maya Anggraini',   'Quality Control', 'Inspector',  'ma@example.com',     '2025-03-01', 'lulus'),
  ('EMP014', 'Nur Hidayat',      'Production',     'Operator',    'nh@example.com',     '2025-03-05', 'lulus'),
  ('EMP015', 'Olivia Tan',       'Administration', 'Admin',       'ot@example.com',     '2025-03-10', 'lulus'),
  ('EMP016', 'Pandu Wijaya',     'Warehouse',      'Staff',       'pw@example.com',     '2025-03-15', 'lulus'),
  ('EMP017', 'Qori Amalia',      'Production',     'Operator',    'qa@example.com',     '2025-03-20', 'lulus'),
  ('EMP018', 'Rina Mulyani',     'Quality Control', 'Inspector',  'rm@example.com',     '2025-03-25', 'lulus'),
  ('EMP019', 'Samsul Arifin',    'Maintenance',    'Technician',  'sa@example.com',     '2025-04-01', 'pending'),
  ('EMP020', 'Tania Putri',      'Production',     'Operator',    'tp@example.com',     '2025-04-05', 'lulus'),
  ('EMP021', 'Umar Bakri',       'Warehouse',      'Staff',       'ub@example.com',     '2025-04-10', 'lulus'),
  ('EMP022', 'Vina Melinda',     'Administration', 'Admin',       'vm@example.com',     '2025-04-15', 'lulus'),
  ('EMP023', 'Wawan Setiawan',   'Production',     'Operator',    'ws@example.com',     '2025-04-20', 'lulus'),
  ('EMP024', 'Yuni Shara',       'Quality Control', 'Inspector',  'ys@example.com',     '2025-04-25', 'lulus')
) AS e(nik, nama, departemen, posisi, email, mulai_probation, status)
ON CONFLICT (nik) DO NOTHING;

-- ----------------------------------------------------------------
-- SEED: Penilaian for EMP001 (Budi Santoso) - lulus
-- ----------------------------------------------------------------
WITH new_p AS (
  INSERT INTO penilaian (employee_id, team_leader_id, tanggal_penilaian, nilai_total, status, catatan_team_leader, catatan_hrd)
  SELECT
    (SELECT id FROM employees WHERE nik = 'EMP001'),
    (SELECT id FROM users WHERE nik = 'TL001'),
    '2025-04-01'::TIMESTAMPTZ,
    8.5,
    'submitted',
    'Budi menunjukkan kinerja yang sangat baik selama masa probation. Memiliki inisiatif tinggi dan mampu bekerja sama dengan tim. Disiplin dan selalu tepat waktu.',
    'Karyawan yang potensial dan memiliki komitmen tinggi. Direkomendasikan untuk diangkat menjadi karyawan tetap.'
  ON CONFLICT DO NOTHING
  RETURNING id
)
INSERT INTO penilaian_detail (penilaian_id, kategori, aspek, nilai)
SELECT new_p.id, d.kategori, d.aspek, d.nilai
FROM new_p,
(VALUES
  ('Kinerja & Produktivitas', 'Kemampuan menyelesaikan tugas tepat waktu', 8),
  ('Kinerja & Produktivitas', 'Kualitas hasil kerja', 9),
  ('Kinerja & Produktivitas', 'Inisiatif dalam bekerja', 8),
  ('Kinerja & Produktivitas', 'Kemampuan problem solving', 9),
  ('Kedisiplinan', 'Kehadiran dan ketepatan waktu', 9),
  ('Kedisiplinan', 'Kepatuhan terhadap prosedur kerja', 8),
  ('Kedisiplinan', 'Penggunaan waktu kerja yang efektif', 8),
  ('Sikap & Perilaku', 'Kerjasama dalam tim', 9),
  ('Sikap & Perilaku', 'Komunikasi dengan rekan kerja', 8),
  ('Sikap & Perilaku', 'Sikap dan etika kerja', 9),
  ('Sikap & Perilaku', 'Kemampuan menerima feedback', 8)
) AS d(kategori, aspek, nilai);

-- ----------------------------------------------------------------
-- SEED: Penilaian for EMP003 (Ahmad Wijaya) - tidak-lulus
-- ----------------------------------------------------------------
WITH new_p AS (
  INSERT INTO penilaian (employee_id, team_leader_id, tanggal_penilaian, nilai_total, status, catatan_team_leader, catatan_hrd)
  SELECT
    (SELECT id FROM employees WHERE nik = 'EMP003'),
    (SELECT id FROM users WHERE nik = 'TL001'),
    '2025-04-10'::TIMESTAMPTZ,
    5.5,
    'submitted',
    'Kinerja Ahmad kurang memuaskan. Sering terlambat dan kualitas kerja perlu ditingkatkan.',
    'Berdasarkan penilaian, karyawan tidak memenuhi standar minimum untuk diangkat menjadi karyawan tetap.'
  ON CONFLICT DO NOTHING
  RETURNING id
)
INSERT INTO penilaian_detail (penilaian_id, kategori, aspek, nilai, alasan)
SELECT new_p.id, d.kategori, d.aspek, d.nilai, d.alasan
FROM new_p,
(VALUES
  ('Kinerja & Produktivitas', 'Kemampuan menyelesaikan tugas tepat waktu', 5, 'Sering tidak selesai tepat waktu'),
  ('Kinerja & Produktivitas', 'Kualitas hasil kerja', 6, NULL),
  ('Kinerja & Produktivitas', 'Inisiatif dalam bekerja', 5, 'Kurang proaktif dalam pekerjaan'),
  ('Kinerja & Produktivitas', 'Kemampuan problem solving', 6, NULL),
  ('Kedisiplinan', 'Kehadiran dan ketepatan waktu', 4, 'Sering terlambat, 8 keterlambatan dalam 3 bulan'),
  ('Kedisiplinan', 'Kepatuhan terhadap prosedur kerja', 6, NULL),
  ('Kedisiplinan', 'Penggunaan waktu kerja yang efektif', 5, 'Banyak waktu terbuang tidak produktif'),
  ('Sikap & Perilaku', 'Kerjasama dalam tim', 6, NULL),
  ('Sikap & Perilaku', 'Komunikasi dengan rekan kerja', 6, NULL),
  ('Sikap & Perilaku', 'Sikap dan etika kerja', 5, 'Perlu perbaikan dalam etika kerja'),
  ('Sikap & Perilaku', 'Kemampuan menerima feedback', 6, NULL)
) AS d(kategori, aspek, nilai, alasan);
