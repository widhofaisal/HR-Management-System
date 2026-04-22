<template>
  <div class="min-h-screen bg-gradient-to-br from-blue-50 to-green-50">
    <slot />
  </div>
</template>

<script setup lang="ts">
defineOptions({ name: 'AuthLayout' })
</script>
