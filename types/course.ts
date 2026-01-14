// types/course.ts

export interface Course {
  course_id: number
  title: string
  description: string
  level: 'beginner' | 'intermediate' | 'advanced'
  topics: string
  video_url?: string | null
  image_url?: string | null
  language: string
  order: number
  created_at: string
  total_duration:number
  enrollment_count:number
  average_rating:number
  is_enrolled?: boolean
  pricing?: CoursePricing
  sections?: CourseSection[]
}

export interface CoursePricing {
  pricing_id: number
  course_id: number
  price: number
  is_free: boolean
  discount_price: number | null
  discount_expires_at: string | null
  created_at: string
  updated_at: string
}

export interface CourseSection {
  section_id: number
  title: string
  description: string
  order: number
  units: CourseUnit[]
}

export interface CourseUnit {
  unit_id: number
  title: string
  order: number
  lessons: CourseLesson[]
}

export interface CourseLesson {
  lesson_id: number
  title: string
  description: string
  order: number
}