// composables/leaderboard/useLeaderboard.ts
import type { ApiResponse } from '~~/types/ApiResponse'
import type { LeaderboardUser, UserRank, LeaderboardStats } from '~~/types/Leaderboard/leaderboard'

export const useLeaderboard = () => {
  const config = useRuntimeConfig()
  const apiBaseUrl = config.public.apiBaseUrl as string
  const accessToken = useCookie('access-token')

  const topUsers = ref<LeaderboardUser[]>([])
  const allUsers = ref<LeaderboardUser[]>([])
  const myRank = ref<UserRank | null>(null)
  const stats = ref<LeaderboardStats | null>(null)
  const isLoading = ref(true)
  const error = ref<string | null>(null)

  const getTopUsers = async () => {
    try {
      const response = await $fetch<ApiResponse<LeaderboardUser[], null>>(
        `${apiBaseUrl}/leaderboard/topusers`,
        {
          method: 'GET',
          headers: {
            Accept: 'application/json',
            Authorization: `Bearer ${accessToken.value}`,
          },
        }
      )

      if (response.status) {
        topUsers.value = response.data
      } else {
        error.value = response.message
      }
      return response
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Failed to fetch top users'
      console.error('Error fetching top users:', err)
    }
  }

  const getAllUsers = async () => {
    try {
      const response = await $fetch<ApiResponse<LeaderboardUser[], null>>(
        `${apiBaseUrl}/leaderboard/all`,
        {
          method: 'GET',
          headers: {
            Accept: 'application/json',
            Authorization: `Bearer ${accessToken.value}`,
          },
        }
      )

      if (response.status) {
        allUsers.value = response.data
      } else {
        error.value = response.message
      }
      return response
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Failed to fetch all users'
      console.error('Error fetching all users:', err)
    }
  }

  const getMyRank = async (): Promise<UserRank | null> => {
    try {
      const response = await $fetch<ApiResponse<UserRank, null>>(
        `${apiBaseUrl}/leaderboard/rank`,
        {
          method: 'GET',
          headers: {
            Accept: 'application/json',
            Authorization: `Bearer ${accessToken.value}`,
          },
        }
      )

      if (response.status && response.data) {
        myRank.value = response.data
        return response.data
      } else {
        error.value = response.message
        return null
      }
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Failed to fetch user rank'
      console.error('Error fetching user rank:', err)
      return null
    }
  }

  const getStats = async () => {
    try {
      const response = await $fetch<ApiResponse<LeaderboardStats, null>>(
        `${apiBaseUrl}/leaderboard/stats`,
        {
          method: 'GET',
          headers: {
            Accept: 'application/json',
            Authorization: `Bearer ${accessToken.value}`,
          },
        }
      )

      if (response.status) {
        stats.value = response.data
      } else {
        error.value = response.message
      }
      return response
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Failed to fetch stats'
      console.error('Error fetching stats:', err)
    }
  }

  const initializeLeaderboard = async () => {
    isLoading.value = true
    error.value = null

    try {
      await Promise.all([
        getAllUsers(),
        getMyRank(),
        getStats()
      ])
    } catch (err) {
      console.error('Error initializing leaderboard:', err)
      error.value = 'Failed to load leaderboard data'
    } finally {
      isLoading.value = false
    }
  }

  return {
    topUsers,
    allUsers,
    myRank,
    stats,
    isLoading,
    error,
    getTopUsers,
    getAllUsers,
    getMyRank,
    getStats,
    initializeLeaderboard,
  }
}
