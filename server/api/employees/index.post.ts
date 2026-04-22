import { z } from 'zod'
import { sql } from 'drizzle-orm'
import { useDb } from '~/server/db'
import { employees } from '~/server/db/schema'

const schema = z.object({
  nik:            z.string().min(1, 'NIK wajib diisi'),
  nama:           z.string().min(1, 'Nama wajib diisi'),
  departemen:     z.string().min(1, 'Departemen wajib diisi'),
  posisi:         z.string().min(1, 'Posisi wajib diisi'),
  email:          z.string().email().optional().or(z.literal('')),
  tanggalMasuk:   z.string().optional(),
  mulaiProbation: z.string().min(1, 'Tanggal mulai probation wajib diisi'),
  teamLeaderId:   z.number().optional(),
})

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)

  if (session.user.role !== 'hrd') {
    throw createError({ statusCode: 403, message: 'Akses ditolak' })
  }

  const body = await readBody(event)
  const parsed = schema.safeParse(body)

  if (!parsed.success) {
    throw createError({ statusCode: 400, message: parsed.error.errors[0].message })
  }

  const data = parsed.data
  const db = useDb()

  // Calculate akhir_probation (90 days from mulai)
  const mulai = new Date(data.mulaiProbation)
  const akhir = new Date(mulai.getTime() + 90 * 24 * 60 * 60 * 1000)

  const [newEmp] = await db.insert(employees).values({
    nik:           data.nik,
    nama:          data.nama,
    departemen:    data.departemen,
    posisi:        data.posisi,
    email:         data.email || null,
    tanggalMasuk:  data.tanggalMasuk || null,
    mulaiProbation: data.mulaiProbation,
    akhirProbation: akhir.toISOString().split('T')[0],
    status:        'pending',
    teamLeaderId:  data.teamLeaderId || null,
    createdBy:     session.user.id,
  }).returning()

  return newEmp
})
