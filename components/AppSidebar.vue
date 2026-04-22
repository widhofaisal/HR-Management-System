<template>
  <!-- Desktop sidebar (fixed, always visible on lg+) -->
  <aside
    class="bg-white border-r border-gray-200 flex flex-col h-full"
    :class="[
      mobile
        ? 'w-64 h-full'
        : 'hidden lg:flex fixed left-0 top-0 bottom-0 w-64 z-30'
    ]"
  >
    <!-- Logo -->
    <div class="p-6 border-b border-gray-200">
      <div class="flex items-center gap-3">
        <div class="w-10 h-10 bg-gradient-to-br from-blue-600 to-green-600 rounded-lg flex items-center justify-center flex-shrink-0">
          <Building2 class="w-6 h-6 text-white" />
        </div>
        <div class="min-w-0">
          <p class="font-bold text-gray-900 truncate">HRD System</p>
          <p class="text-xs text-gray-500 truncate">PT Sumber Masanda Jaya</p>
        </div>
        <!-- Mobile close button -->
        <button
          v-if="mobile"
          class="ml-auto p-1 hover:bg-gray-100 rounded-lg"
          @click="$emit('close')"
        >
          <X class="w-5 h-5 text-gray-500" />
        </button>
      </div>
    </div>

    <!-- Navigation -->
    <nav class="flex-1 p-4 space-y-1 overflow-y-auto">
      <NuxtLink
        v-for="item in navItems"
        :key="item.href"
        :to="item.href"
        class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors text-sm font-medium"
        :class="{ 'bg-blue-50 text-blue-700 hover:bg-blue-50': isActive(item.href) }"
        @click="mobile && $emit('close')"
      >
        <component :is="item.icon" class="w-5 h-5 flex-shrink-0" />
        <span>{{ item.label }}</span>
      </NuxtLink>
    </nav>

    <!-- User info + Logout -->
    <div class="p-4 border-t border-gray-200">
      <div class="flex items-center gap-3 mb-3 px-1">
        <div class="w-9 h-9 bg-gradient-to-br from-blue-100 to-green-100 rounded-full flex items-center justify-center flex-shrink-0">
          <User class="w-5 h-5 text-blue-600" />
        </div>
        <div class="min-w-0">
          <p class="text-sm font-semibold text-gray-900 truncate">{{ user?.nama }}</p>
          <p class="text-xs text-gray-500 truncate">{{ user?.nik }}</p>
        </div>
      </div>
      <button
        class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-gray-700 hover:bg-red-50 hover:text-red-700 transition-colors w-full text-sm font-medium"
        @click="handleLogout"
      >
        <LogOut class="w-5 h-5" />
        <span>Logout</span>
      </button>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { Building2, LayoutDashboard, Users, FileText, List, LogOut, User, X } from 'lucide-vue-next'

const props = defineProps<{ mobile?: boolean }>()
defineEmits<{ close: [] }>()

const { user, logout } = useAuth()
const route = useRoute()

const hrdNavItems = [
  { label: 'Dashboard',        href: '/hrd-dashboard',        icon: LayoutDashboard },
  { label: 'Data Karyawan',    href: '/data-karyawan',        icon: Users },
  { label: 'Hasil Probation',  href: '/hasil-probation-list', icon: FileText },
  { label: 'Total Probation',  href: '/total-probation',      icon: List },
]

const teamLeaderNavItems = [
  { label: 'Dashboard',  href: '/team-leader-dashboard', icon: LayoutDashboard },
]

const navItems = computed(() => {
  if (user.value?.role === 'hrd')          return hrdNavItems
  if (user.value?.role === 'team-leader')  return teamLeaderNavItems
  return []
})

function isActive(href: string) {
  return route.path === href || route.path.startsWith(href + '/')
}

async function handleLogout() {
  await logout()
}
</script>
