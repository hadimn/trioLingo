// types/Leaderboard/leaderboard.ts
export interface LeaderboardUser {
  rank: number
  user_id: number
  username: string
  profile_image: string | null
  current_streak: number
  total_points: number
  is_me: boolean
}

export interface UserRank {
  user_id: number
  username: string
  total_points: number
  rank: number
  current_streak: number
  longest_streak: number
}

export interface LeaderboardStats {
  total_learners: number
  top_current_streak_days: number
  top_total_points_earned: number
}

export interface LeaderboardPeriod {
  label: string
  value: 'all-time' | 'monthly' | 'weekly'
  icon: string
}
