<template>
  <div>
    <!-- Header -->
    <div class="mb-8">
      <h1 class="text-3xl font-bold text-gray-900 mb-2">Data Karyawan</h1>
      <p class="text-gray-600">Kelola data karyawan probation</p>
    </div>

    <!-- Search + Sort + Add -->
    <div class="flex flex-col sm:flex-row gap-4 mb-6">
      <div class="flex-1 relative">
        <Search class="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        <input
          v-model="search"
          type="text"
          placeholder="Cari nama, NIK, atau departemen..."
          class="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
        />
      </div>
      <select
        v-model="sortBy"
        class="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white"
      >
        <option value="date-newest">Terbaru</option>
        <option value="date-oldest">Terlama</option>
        <option value="name-az">Nama A-Z</option>
        <option value="name-za">Nama Z-A</option>
        <option value="nik-asc">NIK Terendah</option>
      </select>
      <UiButton variant="primary" @click="showAddModal = true">
        <Plus class="w-4 h-4 mr-2" />Tambah Karyawan
      </UiButton>
    </div>

    <!-- Table -->
    <div class="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <!-- Desktop -->
      <div class="hidden lg:block overflow-x-auto">
        <table class="w-full">
          <thead class="bg-gray-50 border-b border-gray-200">
            <tr>
              <th class="px-6 py-4 text-left text-sm font-semibold text-gray-700">NIK</th>
              <th class="px-6 py-4 text-left text-sm font-semibold text-gray-700">Nama</th>
              <th class="px-6 py-4 text-left text-sm font-semibold text-gray-700">Departemen</th>
              <th class="px-6 py-4 text-left text-sm font-semibold text-gray-700">Posisi</th>
              <th class="px-6 py-4 text-left text-sm font-semibold text-gray-700">Mulai Probation</th>
              <th class="px-6 py-4 text-left text-sm font-semibold text-gray-700">Status</th>
              <th class="px-6 py-4 text-left text-sm font-semibold text-gray-700">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-200">
            <tr v-if="refreshing" v-for="i in 5" :key="i">
              <td colspan="7" class="px-6 py-4"><div class="h-4 bg-gray-100 rounded animate-pulse" /></td>
            </tr>
            <tr v-else-if="!sortedData.length">
              <td colspan="7" class="px-6 py-10 text-center text-gray-400">Tidak ada data karyawan</td>
            </tr>
            <tr v-else v-for="emp in sortedData" :key="emp.id" class="hover:bg-gray-50 transition-colors">
              <td class="px-6 py-4 text-gray-700">{{ emp.nik }}</td>
              <td class="px-6 py-4 font-medium text-gray-900">{{ emp.nama }}</td>
              <td class="px-6 py-4 text-gray-600">{{ emp.departemen }}</td>
              <td class="px-6 py-4 text-gray-600">{{ emp.posisi }}</td>
              <td class="px-6 py-4 text-gray-600">{{ formatDate(emp.mulai_probation) }}</td>
              <td class="px-6 py-4">
                <UiBadge :status="emp.status">{{ statusLabel(emp.status) }}</UiBadge>
              </td>
              <td class="px-6 py-4">
                <div class="flex items-center gap-2">
                  <UiButton
                    v-if="emp.penilaian_id"
                    variant="ghost"
                    size="sm"
                    @click="navigateTo(`/hasil-probation/${emp.penilaian_id}`)"
                  >
                    <Eye class="w-4 h-4" />
                  </UiButton>
                  <UiButton
                    variant="ghost"
                    size="sm"
                    class="text-red-600 hover:bg-red-50"
                    @click="openDeleteModal(emp)"
                  >
                    <Trash2 class="w-4 h-4" />
                  </UiButton>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Mobile cards -->
      <div class="lg:hidden divide-y divide-gray-200">
        <div v-if="!sortedData.length" class="px-4 py-10 text-center text-gray-400">Tidak ada data</div>
        <div v-else v-for="emp in sortedData" :key="emp.id" class="p-4 hover:bg-gray-50">
          <div class="flex justify-between items-start mb-2">
            <div>
              <p class="font-semibold text-gray-900">{{ emp.nama }}</p>
              <p class="text-sm text-gray-500">{{ emp.nik }} · {{ emp.departemen }}</p>
              <p class="text-sm text-gray-500">{{ emp.posisi }}</p>
              <p class="text-xs text-gray-400 mt-1">Mulai: {{ formatDate(emp.mulai_probation) }}</p>
            </div>
            <UiBadge :status="emp.status">{{ statusLabel(emp.status) }}</UiBadge>
          </div>
          <div class="flex gap-2 mt-3">
            <UiButton v-if="emp.penilaian_id" variant="ghost" size="sm" @click="navigateTo(`/hasil-probation/${emp.penilaian_id}`)">
              <Eye class="w-4 h-4 mr-1" />Lihat
            </UiButton>
            <UiButton variant="ghost" size="sm" class="text-red-600 hover:bg-red-50" @click="openDeleteModal(emp)">
              <Trash2 class="w-4 h-4 mr-1" />Hapus
            </UiButton>
          </div>
        </div>
      </div>
    </div>

    <!-- Modals -->
    <AddEmployeeModal :open="showAddModal" @close="showAddModal = false" @submit="handleAdd" />
    <DeleteConfirmationModal
      :open="!!deleteTarget"
      :employee-name="deleteTarget?.nama"
      :employee-nik="deleteTarget?.nik"
      :loading="deleting"
      @confirm="handleDelete"
      @cancel="deleteTarget = null"
    />
  </div>
</template>

<script setup lang="ts">
import { Search, Plus, Eye, Trash2 } from 'lucide-vue-next'
import type { EmployeeFormData } from '~/types/employee'

definePageMeta({ layout: 'dashboard' })

const { addEmployee, deleteEmployee, fetchEmployees } = useEmployees()
const search    = ref('')
const sortBy    = ref<'date-newest' | 'date-oldest' | 'name-az' | 'name-za' | 'nik-asc'>('date-newest')
const showAddModal = ref(false)
const deleteTarget = ref<{ id: number; nama: string; nik: string } | null>(null)
const deleting  = ref(false)
const employees = ref<any[]>([])
const refreshing = ref(false)

async function loadEmployees() {
  refreshing.value = true
  try { employees.value = (await fetchEmployees({ search: search.value })) as any[] }
  finally { refreshing.value = false }
}
await loadEmployees()

// Re-fetch on search change (debounced)
let debounceTimer: ReturnType<typeof setTimeout>
watch(search, () => {
  clearTimeout(debounceTimer)
  debounceTimer = setTimeout(loadEmployees, 300)
})

const sortedData = computed(() => {
  const arr = [...employees.value]
  switch (sortBy.value) {
    case 'date-oldest': return arr.reverse()
    case 'name-az':     return arr.sort((a, b) => a.nama.localeCompare(b.nama))
    case 'name-za':     return arr.sort((a, b) => b.nama.localeCompare(a.nama))
    case 'nik-asc':     return arr.sort((a, b) => a.nik.localeCompare(b.nik))
    default:            return arr
  }
})

async function handleAdd(data: EmployeeFormData) {
  await addEmployee(data)
  await loadEmployees()
}

function openDeleteModal(emp: any) {
  deleteTarget.value = { id: emp.id, nama: emp.nama, nik: emp.nik }
}

async function handleDelete() {
  if (!deleteTarget.value) return
  deleting.value = true
  try {
    await deleteEmployee(deleteTarget.value.id)
    deleteTarget.value = null
    await loadEmployees()
  } finally {
    deleting.value = false
  }
}

function formatDate(d: string) {
  if (!d) return '–'
  return new Date(d).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })
}

function statusLabel(s: string) {
  const m: Record<string, string> = { lulus: 'LULUS', 'tidak-lulus': 'TIDAK LULUS', warning: 'PERHATIAN', pending: 'PENDING' }
  return m[s] ?? s.toUpperCase()
}
</script>
