// composables/global/useAuthUser.ts

// write a description comment for what this file is?
// composables/global/useAuthUser.ts
// This composable manages the authenticated user's data globally.
// It provides functions to fetch, store, and clear user information.


import type { User } from '~~/types/User'
import type { ApiResponse } from '~~/types/ApiResponse'

export const useAuthUser = () => {
  const user = useState<User | null>('auth-user', () => null)

  const config = useRuntimeConfig()
  const accessToken = useCookie('access-token', {
    sameSite: 'none',
    secure: true,
  })

  const fetchUser = async () => {
    if (!accessToken.value) return

    const response = await $fetch<ApiResponse<User>>(
      `${config.public.apiBaseUrl}/profile/details`,
      {
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${accessToken.value}`,
        },
      }
    )

    if (response.status) {
      user.value = response.data
    }
  }

  const clearUser = () => {
    user.value = null
  }

  return { user, fetchUser, clearUser }
}
