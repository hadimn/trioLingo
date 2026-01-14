export interface EnrolledCourseResponse {
  enrollment_id: number;
  course_id: number;
  user_id: number;
  amount_paid: number;
  payment_status: string;
  payment_method: string;
  enrolled_at: string;
  completed_at: string | null;
  is_completed: boolean;
  created_at: string;
  updated_at: string;
}