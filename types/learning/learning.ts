// types/learning/learning.ts

export interface EnrolledCourse {
  enrollment_id: number
  course_id: number
  title: string
  description: string
  image_url: string | null
  video_url: string | null
  level: string
  language: string
  total_lessons: number
  completed_lessons: number
  progress_percentage: number
  enrolled_at: string
  is_completed: boolean
  completed_at: string | null
}

export interface CourseStructure {
  course_id: number
  title: string
  description: string
  image_url:string | null
  video_url:string | null
  level: string
  sections: Section[]
}

export interface Section {
  section_id: number
  title: string
  description: string
  order: number
  units: Unit[]
}

export interface Unit {
  unit_id: number
  title: string
  color: string
  order: number
  lessons: LessonItem[]
}

export interface LessonItem {
  lesson_id: number
  title: string
  description: string
  order: number
  is_completed: boolean
  is_last: boolean
  chest_after: boolean
}

export interface Lesson {
  lesson_id: number
  title: string
  description: string
  content: string
  video_url: string | null
  image_url: string | null
  duration: number
  lesson_type: string
  is_last: boolean
  chest_after: boolean
  course_id: number
  unit_id: number
  section_id: number
  is_completed: boolean
  questions: Question[]
  navigation: Navigation
}

export interface Navigation {
  previous_lesson_id: number | null
  next_lesson: number | null
  current_position:CurrentPosition
  hierarchy_info: HierarchyInfo
}

export interface CurrentPosition {
  section_title: string
  unit_title: string
  lesson_title: string
  order: number
}

export interface HierarchyInfo {
  is_last_lesson_in_unit: boolean
  is_last_unit_in_section: boolean
  is_last_section_in_course: boolean
}


export interface Question {
  questions_id: number // Keep as questions_id based on your API
  lesson_id: number
  title: string
  description: string | null
  video_url: string | null
  image_url: string | null
  points: number
  is_last: boolean
  question_type: 'mcq' | 'torf' | 'fill' | string
  options: string // JSON string
  correct_answer: string[] // This is a JSON array
  order: number
  explanation: string | null
}

export interface QuestionOption {
  text: string
  value?: string
}

export interface LessonResult {
  is_passed: boolean
  score: number
  correct_answers: number
  total_questions: number
  points_earned: number
  message: string
  newly_awarded_badges: Badge[]
}

export interface Badge {
    /* 
    "badge_id"
            "name",
        "description",
        "icon",
        "type",
        "criteria",
        "points",
    */
    badge_id: number
    name: string
    description: string
    icon: string
    type: string
    criteria: string
    points: number
}

export interface CourseProgress {
  course_id: number
  total_lessons: number
  completed_lessons: number
  progress_percentage: number
  total_points: number
  is_completed: boolean
}

export interface NextLesson {
  lesson_id: number
  title: string
  order: number
  type: string
  message:string
  unit_title:string
  section_title:string
  course_title:string
  is_course_completed:boolean
}
