import { eq } from 'drizzle-orm'
import { sql } from 'drizzle-orm'
import { useDb } from '~/server/db'

export default defineEventHandler(async (event) => {
  await requireUserSession(event)

  const id = parseInt(getRouterParam(event, 'id') || '0')
  if (!id) throw createError({ statusCode: 400, message: 'ID tidak valid' })

  const db = useDb()

  const rows = await db.execute(sql`
    SELECT
      e.*,
      u.nama AS team_leader_nama,
      p.id   AS penilaian_id,
      p.nilai_total,
      p.catatan_team_leader,
      p.catatan_hrd,
      p.tanggal_penilaian,
      p.status AS penilaian_status
    FROM employees e
    LEFT JOIN users u ON u.id = e.team_leader_id
    LEFT JOIN penilaian p ON p.employee_id = e.id
    WHERE e.id = ${id}
    LIMIT 1
  `)

  if (!rows.length) {
    throw createError({ statusCode: 404, message: 'Karyawan tidak ditemukan' })
  }

  return rows[0]
})
