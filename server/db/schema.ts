import { pgTable, serial, varchar, text, smallint, decimal, date, timestamp, integer } from 'drizzle-orm/pg-core'
import { sql } from 'drizzle-orm'

// ── Users ────────────────────────────────────────────────────────────────────
export const users = pgTable('users', {
  id:           serial('id').primaryKey(),
  nik:          varchar('nik', { length: 20 }).unique().notNull(),
  nama:         varchar('nama', { length: 100 }).notNull(),
  email:        varchar('email', { length: 100 }).unique(),
  passwordHash: varchar('password_hash', { length: 255 }).notNull(),
  role:         varchar('role', { length: 20 }).notNull(),
  departemen:   varchar('departemen', { length: 50 }),
  posisi:       varchar('posisi', { length: 50 }),
  createdAt:    timestamp('created_at', { withTimezone: true }).default(sql`NOW()`),
  updatedAt:    timestamp('updated_at', { withTimezone: true }).default(sql`NOW()`),
})

// ── Employees ─────────────────────────────────────────────────────────────────
export const employees = pgTable('employees', {
  id:              serial('id').primaryKey(),
  nik:             varchar('nik', { length: 20 }).unique().notNull(),
  nama:            varchar('nama', { length: 100 }).notNull(),
  departemen:      varchar('departemen', { length: 50 }).notNull(),
  posisi:          varchar('posisi', { length: 50 }).notNull(),
  email:           varchar('email', { length: 100 }),
  tanggalMasuk:    date('tanggal_masuk'),
  mulaiProbation:  date('mulai_probation').notNull(),
  akhirProbation:  date('akhir_probation'),
  status:          varchar('status', { length: 20 }).notNull().default('pending'),
  teamLeaderId:    integer('team_leader_id').references(() => users.id),
  createdBy:       integer('created_by').references(() => users.id),
  createdAt:       timestamp('created_at', { withTimezone: true }).default(sql`NOW()`),
  updatedAt:       timestamp('updated_at', { withTimezone: true }).default(sql`NOW()`),
})

// ── Penilaian ─────────────────────────────────────────────────────────────────
export const penilaian = pgTable('penilaian', {
  id:                 serial('id').primaryKey(),
  employeeId:         integer('employee_id').notNull().references(() => employees.id),
  teamLeaderId:       integer('team_leader_id').notNull().references(() => users.id),
  tanggalPenilaian:   timestamp('tanggal_penilaian', { withTimezone: true }).default(sql`NOW()`),
  nilaiTotal:         decimal('nilai_total', { precision: 4, scale: 2 }),
  status:             varchar('status', { length: 20 }).default('submitted'),
  catatanTeamLeader:  text('catatan_team_leader'),
  catatanHrd:         text('catatan_hrd'),
  approvedBy:         integer('approved_by').references(() => users.id),
  createdAt:          timestamp('created_at', { withTimezone: true }).default(sql`NOW()`),
  updatedAt:          timestamp('updated_at', { withTimezone: true }).default(sql`NOW()`),
})

// ── Penilaian Detail ──────────────────────────────────────────────────────────
export const penilaianDetail = pgTable('penilaian_detail', {
  id:           serial('id').primaryKey(),
  penilaianId:  integer('penilaian_id').notNull().references(() => penilaian.id),
  kategori:     varchar('kategori', { length: 100 }).notNull(),
  aspek:        varchar('aspek', { length: 255 }).notNull(),
  nilai:        smallint('nilai').notNull(),
  alasan:       text('alasan'),
  createdAt:    timestamp('created_at', { withTimezone: true }).default(sql`NOW()`),
})

// ── Types ─────────────────────────────────────────────────────────────────────
export type User       = typeof users.$inferSelect
export type NewUser    = typeof users.$inferInsert
export type Employee   = typeof employees.$inferSelect
export type NewEmployee = typeof employees.$inferInsert
export type Penilaian  = typeof penilaian.$inferSelect
export type PenilaianDetail = typeof penilaianDetail.$inferSelect
