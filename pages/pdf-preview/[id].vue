<template>
  <div class="min-h-screen bg-white">
    <div class="max-w-3xl mx-auto px-6 py-8 print:px-4">
      <!-- Print Header -->
      <div class="flex items-center justify-between mb-8 print:mb-6">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center print:hidden">
            <span class="text-white font-bold">HR</span>
          </div>
          <div>
            <h1 class="text-xl font-bold text-gray-900">PT Sumber Masanda Jaya</h1>
            <p class="text-sm text-gray-500">Laporan Evaluasi Probation</p>
          </div>
        </div>
        <UiButton class="print:hidden" @click="window.print()">
          <Printer class="w-4 h-4 mr-2" />Download / Print PDF
        </UiButton>
      </div>

      <div v-if="pending" class="text-center text-gray-400 py-16">Memuat...</div>
      <div v-else-if="penilaian">
        <!-- Employee Info Table -->
        <div class="border border-gray-300 rounded-lg overflow-hidden mb-6">
          <div class="bg-blue-600 text-white px-4 py-2 font-bold">DATA KARYAWAN</div>
          <div class="grid grid-cols-2 divide-x divide-gray-200">
            <div class="p-3 border-b border-gray-200"><p class="text-xs text-gray-500">NIK</p><p class="font-medium">{{ penilaian.employee?.nik }}</p></div>
            <div class="p-3 border-b border-gray-200"><p class="text-xs text-gray-500">Nama Lengkap</p><p class="font-medium">{{ penilaian.employee?.nama }}</p></div>
            <div class="p-3 border-b border-gray-200"><p class="text-xs text-gray-500">Departemen</p><p class="font-medium">{{ penilaian.employee?.departemen }}</p></div>
            <div class="p-3 border-b border-gray-200"><p class="text-xs text-gray-500">Posisi</p><p class="font-medium">{{ penilaian.employee?.posisi }}</p></div>
            <div class="p-3"><p class="text-xs text-gray-500">Tanggal Penilaian</p><p class="font-medium">{{ formatDate(penilaian.tanggalPenilaian) }}</p></div>
            <div class="p-3"><p class="text-xs text-gray-500">Status</p><p class="font-medium uppercase">{{ penilaian.status }}</p></div>
          </div>
        </div>

        <!-- Score Table -->
        <div class="border border-gray-300 rounded-lg overflow-hidden mb-6">
          <div class="bg-blue-600 text-white px-4 py-2 font-bold">PENILAIAN KINERJA</div>
          <table class="w-full text-sm">
            <thead class="bg-gray-50">
              <tr>
                <th class="px-4 py-2 text-left text-gray-700 font-semibold">Kategori</th>
                <th class="px-4 py-2 text-left text-gray-700 font-semibold">Aspek</th>
                <th class="px-4 py-2 text-center text-gray-700 font-semibold w-16">Nilai</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-gray-200">
              <template v-for="kat in penilaian.kategoris" :key="kat.kategori">
                <tr v-for="(detail, i) in kat.details" :key="detail.aspek">
                  <td v-if="i === 0" :rowspan="kat.details.length" class="px-4 py-2 font-medium text-gray-800 border-r border-gray-200 align-top">{{ kat.kategori }}</td>
                  <td class="px-4 py-2 text-gray-700">{{ detail.aspek }}</td>
                  <td class="px-4 py-2 text-center font-bold" :class="scoreColor(detail.nilai)">{{ detail.nilai }}</td>
                </tr>
                <tr class="bg-gray-50">
                  <td class="px-4 py-2 font-semibold text-gray-700 text-right border-r border-gray-200">Rata-rata {{ kat.kategori }}:</td>
                  <td class="px-4 py-2 text-center font-bold" :class="scoreColor(kat.rataRata)">{{ Number(kat.rataRata).toFixed(1) }}</td>
                </tr>
              </template>
              <tr class="bg-blue-50">
                <td colspan="2" class="px-4 py-3 font-bold text-gray-900 text-right border-r border-gray-200">NILAI TOTAL:</td>
                <td class="px-4 py-3 text-center font-bold text-lg" :class="scoreColor(penilaian.nilaiTotal)">{{ Number(penilaian.nilaiTotal).toFixed(1) }}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Catatan -->
        <div v-if="penilaian.catatanTeamLeader || penilaian.catatanHrd" class="border border-gray-300 rounded-lg overflow-hidden mb-6">
          <div class="bg-blue-600 text-white px-4 py-2 font-bold">CATATAN</div>
          <div class="p-4 space-y-3">
            <div v-if="penilaian.catatanTeamLeader">
              <p class="text-xs font-semibold text-gray-500 uppercase mb-1">Team Leader:</p>
              <p class="text-gray-800">{{ penilaian.catatanTeamLeader }}</p>
            </div>
            <div v-if="penilaian.catatanHrd">
              <p class="text-xs font-semibold text-gray-500 uppercase mb-1">HRD:</p>
              <p class="text-gray-800">{{ penilaian.catatanHrd }}</p>
            </div>
          </div>
        </div>

        <!-- Signature Section -->
        <div class="border border-gray-300 rounded-lg overflow-hidden">
          <div class="bg-blue-600 text-white px-4 py-2 font-bold">TANDA TANGAN</div>
          <div class="grid grid-cols-3 divide-x divide-gray-200 p-4">
            <div class="text-center px-4">
              <p class="text-sm font-semibold text-gray-700 mb-2">Team Leader</p>
              <div class="h-16 border-b border-gray-400 mb-2"></div>
              <p class="text-sm text-gray-600">{{ penilaian.teamLeader?.nama }}</p>
            </div>
            <div class="text-center px-4">
              <p class="text-sm font-semibold text-gray-700 mb-2">HRD Manager</p>
              <div class="h-16 border-b border-gray-400 mb-2"></div>
              <p class="text-sm text-gray-400">(.......................)</p>
            </div>
            <div class="text-center px-4">
              <p class="text-sm font-semibold text-gray-700 mb-2">Karyawan</p>
              <div class="h-16 border-b border-gray-400 mb-2"></div>
              <p class="text-sm text-gray-600">{{ penilaian.employee?.nama }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Printer } from 'lucide-vue-next'

definePageMeta({ layout: false })

const route = useRoute()
const id    = computed(() => route.params.id as string)
const { data, pending } = await useFetch(`/api/penilaian/${id.value}`)
const penilaian = computed(() => data.value as any)

const window = process.client ? globalThis.window : null

function formatDate(d: string | null) {
  if (!d) return '-'
  return new Date(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
}
function scoreColor(v: number) {
  if (v >= 7) return 'text-green-600'
  if (v >= 6) return 'text-yellow-600'
  return 'text-red-600'
}
</script>

<style>
@media print {
  .print\:hidden { display: none !important; }
}
</style>
