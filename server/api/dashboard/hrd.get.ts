import { sql } from 'drizzle-orm'
import { useDb } from '~/server/db'

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)

  if (session.user.role !== 'hrd') {
    throw createError({ statusCode: 403, message: 'Akses ditolak' })
  }

  const db = useDb()

  const counts = await db.execute(sql`
    SELECT
      COUNT(*)                                              AS total,
      COUNT(*) FILTER (WHERE status = 'lulus')             AS lulus,
      COUNT(*) FILTER (WHERE status = 'tidak-lulus')       AS tidak_lulus,
      COUNT(*) FILTER (WHERE status = 'warning')           AS warning,
      COUNT(*) FILTER (WHERE status = 'pending')           AS pending
    FROM employees
  `)

  // Employees with nilai_total < 6
  const nilaiRendah = await db.execute(sql`
    SELECT COUNT(DISTINCT e.id) AS count
    FROM employees e
    JOIN penilaian p ON p.employee_id = e.id
    WHERE p.nilai_total < 6
  `)

  // Recent employees (last 8)
  const recentEmployees = await db.execute(sql`
    SELECT
      e.id,
      e.nik,
      e.nama,
      e.departemen,
      e.posisi,
      e.status,
      e.mulai_probation,
      p.nilai_total
    FROM employees e
    LEFT JOIN penilaian p ON p.employee_id = e.id
    ORDER BY e.created_at DESC
    LIMIT 8
  `)

  const c = counts[0] as any
  const n = nilaiRendah[0] as any

  return {
    total:          parseInt(c.total),
    lulus:          parseInt(c.lulus),
    tidakLulus:     parseInt(c.tidak_lulus),
    warning:        parseInt(c.warning),
    pending:        parseInt(c.pending),
    nilaiDiBawah6:  parseInt(n.count),
    recentEmployees: recentEmployees as any[],
  }
})
