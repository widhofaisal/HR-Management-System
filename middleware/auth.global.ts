const PUBLIC_PATHS = ['/login']

// Map path prefixes to allowed roles
const ROLE_MAP: Record<string, string[]> = {
  '/hrd-dashboard':           ['hrd'],
  '/data-karyawan':           ['hrd'],
  '/hasil-probation-list':    ['hrd'],
  '/total-probation':         ['hrd'],
  '/employees':               ['hrd'],
  '/team-leader-dashboard':   ['team-leader'],
  '/team-leader-employees':   ['team-leader'],
  '/team-member-dashboard':   ['team-member'],
  '/form-penilaian':          ['hrd', 'team-leader'],
  '/hasil-probation':         ['hrd', 'team-leader', 'team-member'],
  '/pdf-preview':             ['hrd', 'team-leader', 'team-member'],
}

export default defineNuxtRouteMiddleware(async (to) => {
  const { loggedIn, user } = useUserSession()

  // Allow public paths without auth
  if (PUBLIC_PATHS.includes(to.path)) {
    if (loggedIn.value) {
      return navigateTo(getDashboardPath(user.value?.role))
    }
    return
  }

  // Require auth for all other paths
  if (!loggedIn.value) {
    return navigateTo('/login')
  }

  const role = user.value?.role

  // Check role-based access
  for (const [prefix, allowedRoles] of Object.entries(ROLE_MAP)) {
    if (to.path.startsWith(prefix)) {
      if (!role || !allowedRoles.includes(role)) {
        return navigateTo(getDashboardPath(role))
      }
      return
    }
  }

  // Root path: redirect to appropriate dashboard
  if (to.path === '/') {
    return navigateTo(getDashboardPath(role))
  }
})

function getDashboardPath(role: string | undefined): string {
  if (role === 'hrd')           return '/hrd-dashboard'
  if (role === 'team-leader')   return '/team-leader-dashboard'
  if (role === 'team-member')   return '/team-member-dashboard'
  return '/login'
}
