// middleware/auth.global.ts
import { isPublicPath, isGuestOnlyPath } from '../utils/route'

export default defineNuxtRouteMiddleware(async (to) => {
  const accessToken = useCookie('access-token', {
    sameSite: 'none',
    secure: true,
  })
  const { user, fetchUser } = useAuthUser()
  let isAuthenticated = !!accessToken.value

  const isPublic = isPublicPath(to.path)
  const isGuestOnly = isGuestOnlyPath(to.path)

  // If authenticated but no user data, fetch it
  if (isAuthenticated && !user.value) {
    try {
      await fetchUser()
    } catch (error) {
      accessToken.value = null
      isAuthenticated = false
      
      if (!isPublic) {
        return navigateTo(`/auth/login?redirect=${to.fullPath}`)
      }
    }
  }

  // 1️⃣ Logged-in user trying to access guest-only pages
  if (isAuthenticated && isGuestOnly) {
    return navigateTo('/')
  }

  // 2️⃣ Guest trying to access protected pages
  if (!isAuthenticated && !isPublic) {
    return navigateTo(`/auth/login?redirect=${to.fullPath}`)
  }
})
