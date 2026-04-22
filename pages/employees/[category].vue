<template>
  <div>
    <div class="mb-8">
      <UiButton variant="ghost" class="mb-4" @click="navigateTo('/hrd-dashboard')">
        <ArrowLeft class="w-4 h-4 mr-2" />Kembali ke Dashboard
      </UiButton>
      <div class="flex items-start gap-4">
        <div class="p-4 rounded-xl" :class="colors.bg">
          <component :is="CatIcon" class="w-8 h-8" :class="colors.text" />
        </div>
        <div>
          <h1 class="text-3xl font-bold text-gray-900 mb-2">{{ title }}</h1>
          <p class="text-gray-600">{{ description }}</p>
        </div>
      </div>
    </div>

    <!-- Summary card -->
    <div class="bg-white rounded-xl border-2 p-6 mb-6 flex items-center gap-4" :class="colors.border">
      <div class="p-4 rounded-lg" :class="colors.bg">
        <component :is="CatIcon" class="w-8 h-8" :class="colors.text" />
      </div>
      <div>
        <p class="text-sm text-gray-600">Total Karyawan</p>
        <p class="text-4xl font-bold text-gray-900">{{ employees.length }}</p>
      </div>
    </div>

    <!-- Table -->
    <div class="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <div class="p-4 border-b border-gray-200">
        <h2 class="text-lg font-bold text-gray-900">Daftar Karyawan</h2>
      </div>
      <div class="hidden md:block overflow-x-auto">
        <table class="w-full">
          <thead class="bg-gray-50 border-b border-gray-200">
            <tr>
              <th class="px-6 py-4 text-left text-sm font-semibold text-gray-700">No</th>
              <th class="px-6 py-4 text-left text-sm font-semibold text-gray-700">NIK</th>
              <th class="px-6 py-4 text-left text-sm font-semibold text-gray-700">Nama</th>
              <th class="px-6 py-4 text-left text-sm font-semibold text-gray-700">Departemen</th>
              <th class="px-6 py-4 text-left text-sm font-semibold text-gray-700">Posisi</th>
              <th class="px-6 py-4 text-left text-sm font-semibold text-gray-700">Nilai</th>
              <th class="px-6 py-4 text-left text-sm font-semibold text-gray-700">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-200">
            <tr v-if="pending"><td colspan="7" class="px-6 py-8 text-center text-gray-400">Memuat...</td></tr>
            <tr v-else-if="!employees.length"><td colspan="7" class="px-6 py-10 text-center text-gray-400">Tidak ada karyawan dalam kategori ini</td></tr>
            <tr v-else v-for="(emp, i) in employees" :key="emp.id" class="hover:bg-gray-50 transition-colors">
              <td class="px-6 py-4 text-gray-500">{{ i + 1 }}</td>
              <td class="px-6 py-4 text-gray-700">{{ emp.nik }}</td>
              <td class="px-6 py-4 font-medium text-gray-900">{{ emp.nama }}</td>
              <td class="px-6 py-4 text-gray-600">{{ emp.departemen }}</td>
              <td class="px-6 py-4 text-gray-600">{{ emp.posisi }}</td>
              <td class="px-6 py-4">
                <span v-if="emp.nilai_total" class="font-semibold" :class="scoreColor(Number(emp.nilai_total))">
                  {{ Number(emp.nilai_total).toFixed(1) }}
                </span>
                <span v-else class="text-gray-400 text-sm">–</span>
              </td>
              <td class="px-6 py-4">
                <UiButton v-if="emp.penilaian_id" variant="ghost" size="sm" @click="navigateTo(`/hasil-probation/${emp.penilaian_id}`)">
                  <Eye class="w-4 h-4 mr-1" />Lihat
                </UiButton>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Mobile -->
      <div class="md:hidden divide-y divide-gray-200">
        <div v-for="(emp, i) in employees" :key="emp.id" class="p-4">
          <div class="flex justify-between items-start">
            <div>
              <p class="text-xs text-gray-400">#{{ i + 1 }}</p>
              <p class="font-semibold text-gray-900">{{ emp.nama }}</p>
              <p class="text-sm text-gray-500">{{ emp.nik }} · {{ emp.departemen }} – {{ emp.posisi }}</p>
            </div>
            <span v-if="emp.nilai_total" class="font-bold text-lg" :class="scoreColor(Number(emp.nilai_total))">
              {{ Number(emp.nilai_total).toFixed(1) }}
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ArrowLeft, Users, UserCheck, UserX, AlertCircle, Eye } from 'lucide-vue-next'

definePageMeta({ layout: 'dashboard' })

const route = useRoute()
const category = computed(() => route.params.category as string)

const { data, pending } = await useFetch('/api/employees', {
  query: { category: category.value },
})
const employees = computed(() => (data.value as any[]) ?? [])

const meta: Record<string, { title: string; description: string; icon: any; bg: string; text: string; border: string }> = {
  lulus:              { title: 'Karyawan Lulus Probation',          description: 'Karyawan yang telah lulus probation.',                icon: UserCheck,    bg: 'bg-green-50',  text: 'text-green-600',  border: 'border-green-500' },
  'tidak-lulus':      { title: 'Karyawan Tidak Lulus Probation',    description: 'Karyawan yang tidak lulus probation.',               icon: UserX,        bg: 'bg-red-50',    text: 'text-red-600',    border: 'border-red-500' },
  'nilai-di-bawah-6': { title: 'Karyawan dengan Nilai di Bawah 6',  description: 'Karyawan dengan nilai rata-rata di bawah 6.',        icon: AlertCircle,  bg: 'bg-orange-50', text: 'text-orange-600', border: 'border-orange-500' },
  warning:            { title: 'Karyawan Perlu Perhatian',          description: 'Karyawan dengan status perlu perhatian.',            icon: AlertCircle,  bg: 'bg-orange-50', text: 'text-orange-600', border: 'border-orange-500' },
  pending:            { title: 'Karyawan Belum Dinilai',            description: 'Karyawan yang belum mendapat penilaian.',            icon: Users,        bg: 'bg-blue-50',   text: 'text-blue-600',   border: 'border-blue-500' },
}

const current  = computed(() => meta[category.value] ?? meta['lulus'])
const title       = computed(() => current.value.title)
const description = computed(() => current.value.description)
const CatIcon     = computed(() => current.value.icon)
const colors      = computed(() => ({ bg: current.value.bg, text: current.value.text, border: current.value.border }))

function scoreColor(v: number) { return v < 6 ? 'text-red-600' : v < 7 ? 'text-orange-600' : 'text-green-600' }
</script>
