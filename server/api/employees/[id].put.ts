import { eq, sql } from 'drizzle-orm'
import { z } from 'zod'
import { useDb } from '~/server/db'
import { employees } from '~/server/db/schema'

const schema = z.object({
  nama:           z.string().min(1).optional(),
  departemen:     z.string().min(1).optional(),
  posisi:         z.string().min(1).optional(),
  email:          z.string().email().optional().or(z.literal('')),
  mulaiProbation: z.string().optional(),
  status:         z.enum(['pending', 'lulus', 'tidak-lulus', 'warning']).optional(),
  teamLeaderId:   z.number().nullable().optional(),
  catatanHrd:     z.string().optional(),
})

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)

  if (session.user.role !== 'hrd') {
    throw createError({ statusCode: 403, message: 'Akses ditolak' })
  }

  const id = parseInt(getRouterParam(event, 'id') || '0')
  if (!id) throw createError({ statusCode: 400, message: 'ID tidak valid' })

  const body = await readBody(event)
  const parsed = schema.safeParse(body)
  if (!parsed.success) {
    throw createError({ statusCode: 400, message: parsed.error.errors[0].message })
  }

  const db = useDb()
  const data = parsed.data

  const updateData: Record<string, unknown> = { updatedAt: sql`NOW()` }
  if (data.nama)           updateData.nama          = data.nama
  if (data.departemen)     updateData.departemen    = data.departemen
  if (data.posisi)         updateData.posisi        = data.posisi
  if (data.email !== undefined) updateData.email    = data.email || null
  if (data.mulaiProbation) updateData.mulaiProbation = data.mulaiProbation
  if (data.status)         updateData.status        = data.status
  if (data.teamLeaderId !== undefined) updateData.teamLeaderId = data.teamLeaderId

  const [updated] = await db.update(employees)
    .set(updateData as any)
    .where(eq(employees.id, id))
    .returning()

  if (!updated) {
    throw createError({ statusCode: 404, message: 'Karyawan tidak ditemukan' })
  }

  return updated
})
