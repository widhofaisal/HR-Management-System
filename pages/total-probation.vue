<template>
  <div>
    <!-- Header -->
    <div class="mb-8">
      <UiButton variant="ghost" class="mb-4" @click="navigateTo('/hrd-dashboard')">
        <ArrowLeft class="w-4 h-4 mr-2" />Kembali ke Dashboard
      </UiButton>
      <div class="flex items-start gap-4">
        <div class="p-4 bg-blue-50 rounded-xl"><Users class="w-8 h-8 text-blue-600" /></div>
        <div>
          <h1 class="text-3xl font-bold text-gray-900 mb-2">Total Karyawan Probation</h1>
          <p class="text-gray-600">Daftar lengkap semua karyawan yang sedang dalam masa probation</p>
        </div>
      </div>
    </div>

    <!-- Summary cards -->
    <div v-if="pending" class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
      <div v-for="i in 4" :key="i" class="h-28 bg-gray-100 rounded-xl animate-pulse" />
    </div>
    <div v-else class="grid grid-cols-2 md:grid-cols-4 gap-4 lg:gap-6 mb-6">
      <div class="bg-blue-50 border-2 border-blue-200 rounded-xl p-5 flex items-center gap-4">
        <div class="bg-blue-100 p-3 rounded-lg"><Users class="w-7 h-7 text-blue-600" /></div>
        <div><p class="text-sm text-gray-600">Total</p><p class="text-3xl font-bold text-blue-600">{{ employees.length }}</p></div>
      </div>
      <div class="bg-green-50 rounded-xl p-5 flex items-center gap-4">
        <div class="bg-green-100 p-3 rounded-lg"><CheckCircle class="w-7 h-7 text-green-600" /></div>
        <div><p class="text-sm text-gray-600">Lulus</p><p class="text-3xl font-bold text-green-600">{{ counts.lulus }}</p></div>
      </div>
      <div class="bg-orange-50 rounded-xl p-5 flex items-center gap-4">
        <div class="bg-orange-100 p-3 rounded-lg"><TrendingUp class="w-7 h-7 text-orange-600" /></div>
        <div><p class="text-sm text-gray-600">Pending</p><p class="text-3xl font-bold text-orange-600">{{ counts.pending }}</p></div>
      </div>
      <div class="bg-purple-50 rounded-xl p-5 flex items-center gap-4">
        <div class="bg-purple-100 p-3 rounded-lg"><TrendingUp class="w-7 h-7 text-purple-600" /></div>
        <div>
          <p class="text-sm text-gray-600">Tingkat Kelulusan</p>
          <p class="text-3xl font-bold text-purple-600">{{ employees.length ? Math.round((counts.lulus / employees.length) * 100) : 0 }}%</p>
        </div>
      </div>
    </div>

    <!-- Sort + Table -->
    <div class="mb-4">
      <select v-model="sortBy" class="px-4 py-2 border border-gray-300 rounded-lg text-sm bg-white focus:ring-2 focus:ring-blue-500 outline-none">
        <option value="date-newest">Terbaru</option>
        <option value="date-oldest">Terlama</option>
        <option value="name-az">Nama A-Z</option>
        <option value="name-za">Nama Z-A</option>
        <option value="nik-asc">NIK Terendah</option>
      </select>
    </div>

    <div class="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
      <div class="p-6 border-b-4 border-blue-200 bg-blue-50 flex items-center justify-between">
        <div>
          <h2 class="text-xl font-bold text-blue-600">Daftar Karyawan Probation</h2>
          <p class="text-sm text-gray-600 mt-1">Menampilkan {{ employees.length }} karyawan</p>
        </div>
        <span class="px-4 py-2 bg-blue-100 text-blue-600 rounded-full font-semibold border-2 border-blue-200 text-sm">{{ employees.length }} Total</span>
      </div>

      <!-- Desktop -->
      <div class="hidden md:block overflow-x-auto">
        <table class="w-full">
          <thead class="bg-gray-50 border-b border-gray-200">
            <tr>
              <th class="px-6 py-4 text-left text-sm font-semibold text-gray-700">No</th>
              <th class="px-6 py-4 text-left text-sm font-semibold text-gray-700">NIK</th>
              <th class="px-6 py-4 text-left text-sm font-semibold text-gray-700">Nama Karyawan</th>
              <th class="px-6 py-4 text-left text-sm font-semibold text-gray-700">Departemen</th>
              <th class="px-6 py-4 text-left text-sm font-semibold text-gray-700">Posisi</th>
              <th class="px-6 py-4 text-left text-sm font-semibold text-gray-700">Status Probation</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-200">
            <tr v-if="pending"><td colspan="6" class="px-6 py-8 text-center text-gray-400">Memuat data...</td></tr>
            <tr v-else v-for="(emp, i) in sortedEmployees" :key="emp.id" class="hover:bg-gray-50 transition-colors">
              <td class="px-6 py-4 text-gray-500">{{ i + 1 }}</td>
              <td class="px-6 py-4 font-medium text-gray-700">{{ emp.nik }}</td>
              <td class="px-6 py-4 font-medium text-gray-900">{{ emp.nama }}</td>
              <td class="px-6 py-4 text-gray-600">{{ emp.departemen }}</td>
              <td class="px-6 py-4 text-gray-600">{{ emp.posisi }}</td>
              <td class="px-6 py-4"><UiBadge :status="emp.status">{{ statusLabel(emp.status) }}</UiBadge></td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Mobile -->
      <div class="md:hidden divide-y divide-gray-200">
        <div v-for="(emp, i) in sortedEmployees" :key="emp.id" class="p-4">
          <div class="flex justify-between items-start">
            <div>
              <p class="text-xs text-gray-400">#{{ i + 1 }}</p>
              <p class="font-semibold text-gray-900">{{ emp.nama }}</p>
              <p class="text-sm text-gray-500">{{ emp.nik }}</p>
              <p class="text-sm text-gray-500">{{ emp.departemen }} – {{ emp.posisi }}</p>
            </div>
            <UiBadge :status="emp.status">{{ statusLabel(emp.status) }}</UiBadge>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Users, ArrowLeft, CheckCircle, TrendingUp } from 'lucide-vue-next'

definePageMeta({ layout: 'dashboard' })

const sortBy = ref<'date-newest' | 'date-oldest' | 'name-az' | 'name-za' | 'nik-asc'>('date-newest')
const { data, pending } = await useFetch('/api/employees')
const employees = computed(() => (data.value as any[]) ?? [])

const counts = computed(() => ({
  lulus:   employees.value.filter(e => e.status === 'lulus').length,
  pending: employees.value.filter(e => e.status === 'pending').length,
}))

const sortedEmployees = computed(() => {
  const arr = [...employees.value]
  switch (sortBy.value) {
    case 'date-oldest': return arr.reverse()
    case 'name-az':     return arr.sort((a, b) => a.nama.localeCompare(b.nama))
    case 'name-za':     return arr.sort((a, b) => b.nama.localeCompare(a.nama))
    case 'nik-asc':     return arr.sort((a, b) => a.nik.localeCompare(b.nik))
    default:            return arr
  }
})

function statusLabel(s: string) {
  const m: Record<string, string> = { lulus: 'LULUS', 'tidak-lulus': 'TIDAK LULUS', warning: 'PERHATIAN', pending: 'PENDING' }
  return m[s] ?? s.toUpperCase()
}
</script>
