import { z } from 'zod'
import { sql, eq } from 'drizzle-orm'
import { useDb } from '~/server/db'
import { penilaian, penilaianDetail, employees } from '~/server/db/schema'

const aspekSchema = z.object({
  kategori: z.string().min(1),
  aspek:    z.string().min(1),
  nilai:    z.number().int().min(1).max(10),
  alasan:   z.string().optional(),
})

const schema = z.object({
  employeeId:          z.number().int().positive(),
  catatanTeamLeader:   z.string().optional(),
  aspeks:              z.array(aspekSchema).min(1, 'Minimal satu aspek harus dinilai'),
})

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)

  if (!['hrd', 'team-leader'].includes(session.user.role)) {
    throw createError({ statusCode: 403, message: 'Akses ditolak' })
  }

  const body = await readBody(event)
  const parsed = schema.safeParse(body)
  if (!parsed.success) {
    throw createError({ statusCode: 400, message: parsed.error.errors[0].message })
  }

  const { employeeId, catatanTeamLeader, aspeks } = parsed.data
  const db = useDb()

  // Calculate average score
  const nilaiTotal = aspeks.reduce((sum, a) => sum + a.nilai, 0) / aspeks.length

  // Determine employee status based on nilaiTotal
  let newStatus: 'lulus' | 'tidak-lulus' | 'warning'
  if (nilaiTotal >= 7) {
    newStatus = 'lulus'
  } else if (nilaiTotal >= 6) {
    newStatus = 'warning'
  } else {
    newStatus = 'tidak-lulus'
  }

  // Insert penilaian
  const [newPenilaian] = await db.insert(penilaian).values({
    employeeId,
    teamLeaderId:      session.user.id,
    nilaiTotal:        nilaiTotal.toFixed(2),
    status:            'submitted',
    catatanTeamLeader: catatanTeamLeader || null,
  }).returning()

  // Insert detail scores
  await db.insert(penilaianDetail).values(
    aspeks.map(a => ({
      penilaianId: newPenilaian.id,
      kategori:    a.kategori,
      aspek:       a.aspek,
      nilai:       a.nilai,
      alasan:      a.alasan || null,
    }))
  )

  // Update employee status
  await db.update(employees)
    .set({ status: newStatus, updatedAt: sql`NOW()` } as any)
    .where(eq(employees.id, employeeId))

  return { ok: true, penilaianId: newPenilaian.id, nilaiTotal, status: newStatus }
})
