<template>
  <div>
    <div class="mb-6 flex items-center justify-between">
      <UiButton variant="ghost" @click="$router.back()">
        <ArrowLeft class="w-4 h-4 mr-2" />Kembali
      </UiButton>
      <UiButton v-if="isHrd" variant="secondary" @click="navigateTo(`/pdf-preview/${id}`)">
        <FileText class="w-4 h-4 mr-2" />Lihat PDF
      </UiButton>
    </div>

    <div v-if="pending" class="text-center text-gray-400 py-16">Memuat data...</div>
    <div v-else-if="penilaian">
      <!-- Header -->
      <div class="bg-gradient-to-r from-blue-600 to-indigo-700 text-white rounded-2xl p-6 mb-6 shadow-lg">
        <p class="text-blue-200 text-sm">Hasil Evaluasi Probation</p>
        <h1 class="text-2xl font-bold mt-1">{{ penilaian.employee?.nama }}</h1>
        <p class="text-blue-200 text-sm mt-1">{{ penilaian.employee?.posisi }} – {{ penilaian.employee?.departemen }}</p>
      </div>

      <!-- Total Score -->
      <div class="bg-white rounded-xl border border-gray-200 p-6 mb-6 flex items-center justify-between">
        <div>
          <p class="text-sm text-gray-500 mb-1">Nilai Total</p>
          <p class="text-5xl font-bold" :class="scoreColor(penilaian.nilaiTotal)">
            {{ Number(penilaian.nilaiTotal).toFixed(1) }}
          </p>
          <p class="text-gray-400 text-sm">/10.0</p>
        </div>
        <div class="text-right">
          <UiBadge :status="penilaian.status" class="text-base px-4 py-2">
            {{ statusLabel(penilaian.status) }}
          </UiBadge>
          <p class="text-sm text-gray-500 mt-2">{{ formatDate(penilaian.tanggalPenilaian) }}</p>
        </div>
      </div>

      <!-- Per Category Scores -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div v-for="kat in penilaian.kategoris" :key="kat.kategori"
          class="bg-white rounded-xl border border-gray-200 p-5">
          <p class="font-semibold text-gray-800 mb-3">{{ kat.kategori }}</p>
          <div class="space-y-2">
            <div v-for="detail in kat.details" :key="detail.aspek"
              class="flex justify-between text-sm border-b border-gray-50 pb-1">
              <span class="text-gray-600">{{ detail.aspek }}</span>
              <span class="font-medium" :class="scoreColor(detail.nilai)">{{ detail.nilai }}</span>
            </div>
          </div>
          <div class="mt-3 pt-2 border-t border-gray-200 flex justify-between">
            <span class="text-sm font-medium text-gray-700">Rata-rata</span>
            <span class="font-bold" :class="scoreColor(kat.rataRata)">{{ Number(kat.rataRata).toFixed(1) }}</span>
          </div>
        </div>
      </div>

      <!-- Catatan -->
      <div class="bg-white rounded-xl border border-gray-200 p-6 mb-6">
        <h3 class="text-lg font-bold text-gray-900 mb-4">Catatan</h3>
        <div v-if="penilaian.catatanTeamLeader" class="mb-4 p-4 bg-blue-50 rounded-lg">
          <p class="text-xs text-blue-600 font-medium mb-1">Team Leader</p>
          <p class="text-gray-700">{{ penilaian.catatanTeamLeader }}</p>
        </div>
        <div v-if="penilaian.catatanHrd" class="mb-4 p-4 bg-purple-50 rounded-lg">
          <p class="text-xs text-purple-600 font-medium mb-1">HRD</p>
          <p class="text-gray-700">{{ penilaian.catatanHrd }}</p>
        </div>
        <!-- HRD can add/edit catatan -->
        <div v-if="isHrd" class="mt-4">
          <label class="block text-sm font-medium text-gray-700 mb-2">Tambah / Edit Catatan HRD</label>
          <textarea v-model="catatanHrd" rows="3"
            class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Catatan HRD..."></textarea>
          <UiButton :loading="saving" class="mt-2" size="sm" @click="saveCatatanHrd">Simpan Catatan</UiButton>
        </div>
      </div>

      <!-- Signature Section -->
      <div class="bg-white rounded-xl border border-gray-200 p-6">
        <h3 class="text-lg font-bold text-gray-900 mb-6">Tanda Tangan</h3>
        <div class="grid grid-cols-3 gap-6 text-center">
          <div>
            <div class="h-16 border-b border-gray-400 mb-2"></div>
            <p class="text-sm font-medium text-gray-700">Team Leader</p>
            <p class="text-xs text-gray-500">{{ penilaian.teamLeader?.nama }}</p>
          </div>
          <div>
            <div class="h-16 border-b border-gray-400 mb-2"></div>
            <p class="text-sm font-medium text-gray-700">HRD Manager</p>
          </div>
          <div>
            <div class="h-16 border-b border-gray-400 mb-2"></div>
            <p class="text-sm font-medium text-gray-700">Karyawan</p>
            <p class="text-xs text-gray-500">{{ penilaian.employee?.nama }}</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ArrowLeft, FileText } from 'lucide-vue-next'

definePageMeta({ layout: 'dashboard' })

const route = useRoute()
const id    = computed(() => route.params.id as string)
const { user } = useAuth()
const isHrd    = computed(() => (user.value as any)?.role === 'hrd')
const { updateCatatanHrd } = usePenilaian()
const toast = useToast()

const { data, pending } = await useFetch(`/api/penilaian/${id.value}`)
const penilaian = computed(() => data.value as any)

const catatanHrd = ref('')
watch(penilaian, (p) => { if (p?.catatanHrd) catatanHrd.value = p.catatanHrd }, { immediate: true })

const saving = ref(false)
async function saveCatatanHrd() {
  saving.value = true
  try {
    await updateCatatanHrd(id.value, catatanHrd.value)
    toast.show('Catatan HRD berhasil disimpan', 'success')
    await refreshNuxtData()
  } catch {
    toast.show('Gagal menyimpan catatan', 'error')
  } finally {
    saving.value = false
  }
}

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
</script>
