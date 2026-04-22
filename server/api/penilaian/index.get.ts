import { sql } from 'drizzle-orm'
import { useDb } from '~/server/db'

export default defineEventHandler(async (event) => {
  await requireUserSession(event)

  const query = getQuery(event)
  const employeeId = query.employeeId ? parseInt(query.employeeId as string) : null

  const db = useDb()

  const rows = await db.execute(sql`
    SELECT
      p.id,
      p.employee_id,
      p.team_leader_id,
      p.tanggal_penilaian,
      p.nilai_total,
      p.status,
      p.catatan_team_leader,
      p.catatan_hrd,
      e.nik      AS employee_nik,
      e.nama     AS employee_nama,
      e.departemen,
      e.posisi,
      e.mulai_probation,
      e.akhir_probation,
      e.status   AS employee_status,
      u.nama     AS team_leader_nama
    FROM penilaian p
    JOIN employees e ON e.id = p.employee_id
    JOIN users u     ON u.id = p.team_leader_id
    ${employeeId ? sql`WHERE p.employee_id = ${employeeId}` : sql``}
    ORDER BY p.tanggal_penilaian DESC
  `)

  return rows as any[]
})
