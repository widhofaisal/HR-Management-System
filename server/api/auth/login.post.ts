import { sql } from 'drizzle-orm'
import { z } from 'zod'
import { useDb } from '~/server/db'

const loginSchema = z.object({
  nik: z.string().min(1, 'NIK wajib diisi'),
  password: z.string().min(1, 'Password wajib diisi'),
})

export default defineEventHandler(async (event) => {
  const body = await readBody(event)

  const parsed = loginSchema.safeParse(body)
  if (!parsed.success) {
    throw createError({ statusCode: 400, message: parsed.error.errors[0].message })
  }

  const { nik, password } = parsed.data
  const db = useDb()

  // Verify credentials using pgcrypto crypt()
  const result = await db.execute(
    sql`
      SELECT id, nik, nama, role, departemen, posisi, email
      FROM users
      WHERE nik = ${nik}
        AND password_hash = crypt(${password}, password_hash)
      LIMIT 1
    `,
  )

  if (!result || result.length === 0) {
    throw createError({ statusCode: 401, message: 'NIK atau password salah' })
  }

  const user = result[0] as {
    id: number
    nik: string
    nama: string
    role: string
    departemen: string | null
    posisi: string | null
    email: string | null
  }

  // Set encrypted session cookie
  await setUserSession(event, {
    user: {
      id:         user.id,
      nik:        user.nik,
      nama:       user.nama,
      role:       user.role,
      departemen: user.departemen ?? '',
      posisi:     user.posisi ?? '',
    },
  })

  return { ok: true, role: user.role }
})
