<template>
  <span :class="classes">
    <slot>{{ label }}</slot>
  </span>
</template>

<script setup lang="ts">
type Status = 'lulus' | 'tidak-lulus' | 'warning' | 'pending' | 'active' | 'selesai'

const props = defineProps<{
  status: Status
  label?: string
}>()

const classes = computed(() => {
  const base = 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold whitespace-nowrap'
  const map: Record<Status, string> = {
    'lulus':       'bg-green-100 text-green-700',
    'tidak-lulus': 'bg-red-100 text-red-700',
    'warning':     'bg-orange-100 text-orange-700',
    'pending':     'bg-gray-100 text-gray-600',
    'active':      'bg-blue-100 text-blue-700',
    'selesai':     'bg-green-100 text-green-700',
  }
  return `${base} ${map[props.status] ?? map.pending}`
})
</script>
