import { eq } from 'drizzle-orm'
import { useDb } from '~/server/db'
import { employees } from '~/server/db/schema'

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)

  if (session.user.role !== 'hrd') {
    throw createError({ statusCode: 403, message: 'Akses ditolak' })
  }

  const id = parseInt(getRouterParam(event, 'id') || '0')
  if (!id) throw createError({ statusCode: 400, message: 'ID tidak valid' })

  const db = useDb()

  const [deleted] = await db.delete(employees)
    .where(eq(employees.id, id))
    .returning()

  if (!deleted) {
    throw createError({ statusCode: 404, message: 'Karyawan tidak ditemukan' })
  }

  return { ok: true }
})
