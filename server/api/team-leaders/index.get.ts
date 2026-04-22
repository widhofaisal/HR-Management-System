import { sql } from 'drizzle-orm'
import { useDb } from '~/server/db'

export default defineEventHandler(async (event) => {
  await requireUserSession(event)

  const db = useDb()

  const rows = await db.execute(sql`
    SELECT id, nik, nama, departemen, posisi
    FROM users
    WHERE role = 'team-leader'
    ORDER BY nama
  `)

  return rows as any[]
})
