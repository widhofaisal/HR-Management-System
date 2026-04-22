export function useAuth() {
  const { user, loggedIn, clear } = useUserSession()

  async function logout() {
    await $fetch('/api/auth/logout', { method: 'POST' })
    await clear()
    await navigateTo('/login')
  }

  return { user, loggedIn, logout }
}
