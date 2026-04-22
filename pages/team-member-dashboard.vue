<template>
  <div class="min-h-screen bg-gray-50">
    <header class="bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between">
      <div class="flex items-center gap-2">
        <div class="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
          <span class="text-white font-bold text-xs">HR</span>
        </div>
        <span class="font-semibold text-gray-900">HR System - PT Sumber Masanda Jaya</span>
      </div>
      <UiButton variant="ghost" size="sm" @click="logout">
        <LogOut class="w-4 h-4 mr-1" />Keluar
      </UiButton>
    </header>

    <div class="max-w-2xl mx-auto px-4 py-8">
      <div v-if="pending" class="text-center text-gray-400 py-12">Memuat data...</div>
      <div v-else-if="employeeData">
        <div class="bg-gradient-to-r from-blue-500 to-blue-700 text-white rounded-2xl p-6 mb-6 shadow-lg">
          <p class="text-blue-200 text-sm font-medium">Selamat datang,</p>
          <h1 class="text-2xl font-bold mt-1">{{ employeeData.nama }}</h1>
          <p class="text-blue-200 text-sm mt-1">{{ employeeData.posisi }} – {{ employeeData.departemen }}</p>
          <p class="text-blue-200 text-xs mt-1">NIK: {{ employeeData.nik }}</p>
        </div>

        <div class="bg-white rounded-xl border border-gray-200 p-6 mb-6">
          <h2 class="text-lg font-bold text-gray-900 mb-4">Status Probation</h2>
          <div class="flex items-center gap-4 mb-4">
            <div class="flex-1">
              <p class="text-sm text-gray-600">Mulai Probation</p>
              <p class="font-medium text-gray-900">{{ formatDate(employeeData.mulaiProbation) }}</p>
            </div>
            <div class="flex-1">
              <p class="text-sm text-gray-600">Akhir Probation</p>
              <p class="font-medium text-gray-900">{{ formatDate(employeeData.akhirProbation) }}</p>
            </div>
          </div>
          <div class="flex items-center gap-3">
            <p class="text-sm text-gray-600">Status Saat Ini:</p>
            <UiBadge :status="employeeData.status">{{ statusLabel(employeeData.status) }}</UiBadge>
          </div>
        </div>

        <div v-if="penilaianData" class="bg-white rounded-xl border border-gray-200 p-6 mb-6">
          <h2 class="text-lg font-bold text-gray-900 mb-4">Hasil Evaluasi</h2>
          <div class="flex items-center justify-between mb-4">
            <p class="text-sm text-gray-600">Nilai Total</p>
            <div class="flex items-center gap-2">
              <span class="text-3xl font-bold" :class="scoreColor(penilaianData.nilaiTotal)">
                {{ Number(penilaianData.nilaiTotal).toFixed(1) }}
              </span>
              <span class="text-gray-400">/10</span>
            </div>
          </div>
          <div class="w-full bg-gray-200 rounded-full h-3 mb-4">
            <div class="h-3 rounded-full transition-all" :class="scoreBarColor(penilaianData.nilaiTotal)"
              :style="{ width: (Number(penilaianData.nilaiTotal) / 10 * 100) + '%' }"></div>
          </div>
          <div class="space-y-3">
            <div v-for="kat in groupedDetails" :key="kat.kategori" class="border border-gray-100 rounded-lg p-3">
              <div class="flex justify-between items-center">
                <p class="font-medium text-gray-900">{{ kat.kategori }}</p>
                <span class="text-sm font-bold" :class="scoreColor(kat.rataRata)">{{ kat.rataRata.toFixed(1) }}</span>
              </div>
            </div>
          </div>
          <div v-if="penilaianData.catatanTeamLeader" class="mt-4 p-3 bg-blue-50 rounded-lg">
            <p class="text-xs text-blue-600 font-medium mb-1">Catatan Team Leader</p>
            <p class="text-sm text-gray-700">{{ penilaianData.catatanTeamLeader }}</p>
          </div>
          <div v-if="penilaianData.catatanHrd" class="mt-3 p-3 bg-purple-50 rounded-lg">
            <p class="text-xs text-purple-600 font-medium mb-1">Catatan HRD</p>
            <p class="text-sm text-gray-700">{{ penilaianData.catatanHrd }}</p>
          </div>
        </div>
        <div v-else class="bg-white rounded-xl border border-gray-200 p-6 mb-6 text-center text-gray-400">
          <ClipboardList class="w-12 h-12 mx-auto mb-3 text-gray-300" />
          <p class="font-medium text-gray-500">Belum ada evaluasi</p>
          <p class="text-sm mt-1">Evaluasi probation Anda belum dilakukan</p>
        </div>
      </div>
    </div>

    <AppToast />
  </div>
</template>

<script setup lang="ts">
import { LogOut, ClipboardList } from 'lucide-vue-next'

definePageMeta({ layout: false })

const { user, logout } = useAuth()

const { data, pending } = await useFetch('/api/dashboard/team-member')
const employeeData  = computed(() => (data.value as any)?.employee ?? null)
const penilaianData = computed(() => (data.value as any)?.penilaian ?? null)

const groupedDetails = computed(() => {
  const details: any[] = penilaianData.value?.details ?? []
  const map: Record<string, number[]> = {}
  for (const d of details) {
    if (!map[d.kategori]) map[d.kategori] = []
    map[d.kategori].push(Number(d.nilai))
  }
  return Object.entries(map).map(([kategori, vals]) => ({
    kategori, rataRata: vals.reduce((a, b) => a + b, 0) / vals.length,
  }))
})

function formatDate(d: string | null) {
  if (!d) return '-'
  return new Date(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
}
function statusLabel(s: string) {
  const m: Record<string, string> = { lulus: 'LULUS', 'tidak-lulus': 'TIDAK LULUS', warning: 'PERHATIAN', pending: 'PENDING' }
  return m[s] ?? s.toUpperCase()
}
function scoreColor(v: number) {
  if (v >= 7) return 'text-green-600'
  if (v >= 6) return 'text-yellow-600'
  return 'text-red-600'
}
function scoreBarColor(v: number) {
  if (v >= 7) return 'bg-green-500'
  if (v >= 6) return 'bg-yellow-500'
  return 'bg-red-500'
}
</script>
