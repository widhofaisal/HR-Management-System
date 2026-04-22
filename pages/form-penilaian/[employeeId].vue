<template>
  <div>
    <UiButton variant="ghost" class="mb-6" @click="navigateTo('/team-leader-dashboard')">
      <ArrowLeft class="w-4 h-4 mr-2" />Kembali
    </UiButton>

    <!-- Stepper -->
    <div class="flex items-center mb-8">
      <div v-for="(step, i) in steps" :key="i" class="flex items-center">
        <div class="flex items-center gap-2">
          <div class="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-colors"
            :class="i <= currentStep ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-500'">
            {{ i + 1 }}
          </div>
          <span class="text-sm font-medium hidden sm:block"
            :class="i <= currentStep ? 'text-blue-600' : 'text-gray-400'">{{ step }}</span>
        </div>
        <div v-if="i < steps.length - 1" class="w-8 sm:w-16 h-0.5 mx-2"
          :class="i < currentStep ? 'bg-blue-600' : 'bg-gray-200'"></div>
      </div>
    </div>

    <!-- Step 0: Data Karyawan -->
    <div v-if="currentStep === 0" class="bg-white rounded-xl border border-gray-200 p-6">
      <h2 class="text-xl font-bold text-gray-900 mb-6">Data Karyawan</h2>
      <div v-if="empPending" class="text-gray-400 text-center py-8">Memuat...</div>
      <div v-else-if="employee">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
          <div><p class="text-sm text-gray-500">NIK</p><p class="font-medium text-gray-900">{{ employee.nik }}</p></div>
          <div><p class="text-sm text-gray-500">Nama</p><p class="font-medium text-gray-900">{{ employee.nama }}</p></div>
          <div><p class="text-sm text-gray-500">Departemen</p><p class="font-medium text-gray-900">{{ employee.departemen }}</p></div>
          <div><p class="text-sm text-gray-500">Posisi</p><p class="font-medium text-gray-900">{{ employee.posisi }}</p></div>
          <div><p class="text-sm text-gray-500">Email</p><p class="font-medium text-gray-900">{{ employee.email ?? '-' }}</p></div>
          <div><p class="text-sm text-gray-500">Mulai Probation</p><p class="font-medium text-gray-900">{{ formatDate(employee.mulai_probation) }}</p></div>
        </div>
        <div class="flex justify-end">
          <UiButton @click="currentStep = 1">Lanjut ke Penilaian</UiButton>
        </div>
      </div>
    </div>

    <!-- Step 1: Penilaian -->
    <div v-if="currentStep === 1" class="space-y-6">
      <div v-for="kat in kategoris" :key="kat.key" class="bg-white rounded-xl border border-gray-200 p-6">
        <h2 class="text-lg font-bold text-gray-900 mb-4">{{ kat.label }}</h2>
        <div class="space-y-4">
          <div v-for="aspek in kat.aspeks" :key="aspek" class="border border-gray-100 rounded-lg p-4">
            <div class="flex justify-between items-center mb-2">
              <p class="font-medium text-gray-800">{{ aspek }}</p>
              <span class="text-lg font-bold" :class="scoreColor(scores[kat.key][aspek])">
                {{ scores[kat.key][aspek] }}
              </span>
            </div>
            <input type="range" min="1" max="10" step="1"
              v-model.number="scores[kat.key][aspek]"
              @change="checkWarning(kat.key, aspek)"
              class="w-full accent-blue-600" />
            <div class="flex justify-between text-xs text-gray-400 mt-1">
              <span>1 (Sangat Kurang)</span><span>10 (Sangat Baik)</span>
            </div>
          </div>
        </div>
        <div class="mt-4 bg-gray-50 rounded-lg px-4 py-2 flex justify-between items-center">
          <p class="text-sm text-gray-600">Rata-rata kategori:</p>
          <p class="font-bold" :class="scoreColor(avgKategori(kat.key))">{{ avgKategori(kat.key).toFixed(1) }}</p>
        </div>
      </div>
      <div class="flex justify-between">
        <UiButton variant="secondary" @click="currentStep = 0">Kembali</UiButton>
        <UiButton @click="currentStep = 2">Lihat Ringkasan</UiButton>
      </div>
    </div>

    <!-- Step 2: Ringkasan & Submit -->
    <div v-if="currentStep === 2" class="bg-white rounded-xl border border-gray-200 p-6">
      <h2 class="text-xl font-bold text-gray-900 mb-6">Ringkasan Penilaian</h2>
      <div class="mb-6 p-4 bg-blue-50 rounded-xl flex justify-between items-center">
        <span class="font-medium text-gray-800">Nilai Total</span>
        <span class="text-3xl font-bold" :class="scoreColor(nilaiTotal)">{{ nilaiTotal.toFixed(1) }}</span>
      </div>
      <div class="space-y-3 mb-6">
        <div v-for="kat in kategoris" :key="kat.key" class="flex justify-between items-center border-b border-gray-100 pb-2">
          <span class="text-gray-700">{{ kat.label }}</span>
          <span class="font-semibold" :class="scoreColor(avgKategori(kat.key))">{{ avgKategori(kat.key).toFixed(1) }}</span>
        </div>
      </div>
      <div class="mb-6">
        <label class="block text-sm font-medium text-gray-700 mb-2">Catatan Team Leader (opsional)</label>
        <textarea v-model="catatan" rows="3"
          class="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Tambahkan catatan..."></textarea>
      </div>
      <div class="flex justify-between">
        <UiButton variant="secondary" @click="currentStep = 1">Kembali</UiButton>
        <UiButton :loading="submitting" @click="handleSubmit">Kirim Penilaian</UiButton>
      </div>
    </div>

    <WarningModal
      v-if="warningModal.show"
      :aspek="warningModal.aspek"
      :nilai="warningModal.nilai"
      @confirm="handleWarningConfirm"
      @cancel="handleWarningCancel"
    />
  </div>
</template>

<script setup lang="ts">
import { ArrowLeft } from 'lucide-vue-next'

definePageMeta({ layout: 'dashboard' })

const route      = useRoute()
const employeeId = computed(() => route.params.employeeId as string)
const { user }   = useAuth()
const { submitPenilaian } = usePenilaian()
const toast      = useToast()

const steps = ['Data Karyawan', 'Penilaian', 'Ringkasan']
const currentStep = ref(0)
const catatan     = ref('')
const submitting  = ref(false)

const { data: empData, pending: empPending } = await useFetch(`/api/employees/${employeeId.value}`)
const employee = computed(() => (empData.value as any)?.employee ?? empData.value ?? null)

const kategoris = [
  {
    key: 'Kinerja',
    label: 'Kinerja & Produktivitas',
    aspeks: ['Kualitas Kerja', 'Kecepatan Kerja', 'Inisiatif', 'Kemampuan Teknis'],
  },
  {
    key: 'Kedisiplinan',
    label: 'Kedisiplinan',
    aspeks: ['Kehadiran', 'Ketepatan Waktu', 'Kepatuhan SOP'],
  },
  {
    key: 'Sikap',
    label: 'Sikap & Perilaku',
    aspeks: ['Kerja Tim', 'Komunikasi', 'Tanggung Jawab', 'Adaptasi'],
  },
]

const scores = reactive<Record<string, Record<string, number>>>({
  Kinerja:      { 'Kualitas Kerja': 7, 'Kecepatan Kerja': 7, 'Inisiatif': 7, 'Kemampuan Teknis': 7 },
  Kedisiplinan: { 'Kehadiran': 7, 'Ketepatan Waktu': 7, 'Kepatuhan SOP': 7 },
  Sikap:        { 'Kerja Tim': 7, 'Komunikasi': 7, 'Tanggung Jawab': 7, 'Adaptasi': 7 },
})

const allAspeks = computed(() => {
  const arr: Array<{ kategori: string; aspek: string; nilai: number }> = []
  for (const kat of kategoris) {
    for (const aspek of kat.aspeks) {
      arr.push({ kategori: kat.key, aspek, nilai: scores[kat.key][aspek] })
    }
  }
  return arr
})

const nilaiTotal = computed(() => {
  const vals = allAspeks.value.map(a => a.nilai)
  return vals.reduce((a, b) => a + b, 0) / vals.length
})

function avgKategori(key: string) {
  const vals = Object.values(scores[key])
  return vals.reduce((a, b) => a + b, 0) / vals.length
}

function scoreColor(v: number) {
  if (v >= 7) return 'text-green-600'
  if (v >= 6) return 'text-yellow-600'
  return 'text-red-600'
}

function formatDate(d: string | null) {
  if (!d) return '-'
  return new Date(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
}

// Warning modal state
const warningModal = reactive({ show: false, aspek: '', nilai: 0, key: '', pendingResolve: null as any })

function checkWarning(key: string, aspek: string) {
  if (scores[key][aspek] < 6) {
    warningModal.show  = true
    warningModal.aspek = aspek
    warningModal.nilai = scores[key][aspek]
    warningModal.key   = key
  }
}
function handleWarningConfirm() { warningModal.show = false }
function handleWarningCancel()  { scores[warningModal.key][warningModal.aspek] = 6; warningModal.show = false }

async function handleSubmit() {
  if (!employee.value) return
  submitting.value = true
  try {
    const result = await submitPenilaian({
      employeeId: employee.value.id,
      catatanTeamLeader: catatan.value,
      aspeks: allAspeks.value,
    })
    toast.show('Penilaian berhasil dikirim', 'success')
    await navigateTo(`/hasil-probation/${(result as any).penilaianId}`)
  } catch (e: any) {
    toast.show(e?.data?.message ?? 'Gagal mengirim penilaian', 'error')
  } finally {
    submitting.value = false
  }
}
</script>
