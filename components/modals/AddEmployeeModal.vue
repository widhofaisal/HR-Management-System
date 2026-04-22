<template>
  <Teleport to="body">
    <Transition name="modal">
      <div v-if="open" class="fixed inset-0 z-50 flex items-end md:items-center justify-center p-0 md:p-4">
        <!-- Overlay -->
        <div class="fixed inset-0 bg-black/30 backdrop-blur-sm" @click="$emit('close')" />

        <!-- Modal -->
        <div class="relative bg-white rounded-t-2xl md:rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
          <!-- Header -->
          <div class="sticky top-0 bg-white px-6 py-4 border-b border-gray-200 flex items-center justify-between">
            <div>
              <h2 class="text-xl font-bold text-gray-900">Tambah Karyawan Baru</h2>
              <p class="text-sm text-gray-600 mt-0.5">Isi data karyawan yang akan menjalani probation</p>
            </div>
            <button class="p-2 hover:bg-gray-100 rounded-lg transition-colors" @click="$emit('close')">
              <X class="w-5 h-5 text-gray-500" />
            </button>
          </div>

          <!-- Form -->
          <form class="p-6 space-y-5" @submit.prevent="handleSubmit">
            <!-- NIK -->
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1.5">
                NIK <span class="text-red-500">*</span>
              </label>
              <input
                v-model="form.nik"
                type="text"
                placeholder="Contoh: EMP025"
                class="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                :class="errors.nik ? 'border-red-400' : 'border-gray-300'"
              />
              <p v-if="errors.nik" class="text-sm text-red-600 mt-1">{{ errors.nik }}</p>
            </div>

            <!-- Nama -->
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1.5">
                Nama Lengkap <span class="text-red-500">*</span>
              </label>
              <input
                v-model="form.nama"
                type="text"
                placeholder="Nama lengkap karyawan"
                class="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                :class="errors.nama ? 'border-red-400' : 'border-gray-300'"
              />
              <p v-if="errors.nama" class="text-sm text-red-600 mt-1">{{ errors.nama }}</p>
            </div>

            <!-- Departemen + Posisi -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1.5">
                  Departemen <span class="text-red-500">*</span>
                </label>
                <select
                  v-model="form.departemen"
                  class="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none bg-white transition"
                  :class="errors.departemen ? 'border-red-400' : 'border-gray-300'"
                >
                  <option value="">Pilih Departemen</option>
                  <option v-for="d in departemenList" :key="d" :value="d">{{ d }}</option>
                </select>
                <p v-if="errors.departemen" class="text-sm text-red-600 mt-1">{{ errors.departemen }}</p>
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1.5">
                  Posisi <span class="text-red-500">*</span>
                </label>
                <input
                  v-model="form.posisi"
                  type="text"
                  placeholder="Posisi / jabatan"
                  class="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                  :class="errors.posisi ? 'border-red-400' : 'border-gray-300'"
                />
                <p v-if="errors.posisi" class="text-sm text-red-600 mt-1">{{ errors.posisi }}</p>
              </div>
            </div>

            <!-- Email -->
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
              <input
                v-model="form.email"
                type="email"
                placeholder="email@perusahaan.co.id"
                class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
              />
            </div>

            <!-- Tanggal mulai probation -->
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1.5">
                Tanggal Mulai Probation <span class="text-red-500">*</span>
              </label>
              <input
                v-model="form.mulaiProbation"
                type="date"
                class="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                :class="errors.mulaiProbation ? 'border-red-400' : 'border-gray-300'"
              />
              <p v-if="errors.mulaiProbation" class="text-sm text-red-600 mt-1">{{ errors.mulaiProbation }}</p>
            </div>

            <!-- Actions -->
            <div class="flex gap-3 pt-2">
              <UiButton type="button" variant="ghost" class="flex-1" @click="$emit('close')">
                Batal
              </UiButton>
              <UiButton type="submit" variant="primary" class="flex-1" :loading="submitting">
                Simpan Karyawan
              </UiButton>
            </div>
          </form>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { X } from 'lucide-vue-next'
import type { EmployeeFormData } from '~/types/employee'

const props = defineProps<{ open: boolean }>()
const emit  = defineEmits<{ close: []; submit: [data: EmployeeFormData] }>()

export {}

const departemenList = ['Production', 'Quality Control', 'Warehouse', 'Maintenance', 'Administration', 'Finance', 'IT', 'Marketing']

const defaultForm = (): EmployeeFormData => ({
  nik: '', nama: '', departemen: '', posisi: '',
  email: '', mulaiProbation: new Date().toISOString().split('T')[0],
})

const form       = reactive(defaultForm())
const errors     = reactive<Partial<Record<keyof EmployeeFormData, string>>>({})
const submitting = ref(false)

function validate() {
  Object.keys(errors).forEach(k => delete (errors as any)[k])
  if (!form.nik.trim())           errors.nik           = 'NIK wajib diisi'
  if (!form.nama.trim())          errors.nama          = 'Nama wajib diisi'
  if (!form.departemen)           errors.departemen    = 'Departemen wajib dipilih'
  if (!form.posisi.trim())        errors.posisi        = 'Posisi wajib diisi'
  if (!form.mulaiProbation)       errors.mulaiProbation = 'Tanggal mulai wajib diisi'
  return Object.keys(errors).length === 0
}

async function handleSubmit() {
  if (!validate()) return
  submitting.value = true
  try {
    emit('submit', { ...form })
    Object.assign(form, defaultForm())
    emit('close')
  } finally {
    submitting.value = false
  }
}

// Reset form when modal opens
watch(() => props.open, (val) => { if (!val) Object.assign(form, defaultForm()) })
</script>

<style scoped>
.modal-enter-active, .modal-leave-active { transition: all 0.25s ease; }
.modal-enter-from, .modal-leave-to { opacity: 0; }
</style>
