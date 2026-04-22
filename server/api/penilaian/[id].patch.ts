import { z } from 'zod'
import { eq, sql } from 'drizzle-orm'
import { useDb } from '~/server/db'
import { penilaian } from '~/server/db/schema'

const schema = z.object({
  catatanHrd: z.string().optional(),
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

  const [updated] = await db.update(penilaian)
    .set({
      catatanHrd:  parsed.data.catatanHrd || null,
      approvedBy:  session.user.id,
      updatedAt:   sql`NOW()`,
    } as any)
    .where(eq(penilaian.id, id))
    .returning()

  if (!updated) {
    throw createError({ statusCode: 404, message: 'Penilaian tidak ditemukan' })
  }

  return updated
})
