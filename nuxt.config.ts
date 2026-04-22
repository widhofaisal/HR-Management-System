// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  devtools: { enabled: true },

  modules: ['@nuxtjs/tailwindcss', 'nuxt-auth-utils'],

  runtimeConfig: {
    // Server-only secrets
    databaseUrl: process.env.DATABASE_URL || 'postgres://hrd_user:hrd_password@localhost:5434/hrd_system',
    // nuxt-auth-utils reads NUXT_SESSION_PASSWORD automatically
    session: {
      maxAge: 60 * 60 * 8, // 8 hours
      cookie: {
        secure: false,
        sameSite: 'lax',
      },
    },
    // Public config
    public: {
      appName: 'HRD System',
      companyName: 'PT Sumber Masanda Jaya',
    },
  },

  typescript: {
    strict: true,
  },

  // Mark postgres as external for Nitro
  nitro: {
    experimental: {
      wasm: true,
    },
    externals: {
      external: ['postgres'],
    },
  },

  compatibilityDate: '2025-01-01',
})
