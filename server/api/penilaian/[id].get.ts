import { sql } from 'drizzle-orm'
import { useDb } from '~/server/db'

export default defineEventHandler(async (event) => {
  await requireUserSession(event)

  const id = parseInt(getRouterParam(event, 'id') || '0')
  if (!id) throw createError({ statusCode: 400, message: 'ID tidak valid' })

  const db = useDb()

  // Get penilaian with employee and team leader info
  const headerRows = await db.execute(sql`
    SELECT
      p.id,
      p.employee_id,
      p.team_leader_id,
      p.tanggal_penilaian,
      p.nilai_total,
      p.status,
      p.catatan_team_leader,
      p.catatan_hrd,
      e.nik         AS employee_nik,
      e.nama        AS employee_nama,
      e.departemen,
      e.posisi,
      e.mulai_probation,
      e.akhir_probation,
      e.status      AS employee_status,
      u.nama        AS team_leader_nama,
      u.posisi      AS team_leader_posisi,
      hrd.nama      AS hrd_nama,
      hrd.posisi    AS hrd_posisi
    FROM penilaian p
    JOIN employees e ON e.id = p.employee_id
    JOIN users u     ON u.id = p.team_leader_id
    LEFT JOIN users hrd ON hrd.role = 'hrd'
    WHERE p.id = ${id}
    LIMIT 1
  `)

  if (!headerRows.length) {
    throw createError({ statusCode: 404, message: 'Penilaian tidak ditemukan' })
  }

  // Get detail scores grouped by kategori
  const detailRows = await db.execute(sql`
    SELECT kategori, aspek, nilai, alasan
    FROM penilaian_detail
    WHERE penilaian_id = ${id}
    ORDER BY id
  `)

  // Group by kategori
  type DetailRow = { kategori: string; aspek: string; nilai: number; alasan: string | null }
  const grouped: Record<string, { kategori: string; details: { aspek: string; nilai: number; alasan: string | null }[]; rataRata: number }> = {}

  for (const row of detailRows as unknown as DetailRow[]) {
    if (!grouped[row.kategori]) {
      grouped[row.kategori] = { kategori: row.kategori, details: [], rataRata: 0 }
    }
    grouped[row.kategori].details.push({ aspek: row.aspek, nilai: row.nilai, alasan: row.alasan })
  }

  // Calculate average per category
  for (const key in grouped) {
    const g = grouped[key]
    g.rataRata = g.details.reduce((s, a) => s + a.nilai, 0) / g.details.length
  }

  const h = headerRows[0] as any

  return {
    id:                 h.id,
    employee: {
      nik:             h.employee_nik,
      nama:            h.employee_nama,
      departemen:      h.departemen,
      posisi:          h.posisi,
      mulaiProbation:  h.mulai_probation,
      akhirProbation:  h.akhir_probation,
    },
    teamLeader: {
      nama:   h.team_leader_nama,
      posisi: h.team_leader_posisi,
    },
    nilaiTotal:        h.nilai_total,
    tanggalPenilaian:  h.tanggal_penilaian,
    status:            h.employee_status,
    catatanTeamLeader: h.catatan_team_leader,
    catatanHrd:        h.catatan_hrd,
    kategoris:         Object.values(grouped),
  }
})
