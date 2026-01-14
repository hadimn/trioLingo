// middleware/auth.global.ts
export default defineNuxtRouteMiddleware(async (to) => {
  const accessToken = useCookie('access-token')
  const { user, fetchUser } = useAuthUser()
  const isAuthenticated = !!accessToken.value

  // Routes that should NOT be accessible when logged in
  const guestOnlyRoutes = [
    '/auth/login',
    '/auth/signup',
    '/auth/verify',
    '/auth/forgot-password'
  ]

  // Routes that DO NOT require authentication
  const publicRoutes = [
    '/',
    '/auth/login',
    '/auth/signup',
    '/auth/verify',
    '/auth/forgot-password'
  ]

  // If authenticated but no user data, fetch it
  if (isAuthenticated && !user.value) {
    try {
      await fetchUser()
    } catch (error) {
      // Token is invalid
      accessToken.value = null
      if (!publicRoutes.includes(to.path)) {
        return navigateTo('/auth/login')
      }
    }
  }

  // 1️⃣ Logged-in user trying to access guest-only pages
  if (isAuthenticated && guestOnlyRoutes.includes(to.path)) {
    return navigateTo('/')
  }

  // 2️⃣ Guest trying to access protected pages
  if (!isAuthenticated && !publicRoutes.includes(to.path)) {
    return navigateTo('/auth/login')
  }
})
