import { eq, and, like, or, lt, sql } from 'drizzle-orm'
import { useDb } from '~/server/db'
import { employees, penilaian } from '~/server/db/schema'

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)
  const db = useDb()

  const query = getQuery(event)
  const search    = (query.search as string)   || ''
  const category  = (query.category as string) || ''
  const teamLeader = (query.teamLeaderId as string) || ''

  // Build base query with optional penilaian join
  const rows = await db.execute(sql`
    SELECT
      e.id,
      e.nik,
      e.nama,
      e.departemen,
      e.posisi,
      e.email,
      e.mulai_probation,
      e.akhir_probation,
      e.status,
      e.team_leader_id,
      e.created_at,
      p.nilai_total,
      p.id AS penilaian_id
    FROM employees e
    LEFT JOIN penilaian p ON p.employee_id = e.id
    WHERE 1=1
      ${search
        ? sql`AND (e.nama ILIKE ${'%' + search + '%'} OR e.nik ILIKE ${'%' + search + '%'} OR e.departemen ILIKE ${'%' + search + '%'})`
        : sql``}
      ${category === 'lulus'          ? sql`AND e.status = 'lulus'`       : sql``}
      ${category === 'tidak-lulus'    ? sql`AND e.status = 'tidak-lulus'` : sql``}
      ${category === 'warning'        ? sql`AND e.status = 'warning'`     : sql``}
      ${category === 'pending'        ? sql`AND e.status = 'pending'`     : sql``}
      ${category === 'nilai-di-bawah-6'
        ? sql`AND p.nilai_total IS NOT NULL AND p.nilai_total < 6`
        : sql``}
      ${teamLeader ? sql`AND e.team_leader_id = ${parseInt(teamLeader)}` : sql``}
    ORDER BY e.created_at DESC
  `)

  return rows as any[]
})
