<template>
  <div>
    <div class="mb-8">
      <UiButton variant="ghost" class="mb-4" @click="navigateTo('/team-leader-dashboard')">
        <ArrowLeft class="w-4 h-4 mr-2" />Kembali ke Dashboard
      </UiButton>
      <h1 class="text-3xl font-bold text-gray-900 mb-2">{{ title }}</h1>
      <p class="text-gray-600">Total: {{ employees.length }} karyawan</p>
    </div>

    <div class="bg-white rounded-xl border border-gray-200 p-6 mb-6 flex items-center gap-4">
      <div class="bg-blue-50 p-4 rounded-lg"><Users class="w-8 h-8 text-blue-600" /></div>
      <div>
        <p class="text-sm text-gray-600">Total Karyawan</p>
        <p class="text-4xl font-bold text-gray-900">{{ employees.length }}</p>
      </div>
    </div>

    <div class="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <div class="p-6 border-b border-gray-200"><h2 class="text-xl font-bold text-gray-900">Daftar Karyawan</h2></div>
      <div class="hidden md:block overflow-x-auto">
        <table class="w-full">
          <thead class="bg-gray-50 border-b border-gray-200">
            <tr>
              <th class="px-6 py-4 text-left text-sm font-semibold text-gray-700">No</th>
              <th class="px-6 py-4 text-left text-sm font-semibold text-gray-700">NIK</th>
              <th class="px-6 py-4 text-left text-sm font-semibold text-gray-700">Nama</th>
              <th class="px-6 py-4 text-left text-sm font-semibold text-gray-700">Departemen</th>
              <th class="px-6 py-4 text-left text-sm font-semibold text-gray-700">Posisi</th>
              <th class="px-6 py-4 text-left text-sm font-semibold text-gray-700">Status</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-200">
            <tr v-if="pending"><td colspan="6" class="px-6 py-8 text-center text-gray-400">Memuat...</td></tr>
            <tr v-else v-for="(emp, i) in employees" :key="emp.id" class="hover:bg-gray-50">
              <td class="px-6 py-4 text-gray-500">{{ i + 1 }}</td>
              <td class="px-6 py-4 text-gray-700">{{ emp.nik }}</td>
              <td class="px-6 py-4 font-medium text-gray-900">{{ emp.nama }}</td>
              <td class="px-6 py-4 text-gray-600">{{ emp.departemen }}</td>
              <td class="px-6 py-4 text-gray-600">{{ emp.posisi }}</td>
              <td class="px-6 py-4">
                <UiBadge :status="emp.status">{{ statusLabel(emp.status) }}</UiBadge>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="md:hidden divide-y divide-gray-200">
        <div v-for="(emp, i) in employees" :key="emp.id" class="p-4">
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
import { ArrowLeft, Users } from 'lucide-vue-next'

definePageMeta({ layout: 'dashboard' })

const route    = useRoute()
const category = computed(() => route.params.category as string)
const { user } = useAuth()

const { data, pending } = await useFetch('/api/employees', {
  query: { teamLeaderId: (user.value as any)?.id, category: category.value },
})
const employees = computed(() => (data.value as any[]) ?? [])

const titleMap: Record<string, string> = {
  active:     'Anggota Tim Aktif',
  inprogress: 'Evaluasi Sedang Berlangsung',
  completed:  'Evaluasi Selesai',
}
const title = computed(() => titleMap[category.value] ?? 'Daftar Karyawan Tim')

function statusLabel(s: string) {
  const m: Record<string, string> = { lulus: 'SELESAI', 'tidak-lulus': 'TIDAK LULUS', warning: 'PERHATIAN', pending: 'PENDING' }
  return m[s] ?? s.toUpperCase()
}
</script>
