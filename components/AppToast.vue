<template>
  <Teleport to="body">
    <Transition name="toast">
      <div
        v-if="toast.visible"
        class="fixed bottom-6 right-6 z-[100] flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg text-white text-sm font-medium max-w-sm"
        :class="toastClass"
      >
        <component :is="toastIcon" class="w-5 h-5 flex-shrink-0" />
        <span>{{ toast.message }}</span>
        <button class="ml-2 hover:opacity-70" @click="dismiss">
          <X class="w-4 h-4" />
        </button>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { CheckCircle, AlertCircle, Info, X } from 'lucide-vue-next'
import { useToast } from '~/composables/useToast'

const { toast, dismiss } = useToast()

const toastClass = computed(() => ({
  'bg-green-600': toast.value.type === 'success',
  'bg-red-600':   toast.value.type === 'error',
  'bg-blue-600':  toast.value.type === 'info',
}))

const toastIcon = computed(() => {
  const map = { success: CheckCircle, error: AlertCircle, info: Info }
  return map[toast.value.type] ?? Info
})
</script>

<style scoped>
.toast-enter-active, .toast-leave-active { transition: all 0.3s ease; }
.toast-enter-from, .toast-leave-to { opacity: 0; transform: translateY(1rem); }
</style>
