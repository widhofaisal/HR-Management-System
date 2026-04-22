<template>
  <Teleport to="body">
    <Transition name="modal">
      <div v-if="open" class="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div class="fixed inset-0 bg-black/30 backdrop-blur-sm" @click="$emit('cancel')" />
        <div class="relative bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
          <div class="flex items-center gap-4 mb-4">
            <div class="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0">
              <Trash2 class="w-6 h-6 text-red-600" />
            </div>
            <div>
              <h3 class="text-lg font-bold text-gray-900">Hapus Karyawan</h3>
              <p class="text-sm text-gray-600">Tindakan ini tidak dapat dibatalkan.</p>
            </div>
          </div>

          <div class="bg-red-50 rounded-lg p-4 mb-6">
            <p class="text-sm text-gray-700">
              Anda akan menghapus data karyawan:
            </p>
            <p class="font-semibold text-gray-900 mt-1">{{ employeeName }}</p>
            <p class="text-sm text-gray-600">NIK: {{ employeeNik }}</p>
          </div>

          <div class="flex gap-3">
            <UiButton variant="ghost" class="flex-1" @click="$emit('cancel')">Batal</UiButton>
            <UiButton variant="danger" class="flex-1" :loading="loading" @click="$emit('confirm')">
              Ya, Hapus
            </UiButton>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { Trash2 } from 'lucide-vue-next'
defineProps<{ open: boolean; employeeName?: string; employeeNik?: string; loading?: boolean }>()
defineEmits<{ confirm: []; cancel: [] }>()
</script>

<style scoped>
.modal-enter-active, .modal-leave-active { transition: all 0.2s ease; }
.modal-enter-from, .modal-leave-to { opacity: 0; transform: scale(0.95); }
</style>
