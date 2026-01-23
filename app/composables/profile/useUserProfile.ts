// composables/profile/useUserProfile.ts
// This composable manages user profile data fetching and state management
// It provides methods to fetch user details and achievements

import type { ApiResponse } from '~~/types/ApiResponse'
import type { User, Stats } from '~~/types/User'
 
export interface UserProfile extends User<Stats> {
  stats?: Stats
}

export interface Achievement {
  badge_id: number
  name: string
  description: string
  icon: string
  type:string
  earned_at: string
  color: 'primary' | 'warning' | 'success' | 'error' | 'info'
}

export const useUserProfile = (username: string) => {
  const config = useRuntimeConfig()
  const apiBaseUrl = config.public.apiBaseUrl
  const accessToken = useCookie('access-token')

  const user = ref<UserProfile | null>(null)
  const achievements = ref<Achievement[]>([])
  const isLoading = ref(false)
  const error = ref<string | null>(null)

  /**
   * Fetch user profile by username
   */
  const getUserProfile = async (): Promise<UserProfile | null> => {
    isLoading.value = true
    error.value = null

    try {
      const response = await $fetch<ApiResponse<UserProfile>>(
        `${apiBaseUrl}/users/${username}`,
        {
          method: 'GET',
          headers: {
            Accept: 'application/json',
            Authorization: `Bearer ${accessToken.value}`,
          },
        }
      )

      if (response.status && response.data) {
        user.value = response.data
        return response.data
      } else {
        error.value = response.message || 'Failed to fetch user profile'
        return null
      }
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Failed to fetch user profile'
      console.error('Error fetching user profile:', err)
      return null
    } finally {
      isLoading.value = false
    }
  }

  /**
   * Fetch user achievements/badges
   */
  const getUserAchievements = async (): Promise<Achievement[]> => {
    try {
      const response = await $fetch<ApiResponse<Achievement[]>>(
        `${apiBaseUrl}/users/${username}/badges`,
        {
          method: 'GET',
          headers: {
            Accept: 'application/json',
            Authorization: `Bearer ${accessToken.value}`,
          },
        }
      )

      if (response.status && response.data) {
        achievements.value = response.data
        return response.data
      } else {
        error.value = response.message || 'Failed to fetch achievements'
        return []
      }
    } catch (err) {
      // If endpoint doesn't exist, return empty array (not critical)
      console.warn('Achievements endpoint not available:', err)
      return []
    }
  }

  /**
   * Initialize profile data
   */
  const initializeProfile = async (): Promise<void> => {
    isLoading.value = true
    error.value = null

    try {
      const [profileData, achievementsData] = await Promise.all([
        getUserProfile(),
        getUserAchievements(),
      ])

      if (!profileData) {
        error.value = 'User not found'
      }
    } catch (err) {
      console.error('Error initializing profile:', err)
      error.value = 'Failed to load profile data'
    } finally {
      isLoading.value = false
    }
  }

  return {
    user,
    achievements,
    isLoading,
    error,
    getUserProfile,
    getUserAchievements,
    initializeProfile,
  }
}