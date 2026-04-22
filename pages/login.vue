<template>
  <div class="min-h-screen flex items-center justify-center p-4">
    <div class="w-full max-w-md">
      <div class="bg-white rounded-2xl shadow-lg p-8 md:p-10">
        <!-- Logo -->
        <div class="flex justify-center mb-6">
          <div class="w-16 h-16 bg-gradient-to-br from-blue-600 to-green-600 rounded-xl flex items-center justify-center">
            <Building2 class="w-10 h-10 text-white" />
          </div>
        </div>

        <!-- Title -->
        <div class="text-center mb-8">
          <h1 class="text-2xl font-bold text-gray-900 mb-2">Sistem Penilaian Probation</h1>
          <p class="text-gray-600">PT Sumber Masanda Jaya</p>
        </div>

        <!-- Form -->
        <form class="space-y-5" @submit.prevent="handleLogin">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">NIK / Email</label>
            <input
              v-model="form.nik"
              type="text"
              placeholder="Masukkan NIK atau Email"
              required
              class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
            />
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Password</label>
            <input
              v-model="form.password"
              type="password"
              placeholder="Masukkan Password"
              required
              class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
            />
          </div>

          <p v-if="errorMsg" class="text-sm text-red-600 text-center">{{ errorMsg }}</p>

          <UiButton type="submit" variant="primary" size="lg" class="w-full" :loading="loading">
            Login
          </UiButton>
        </form>

        <!-- Demo hint -->
        <div class="mt-6 p-4 bg-blue-50 rounded-lg">
          <p class="text-xs text-gray-600 text-center font-medium mb-2">Akun Demo (password: <code>password123</code>)</p>
          <div class="grid grid-cols-3 gap-2 text-xs text-gray-500">
            <div class="text-center"><strong class="text-blue-700">HRD001</strong><br/>HR Manager</div>
            <div class="text-center"><strong class="text-indigo-700">TL001</strong><br/>Team Leader</div>
            <div class="text-center"><strong class="text-teal-700">EMP001</strong><br/>Karyawan</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Building2 } from 'lucide-vue-next'

definePageMeta({ layout: 'auth' })

const form    = reactive({ nik: '', password: '' })
const loading = ref(false)
const errorMsg = ref('')

const { fetch: refreshSession } = useUserSession()

async function handleLogin() {
  loading.value  = true
  errorMsg.value = ''
  try {
    const res = await $fetch<{ ok: boolean; role: string }>('/api/auth/login', {
      method: 'POST',
      body: { nik: form.nik, password: form.password },
    })
    await refreshSession()
    if (res.role === 'hrd')               await navigateTo('/hrd-dashboard')
    else if (res.role === 'team-leader')  await navigateTo('/team-leader-dashboard')
    else                                  await navigateTo('/team-member-dashboard')
  } catch (e: any) {
    errorMsg.value = e?.data?.message ?? 'Login gagal. Periksa NIK dan password Anda.'
  } finally {
    loading.value = false
  }
}
</script>
