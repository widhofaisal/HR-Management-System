<template>
  <div>
    <!-- Welcome Banner -->
    <div class="mb-8 relative overflow-hidden rounded-2xl">
      <div class="p-8 bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 text-white shadow-xl rounded-2xl">
        <div class="relative z-10 flex items-start justify-between flex-wrap gap-6">
          <div class="flex-1">
            <div class="inline-block px-4 py-1.5 bg-white/20 backdrop-blur-sm rounded-full mb-4">
              <p class="text-sm font-medium text-white/90">{{ greeting }}</p>
            </div>
            <h1 class="text-4xl lg:text-5xl font-bold mb-3 text-white">{{ user?.nama }}</h1>
            <div class="flex flex-wrap items-center gap-3 text-white/90 mb-4">
              <div class="flex items-center gap-2 bg-white/10 px-3 py-1.5 rounded-lg">
                <Users class="w-4 h-4" /><span class="text-sm font-medium">NIK: {{ user?.nik }}</span>
              </div>
              <div class="flex items-center gap-2 bg-white/10 px-3 py-1.5 rounded-lg">
                <Briefcase class="w-4 h-4" /><span class="text-sm font-medium">{{ user?.posisi }}</span>
              </div>
              <div class="flex items-center gap-2 bg-white/10 px-3 py-1.5 rounded-lg">
                <Calendar class="w-4 h-4" /><span class="text-sm font-medium">{{ todayLabel }}</span>
              </div>
            </div>
            <p class="text-white/80 text-base max-w-2xl leading-relaxed">
              Selamat datang di Dashboard Team Leader. Kelola penilaian probation tim Anda dan pantau perkembangan anggota tim dengan mudah.
            </p>
          </div>
          <div class="hidden lg:block">
            <div class="relative">
              <div class="w-32 h-32 rounded-2xl bg-white/10 border-4 border-white/20 flex items-center justify-center">
                <Award class="w-16 h-16 text-white" />
              </div>
              <div class="absolute -bottom-2 -right-2 w-10 h-10 bg-yellow-400 rounded-full border-4 border-white/20 flex items-center justify-center">
                <Target class="w-5 h-5 text-white" />
              </div>
            </div>
          </div>
        </div>
        <div class="absolute top-0 right-0 w-80 h-80 bg-white/5 rounded-full blur-3xl -mr-40 -mt-40" />
        <div class="absolute bottom-0 left-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -ml-32 -mb-32" />
      </div>
    </div>

    <h2 class="text-2xl font-bold text-gray-900 mb-2">Dashboard Overview</h2>
    <p class="text-gray-600 mb-8">Ringkasan status penilaian tim</p>

    <!-- Stats -->
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
      <div class="bg-white rounded-xl border border-gray-200 p-6 flex items-start justify-between">
        <div><p class="text-sm text-gray-600 mb-1">Total Probation</p><p class="text-3xl font-bold text-gray-900">{{ stats?.total ?? '–' }}</p></div>
        <div class="bg-blue-50 p-3 rounded-lg"><Users class="w-6 h-6 text-blue-600" /></div>
      </div>
      <div class="bg-white rounded-xl border border-gray-200 p-6 flex items-start justify-between">
        <div><p class="text-sm text-gray-600 mb-1">Penilaian Belum Selesai</p><p class="text-3xl font-bold text-gray-900">{{ stats?.pending ?? '–' }}</p></div>
        <div class="bg-orange-50 p-3 rounded-lg"><FileText class="w-6 h-6 text-orange-600" /></div>
      </div>
      <div class="bg-white rounded-xl border border-gray-200 p-6 flex items-start justify-between">
        <div><p class="text-sm text-gray-600 mb-1">Penilaian Selesai</p><p class="text-3xl font-bold text-gray-900">{{ stats?.selesai ?? '–' }}</p></div>
        <div class="bg-green-50 p-3 rounded-lg"><CheckCircle class="w-6 h-6 text-green-600" /></div>
      </div>
    </div>

    <!-- Team members table -->
    <div class="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <div class="p-6 border-b border-gray-200 flex items-center justify-between">
        <h2 class="text-xl font-bold text-gray-900">Anggota Tim</h2>
        <select v-model="sortBy" class="px-4 py-2 border border-gray-300 rounded-lg text-sm bg-white focus:ring-2 focus:ring-blue-500 outline-none">
          <option value="date-newest">Terbaru</option>
          <option value="date-oldest">Terlama</option>
          <option value="name-az">Nama A-Z</option>
          <option value="name-za">Nama Z-A</option>
        </select>
      </div>
      <div class="divide-y divide-gray-200">
        <div v-if="pending" class="p-6 text-center text-gray-400">Memuat data tim...</div>
        <div v-else-if="!sortedMembers.length" class="p-6 text-center text-gray-400">Tim Anda belum memiliki anggota</div>
        <div
          v-else
          v-for="member in sortedMembers"
          :key="member.id"
          class="p-4 lg:p-6 hover:bg-gray-50 transition-colors"
        >
          <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div class="flex-1">
              <h3 class="font-semibold text-gray-900 mb-1">{{ member.nama }}</h3>
              <p class="text-sm text-gray-600 mb-1">{{ member.posisi }}</p>
              <p class="text-xs text-gray-500">Mulai Probation: {{ formatDate(member.mulai_probation) }}</p>
            </div>
            <div class="flex items-center gap-3">
              <UiBadge :status="member.status === 'pending' ? 'pending' : 'selesai'">
                {{ member.status === 'pending' ? 'Belum Dinilai' : 'Selesai Dinilai' }}
              </UiBadge>
              <UiButton
                v-if="member.status === 'pending'"
                variant="primary"
                size="sm"
                @click="navigateTo(`/form-penilaian/${member.id}`)"
              >
                <Edit class="w-4 h-4 mr-1" />Nilai
              </UiButton>
              <UiButton
                v-else-if="member.penilaian_id"
                variant="ghost"
                size="sm"
                @click="navigateTo(`/hasil-probation/${member.penilaian_id}`)"
              >
                <Eye class="w-4 h-4 mr-1" />Lihat Hasil
              </UiButton>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Users, Briefcase, Calendar, CheckCircle, FileText, Award, Target, Edit, Eye } from 'lucide-vue-next'

definePageMeta({ layout: 'dashboard' })

const { user } = useAuth()
const sortBy   = ref<'date-newest' | 'date-oldest' | 'name-az' | 'name-za'>('date-newest')

const { data: stats, pending } = await useFetch('/api/dashboard/team-leader')

const sortedMembers = computed(() => {
  const arr = [...((stats.value as any)?.teamMembers ?? [])]
  switch (sortBy.value) {
    case 'date-oldest': return arr.reverse()
    case 'name-az': return arr.sort((a, b) => a.nama.localeCompare(b.nama))
    case 'name-za': return arr.sort((a, b) => b.nama.localeCompare(a.nama))
    default: return arr
  }
})

const greeting  = computed(() => { const h = new Date().getHours(); return h < 12 ? '🌅 Selamat Pagi' : h < 15 ? '☀️ Selamat Siang' : h < 18 ? '🌤️ Selamat Sore' : '🌙 Selamat Malam' })
const todayLabel = computed(() => new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }))

function formatDate(d: string) {
  return d ? new Date(d).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }) : '–'
}
</script>
