import { sql } from 'drizzle-orm'
import { useDb } from '~/server/db'

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)

  if (session.user.role !== 'team-member') {
    throw createError({ statusCode: 403, message: 'Akses ditolak' })
  }

  const db = useDb()

  // Find employee record by matching NIK
  const empRows = await db.execute(sql`
    SELECT
      e.id,
      e.nik,
      e.nama,
      e.departemen,
      e.posisi,
      e.status,
      e.mulai_probation,
      e.akhir_probation,
      p.id         AS penilaian_id,
      p.nilai_total,
      p.catatan_team_leader,
      p.catatan_hrd,
      p.tanggal_penilaian
    FROM employees e
    LEFT JOIN penilaian p ON p.employee_id = e.id
    WHERE e.nik = ${session.user.nik}
    LIMIT 1
  `)

  if (!empRows.length) {
    return { employee: null, penilaian: null }
  }

  const emp = empRows[0] as any

  // Fetch penilaian detail scores if a penilaian exists
  let details: any[] = []
  if (emp.penilaian_id) {
    details = await db.execute(sql`
      SELECT kategori, aspek, nilai, alasan
      FROM penilaian_detail
      WHERE penilaian_id = ${emp.penilaian_id}
      ORDER BY id
    `) as any[]
  }

  return {
    employee: {
      id:             emp.id,
      nik:            emp.nik,
      nama:           emp.nama,
      departemen:     emp.departemen,
      posisi:         emp.posisi,
      status:         emp.status,
      mulaiProbation: emp.mulai_probation,
      akhirProbation: emp.akhir_probation,
    },
    penilaian: emp.penilaian_id ? {
      id:                emp.penilaian_id,
      nilaiTotal:        emp.nilai_total,
      catatanTeamLeader: emp.catatan_team_leader,
      catatanHrd:        emp.catatan_hrd,
      tanggalPenilaian:  emp.tanggal_penilaian,
      details,
    } : null,
  }
})
