<template>
  <Teleport to="body">
    <Transition name="modal">
      <div v-if="open" class="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div class="fixed inset-0 bg-black/30 backdrop-blur-sm" />
        <div class="relative bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
          <div class="flex items-center gap-4 mb-4">
            <div class="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center flex-shrink-0">
              <AlertTriangle class="w-6 h-6 text-orange-600" />
            </div>
            <div>
              <h3 class="text-lg font-bold text-gray-900">Nilai di Bawah 6</h3>
              <p class="text-sm text-gray-600">Wajib berikan alasan untuk nilai rendah</p>
            </div>
          </div>

          <div class="bg-orange-50 rounded-lg p-3 mb-4">
            <p class="text-sm font-medium text-orange-800">Aspek: <span class="font-semibold">{{ aspek }}</span></p>
            <p class="text-sm text-orange-700">Nilai: <span class="font-bold">{{ nilai }}</span></p>
          </div>

          <div class="mb-5">
            <label class="block text-sm font-medium text-gray-700 mb-1.5">
              Alasan memberikan nilai rendah <span class="text-red-500">*</span>
            </label>
            <textarea
              v-model="alasan"
              rows="3"
              placeholder="Jelaskan alasan pemberian nilai di bawah 6..."
              class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none resize-none"
              :class="alasanError ? 'border-red-400' : ''"
            />
            <p v-if="alasanError" class="text-sm text-red-600 mt-1">Alasan wajib diisi</p>
          </div>

          <div class="flex gap-3">
            <UiButton variant="ghost" class="flex-1" @click="$emit('cancel')">Batal</UiButton>
            <UiButton variant="primary" class="flex-1" @click="handleConfirm">Simpan & Lanjutkan</UiButton>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { AlertTriangle } from 'lucide-vue-next'

defineProps<{ open: boolean; aspek?: string; nilai?: number }>()
const emit = defineEmits<{ confirm: [alasan: string]; cancel: [] }>()

const alasan      = ref('')
const alasanError = ref(false)

function handleConfirm() {
  if (!alasan.value.trim()) { alasanError.value = true; return }
  emit('confirm', alasan.value)
  alasan.value      = ''
  alasanError.value = false
}

watch(() => alasan.value, () => { if (alasanError.value) alasanError.value = false })
</script>

<style scoped>
.modal-enter-active, .modal-leave-active { transition: all 0.2s ease; }
.modal-enter-from, .modal-leave-to { opacity: 0; transform: scale(0.95); }
</style>
