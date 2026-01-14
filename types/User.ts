export interface User<T = undefined> {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  username: string;
  bio: string | null;
  email_verified_at: string | null;
  profile_image: string | null;
  current_streak: number;
  longest_streak: number;
  created_at: string;
  updated_at: string;
  last_activity_date: string | null;
  stats?: T;
}

export interface Stats{
  courses_completed:number;
  courses_enrolled:number;
  badges_count:number;
  courses_in_progress:number;
}

export interface UserAuth<T> {
  user: T;
  token: string;
  user_id: number;
  type: string;
}
