import { sql } from 'drizzle-orm'
import { useDb } from '~/server/db'

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)

  if (session.user.role !== 'team-leader') {
    throw createError({ statusCode: 403, message: 'Akses ditolak' })
  }

  const teamLeaderId = session.user.id
  const db = useDb()

  const counts = await db.execute(sql`
    SELECT
      COUNT(*)                                                  AS total,
      COUNT(*) FILTER (WHERE e.status IN ('lulus', 'tidak-lulus', 'warning'))
                                                                AS selesai,
      COUNT(*) FILTER (WHERE e.status = 'pending')             AS pending
    FROM employees e
    WHERE e.team_leader_id = ${teamLeaderId}
  `)

  // Team members list
  const teamMembers = await db.execute(sql`
    SELECT
      e.id,
      e.nik,
      e.nama,
      e.departemen,
      e.posisi,
      e.status,
      e.mulai_probation,
      p.id         AS penilaian_id,
      p.nilai_total
    FROM employees e
    LEFT JOIN penilaian p ON p.employee_id = e.id
    WHERE e.team_leader_id = ${teamLeaderId}
    ORDER BY e.created_at DESC
  `)

  const c = counts[0] as any

  return {
    total:       parseInt(c.total),
    selesai:     parseInt(c.selesai),
    pending:     parseInt(c.pending),
    teamMembers: teamMembers as any[],
  }
})
