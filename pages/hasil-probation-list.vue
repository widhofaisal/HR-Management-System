<template>
  <div>
    <div class="mb-8">
      <h1 class="text-3xl font-bold text-gray-900 mb-2">Hasil Probation</h1>
      <p class="text-gray-600">Lihat hasil penilaian karyawan probation</p>
    </div>

    <!-- Summary stats -->
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 lg:gap-6 mb-8">
      <div class="bg-white rounded-xl border border-gray-200 p-6 flex items-start justify-between">
        <div>
          <p class="text-sm text-gray-600 mb-1">Total Karyawan</p>
          <p class="text-3xl font-bold text-gray-900">{{ list.length }}</p>
        </div>
        <div class="bg-blue-50 p-3 rounded-lg"><Users class="w-6 h-6 text-blue-600" /></div>
      </div>
      <div class="bg-white rounded-xl border border-gray-200 p-6 flex items-start justify-between">
        <div>
          <p class="text-sm text-gray-600 mb-1">Lulus</p>
          <p class="text-3xl font-bold text-gray-900">{{ list.filter((e: any) => e.employee_status === 'lulus').length }}</p>
        </div>
        <div class="bg-green-50 p-3 rounded-lg"><Users class="w-6 h-6 text-green-600" /></div>
      </div>
      <div class="bg-white rounded-xl border border-gray-200 p-6 flex items-start justify-between">
        <div>
          <p class="text-sm text-gray-600 mb-1">Tidak Lulus</p>
          <p class="text-3xl font-bold text-gray-900">{{ list.filter((e: any) => ['tidak-lulus', 'warning'].includes(e.employee_status ?? '')).length }}</p>
        </div>
        <div class="bg-red-50 p-3 rounded-lg"><Users class="w-6 h-6 text-red-600" /></div>
      </div>
    </div>

    <!-- Table -->
    <div class="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <div class="p-6 border-b border-gray-200 flex items-center justify-between">
        <h2 class="text-xl font-bold text-gray-900">Daftar Karyawan Probation</h2>
        <select v-model="sortBy" class="px-4 py-2 border border-gray-300 rounded-lg text-sm bg-white focus:ring-2 focus:ring-blue-500 outline-none">
          <option value="date-newest">Terbaru</option>
          <option value="date-oldest">Terlama</option>
          <option value="name-az">Nama A-Z</option>
          <option value="name-za">Nama Z-A</option>
        </select>
      </div>

      <!-- Desktop -->
      <div class="hidden md:block overflow-x-auto">
        <table class="w-full">
          <thead class="bg-gray-50 border-b border-gray-200">
            <tr>
              <th class="px-6 py-4 text-left text-sm font-semibold text-gray-700">NIK</th>
              <th class="px-6 py-4 text-left text-sm font-semibold text-gray-700">Nama</th>
              <th class="px-6 py-4 text-left text-sm font-semibold text-gray-700">Departemen</th>
              <th class="px-6 py-4 text-left text-sm font-semibold text-gray-700">Periode</th>
              <th class="px-6 py-4 text-left text-sm font-semibold text-gray-700">Nilai</th>
              <th class="px-6 py-4 text-left text-sm font-semibold text-gray-700">Status</th>
              <th class="px-6 py-4 text-left text-sm font-semibold text-gray-700">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-200">
            <tr v-if="pending"><td colspan="7" class="px-6 py-8 text-center text-gray-400">Memuat data...</td></tr>
            <tr v-else-if="!sortedList.length"><td colspan="7" class="px-6 py-10 text-center text-gray-400">Belum ada data penilaian</td></tr>
            <tr v-else v-for="p in sortedList" :key="p.id" class="hover:bg-gray-50 transition-colors">
              <td class="px-6 py-4 text-gray-700">{{ p.employee_nik }}</td>
              <td class="px-6 py-4 font-medium text-gray-900">{{ p.employee_nama }}</td>
              <td class="px-6 py-4 text-gray-600">{{ p.departemen }}</td>
              <td class="px-6 py-4 text-sm text-gray-600">
                {{ formatDate(p.mulai_probation) }} – {{ formatDate(p.akhir_probation) }}
              </td>
              <td class="px-6 py-4">
                <span class="font-semibold" :class="scoreColor(Number(p.nilai_total))">
                  {{ Number(p.nilai_total).toFixed(1) }}
                </span>
              </td>
              <td class="px-6 py-4">
                <UiBadge :status="p.employee_status ?? 'pending'">{{ statusLabel(p.employee_status) }}</UiBadge>
              </td>
              <td class="px-6 py-4">
                <UiButton variant="ghost" size="sm" @click="navigateTo(`/hasil-probation/${p.id}`)">
                  <Eye class="w-4 h-4 mr-1" />Lihat Hasil
                </UiButton>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Mobile -->
      <div class="md:hidden divide-y divide-gray-200">
        <div v-for="p in sortedList" :key="p.id" class="p-4">
          <div class="flex justify-between items-start mb-2">
            <div>
              <p class="font-semibold text-gray-900">{{ p.employee_nama }}</p>
              <p class="text-sm text-gray-500">{{ p.employee_nik }} · {{ p.departemen }}</p>
              <p class="text-xs text-gray-400 mt-1">{{ formatDate(p.mulai_probation) }} – {{ formatDate(p.akhir_probation) }}</p>
            </div>
            <UiBadge :status="p.employee_status ?? 'pending'">{{ statusLabel(p.employee_status) }}</UiBadge>
          </div>
          <div class="flex justify-between items-center mt-2">
            <span class="font-bold text-lg" :class="scoreColor(Number(p.nilai_total))">{{ Number(p.nilai_total).toFixed(1) }}</span>
            <UiButton variant="ghost" size="sm" @click="navigateTo(`/hasil-probation/${p.id}`)">
              <Eye class="w-4 h-4 mr-1" />Lihat
            </UiButton>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Users, Eye } from 'lucide-vue-next'

definePageMeta({ layout: 'dashboard' })

const sortBy = ref<'date-newest' | 'date-oldest' | 'name-az' | 'name-za'>('date-newest')
const { data, pending } = await useFetch('/api/penilaian')
const list = computed(() => (data.value as any[]) ?? [])

const sortedList = computed(() => {
  const arr = [...list.value]
  switch (sortBy.value) {
    case 'date-oldest': return arr.reverse()
    case 'name-az': return arr.sort((a, b) => a.employee_nama.localeCompare(b.employee_nama))
    case 'name-za': return arr.sort((a, b) => b.employee_nama.localeCompare(a.employee_nama))
    default: return arr
  }
})

function formatDate(d: string) {
  if (!d) return '–'
  return new Date(d).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })
}
function scoreColor(v: number) { return v < 6 ? 'text-red-600' : v < 7 ? 'text-orange-600' : 'text-green-600' }
function statusLabel(s: string) {
  const m: Record<string, string> = { lulus: 'LULUS', 'tidak-lulus': 'TIDAK LULUS', warning: 'PERHATIAN', pending: 'PENDING' }
  return m[s] ?? s?.toUpperCase()
}
</script>
