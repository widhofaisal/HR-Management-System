<template>
  <div class="flex min-h-screen bg-gray-50">
    <!-- Desktop Sidebar -->
    <AppSidebar />

    <!-- Main content (shifted right on desktop to make room for sidebar) -->
    <main class="flex-1 min-w-0 lg:ml-64">
      <!-- Mobile header (hamburger + logo) -->
      <AppMobileHeader @open-menu="sidebarOpen = true" />

      <!-- Mobile sidebar overlay -->
      <Teleport to="body">
        <Transition name="fade">
          <div
            v-if="sidebarOpen"
            class="fixed inset-0 bg-black/40 z-40 lg:hidden"
            @click="sidebarOpen = false"
          />
        </Transition>
        <Transition name="slide-left">
          <div v-if="sidebarOpen" class="fixed left-0 top-0 bottom-0 w-64 z-50 lg:hidden">
            <AppSidebar mobile @close="sidebarOpen = false" />
          </div>
        </Transition>
      </Teleport>

      <!-- Page content -->
      <div class="p-6 pt-20 lg:pt-6">
        <slot />
      </div>
    </main>

    <!-- Toast notification -->
    <AppToast />
  </div>
</template>

<script setup lang="ts">
defineOptions({ name: 'DashboardLayout' })
const sidebarOpen = ref(false)
</script>

<style scoped>
.fade-enter-active, .fade-leave-active { transition: opacity 0.2s; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
.slide-left-enter-active, .slide-left-leave-active { transition: transform 0.25s ease; }
.slide-left-enter-from, .slide-left-leave-to { transform: translateX(-100%); }
</style>
