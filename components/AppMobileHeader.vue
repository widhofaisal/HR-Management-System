<template>
  <header class="lg:hidden fixed top-0 left-0 right-0 bg-white border-b border-gray-200 z-30 shadow-sm">
    <div class="px-4 py-3 flex items-center justify-between">
      <button
        class="p-2 rounded-lg hover:bg-gray-100 transition-colors"
        @click="$emit('open-menu')"
      >
        <Menu class="w-6 h-6 text-gray-700" />
      </button>
      <div class="flex items-center gap-2">
        <div class="w-8 h-8 bg-gradient-to-br from-blue-600 to-green-600 rounded-lg flex items-center justify-center">
          <Building2 class="w-5 h-5 text-white" />
        </div>
        <span class="font-bold text-gray-900 text-sm">HRD System</span>
      </div>
      <div class="w-10" /><!-- Spacer for visual balance -->
    </div>
  </header>
</template>

<script setup lang="ts">
import { Menu, Building2 } from 'lucide-vue-next'
defineEmits<{ 'open-menu': [] }>()
</script>
