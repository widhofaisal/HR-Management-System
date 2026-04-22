<template>
  <div>
    <!-- Welcome Banner -->
    <div class="mb-8 relative overflow-hidden rounded-2xl">
      <div class="p-8 bg-gradient-to-br from-green-600 via-blue-600 to-blue-700 text-white shadow-xl rounded-2xl">
        <div class="relative z-10 flex items-start justify-between flex-wrap gap-6">
          <div class="flex-1">
            <div class="inline-block px-4 py-1.5 bg-white/20 backdrop-blur-sm rounded-full mb-4">
              <p class="text-sm font-medium text-white/90">{{ greeting }}</p>
            </div>
            <h1 class="text-4xl lg:text-5xl font-bold mb-3 text-white">{{ user?.nama }}</h1>
            <div class="flex flex-wrap items-center gap-3 text-white/90 mb-4">
              <div class="flex items-center gap-2 bg-white/10 backdrop-blur-sm px-3 py-1.5 rounded-lg">
                <Users class="w-4 h-4" /><span class="text-sm font-medium">NIK: {{ user?.nik }}</span>
              </div>
              <div class="flex items-center gap-2 bg-white/10 backdrop-blur-sm px-3 py-1.5 rounded-lg">
                <Briefcase class="w-4 h-4" /><span class="text-sm font-medium">{{ user?.posisi }}</span>
              </div>
              <div class="flex items-center gap-2 bg-white/10 backdrop-blur-sm px-3 py-1.5 rounded-lg">
                <Calendar class="w-4 h-4" /><span class="text-sm font-medium">{{ todayLabel }}</span>
              </div>
            </div>
            <p class="text-white/80 text-base max-w-2xl leading-relaxed">
              Selamat datang di Sistem Penilaian Probation PT Sumber Masanda Jaya. Kelola seluruh data karyawan probation dengan mudah dan efisien.
            </p>
          </div>
          <div class="hidden lg:block">
            <div class="relative">
              <div class="w-32 h-32 rounded-2xl bg-white/10 backdrop-blur-md border-4 border-white/20 flex items-center justify-center shadow-2xl">
                <Users class="w-16 h-16 text-white" />
              </div>
              <div class="absolute -bottom-2 -right-2 w-10 h-10 bg-green-400 rounded-full border-4 border-white/20 flex items-center justify-center">
                <CheckCircle class="w-5 h-5 text-white" />
              </div>
            </div>
          </div>
        </div>
        <div class="absolute top-0 right-0 w-80 h-80 bg-white/5 rounded-full blur-3xl -mr-40 -mt-40" />
        <div class="absolute bottom-0 left-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -ml-32 -mb-32" />
      </div>
    </div>

    <h2 class="text-2xl font-bold text-gray-900 mb-2">Dashboard Overview</h2>
    <p class="text-gray-600 mb-8">Ringkasan data karyawan probation</p>

    <!-- Stats Cards -->
    <div v-if="pending" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      <div v-for="i in 4" :key="i" class="h-36 bg-gray-100 rounded-xl animate-pulse" />
    </div>
    <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      <!-- Total Probation -->
      <div
        class="bg-white rounded-xl border border-gray-200 p-6 cursor-pointer transition-all hover:shadow-xl hover:scale-105 hover:border-blue-400"
        @click="navigateTo('/total-probation')"
      >
        <div class="flex items-start justify-between mb-4">
          <div class="p-3 bg-blue-50 rounded-lg"><Users class="w-6 h-6 text-blue-600" /></div>
        </div>
        <h3 class="text-sm font-medium text-gray-600 mb-1">Total Probation</h3>
        <p class="text-3xl font-bold text-gray-900 mb-1">{{ stats?.total ?? '–' }}</p>
        <p class="text-xs text-blue-600 font-medium">Total semua karyawan</p>
      </div>

      <!-- Lulus -->
      <div
        class="bg-white rounded-xl border border-gray-200 p-6 cursor-pointer transition-all hover:shadow-xl hover:scale-105 hover:border-green-400"
        @click="navigateTo('/employees/lulus')"
      >
        <div class="flex items-start justify-between mb-4">
          <div class="p-3 bg-green-50 rounded-lg"><UserCheck class="w-6 h-6 text-green-600" /></div>
        </div>
        <h3 class="text-sm font-medium text-gray-600 mb-1">Lulus</h3>
        <p class="text-3xl font-bold text-gray-900 mb-1">{{ stats?.lulus ?? '–' }}</p>
        <p class="text-xs text-green-600 font-medium">Karyawan lulus probation</p>
      </div>

      <!-- Tidak Lulus -->
      <div
        class="bg-white rounded-xl border border-gray-200 p-6 cursor-pointer transition-all hover:shadow-xl hover:scale-105 hover:border-red-400"
        @click="navigateTo('/employees/tidak-lulus')"
      >
        <div class="flex items-start justify-between mb-4">
          <div class="p-3 bg-red-50 rounded-lg"><UserX class="w-6 h-6 text-red-600" /></div>
        </div>
        <h3 class="text-sm font-medium text-gray-600 mb-1">Tidak Lulus</h3>
        <p class="text-3xl font-bold text-gray-900 mb-1">{{ stats?.tidakLulus ?? '–' }}</p>
        <p class="text-xs text-red-600 font-medium">Tidak memenuhi syarat</p>
      </div>

      <!-- Nilai di Bawah 6 -->
      <div
        class="bg-white rounded-xl border border-gray-200 p-6 cursor-pointer transition-all hover:shadow-xl hover:scale-105 hover:border-orange-400"
        @click="navigateTo('/employees/nilai-di-bawah-6')"
      >
        <div class="flex items-start justify-between mb-4">
          <div class="p-3 bg-orange-50 rounded-lg"><AlertCircle class="w-6 h-6 text-orange-600" /></div>
        </div>
        <h3 class="text-sm font-medium text-gray-600 mb-1">Nilai di Bawah 6</h3>
        <p class="text-3xl font-bold text-gray-900 mb-1">{{ stats?.nilaiDiBawah6 ?? '–' }}</p>
        <p class="text-xs text-orange-600 font-medium">Perlu perhatian khusus</p>
      </div>
    </div>

    <!-- Recent employees table -->
    <div class="mb-8">
      <div class="flex items-center justify-between mb-4">
        <h3 class="text-xl font-bold text-gray-900">Karyawan Probation Terbaru</h3>
        <select
          v-model="sortBy"
          class="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white text-sm"
        >
          <option value="date-newest">Terbaru</option>
          <option value="date-oldest">Terlama</option>
          <option value="name-az">Nama A-Z</option>
          <option value="name-za">Nama Z-A</option>
        </select>
      </div>

      <div class="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div class="hidden lg:block overflow-x-auto">
          <table class="w-full">
            <thead class="bg-gray-50 border-b border-gray-200">
              <tr>
                <th class="px-6 py-4 text-left text-sm font-semibold text-gray-700">Nama</th>
                <th class="px-6 py-4 text-left text-sm font-semibold text-gray-700">Departemen</th>
                <th class="px-6 py-4 text-left text-sm font-semibold text-gray-700">Nilai</th>
                <th class="px-6 py-4 text-left text-sm font-semibold text-gray-700">Status</th>
                <th class="px-6 py-4 text-left text-sm font-semibold text-gray-700">Aksi</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-gray-200">
              <tr v-for="emp in sortedEmployees" :key="emp.id" class="hover:bg-gray-50 transition-colors">
                <td class="px-6 py-4 font-medium text-gray-900">{{ emp.nama }}</td>
                <td class="px-6 py-4 text-gray-600">{{ emp.departemen }}</td>
                <td class="px-6 py-4">
                  <span
                    v-if="emp.nilai_total"
                    class="font-semibold"
                    :class="scoreColor(Number(emp.nilai_total))"
                  >{{ Number(emp.nilai_total).toFixed(1) }}</span>
                  <span v-else class="text-gray-400 text-sm">Belum dinilai</span>
                </td>
                <td class="px-6 py-4">
                  <UiBadge :status="emp.status">{{ statusLabel(emp.status) }}</UiBadge>
                </td>
                <td class="px-6 py-4">
                  <UiButton
                    v-if="emp.penilaian_id"
                    variant="ghost"
                    size="sm"
                    @click="navigateTo(`/hasil-probation/${emp.penilaian_id}`)"
                  >
                    <Eye class="w-4 h-4 mr-1" />Lihat
                  </UiButton>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Mobile cards -->
        <div class="lg:hidden divide-y divide-gray-200">
          <div v-for="emp in sortedEmployees" :key="emp.id" class="p-4">
            <div class="flex justify-between items-start">
              <div>
                <p class="font-semibold text-gray-900">{{ emp.nama }}</p>
                <p class="text-sm text-gray-500">{{ emp.departemen }}</p>
              </div>
              <UiBadge :status="emp.status">{{ statusLabel(emp.status) }}</UiBadge>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Users, UserCheck, UserX, AlertCircle, Briefcase, Calendar, CheckCircle, Eye } from 'lucide-vue-next'

definePageMeta({ layout: 'dashboard' })

const { user } = useAuth()

const { data: stats, pending } = await useFetch('/api/dashboard/hrd')

const sortBy = ref<'date-newest' | 'date-oldest' | 'name-az' | 'name-za'>('date-newest')

const sortedEmployees = computed(() => {
  const arr = [...((stats.value as any)?.recentEmployees ?? [])]
  switch (sortBy.value) {
    case 'date-oldest': return arr.reverse()
    case 'name-az':     return arr.sort((a: any, b: any) => a.nama.localeCompare(b.nama))
    case 'name-za':     return arr.sort((a: any, b: any) => b.nama.localeCompare(a.nama))
    default:            return arr
  }
})

const greeting = computed(() => {
  const h = new Date().getHours()
  if (h < 12) return '🌅 Selamat Pagi'
  if (h < 15) return '☀️ Selamat Siang'
  if (h < 18) return '🌤️ Selamat Sore'
  return '🌙 Selamat Malam'
})

const todayLabel = computed(() =>
  new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
)

function scoreColor(val: number) {
  if (val < 6) return 'text-red-600'
  if (val < 7) return 'text-orange-600'
  return 'text-green-600'
}

function statusLabel(s: string) {
  const m: Record<string, string> = { lulus: 'LULUS', 'tidak-lulus': 'TIDAK LULUS', warning: 'PERHATIAN', pending: 'PENDING' }
  return m[s] ?? s.toUpperCase()
}
</script>
