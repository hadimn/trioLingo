export interface User {
  id: number;
  name: string;
  email: string;
  email_verified_at: string | null;
  profile_image: string | null;
  current_streak: number;
  longest_streak: number;
  created_at: string;
  updated_at: string;
  last_activity_date: string | null;
}

export interface UserAuth<T> {
  user: T;
  token: string;
  user_id: number;
  type: string;
}
