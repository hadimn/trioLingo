import type { ApiResponse } from '~~/types/ApiResponse'
import type { EnrolledCourse, Lesson, LessonResult , CourseProgress, NextLesson, CourseStructure} from '~~/types/learning/learning'

export const useLearning = () => {
  const config = useRuntimeConfig()
  const apiBaseUrl = config.public.apiBaseUrl
  const accessToken = useCookie('access-token')

  // State
  const enrolledCourses = ref<EnrolledCourse[]>([])
  const currentCourse = ref<CourseStructure | null>(null)
  const currentLesson = ref<Lesson | null>(null)
  const courseProgress = ref<CourseProgress | null>(null)
  const isLoading = ref(false)
  const isSubmitting = ref(false)
  const error = ref<string | null>(null)

  /**
   * Fetch all enrolled courses
   */
  const getEnrolledCourses = async (): Promise<EnrolledCourse[]> => {
    isLoading.value = true
    error.value = null

    try {
      const response = await $fetch<ApiResponse<EnrolledCourse[]>>(
        `${apiBaseUrl}/learning/courses`,
        {
          method: 'GET',
          headers: {
            Accept: 'application/json',
            Authorization: `Bearer ${accessToken.value}`,
          },
        }
      )

      if (response.status && response.data) {
        enrolledCourses.value = response.data
        return response.data
      } else {
        error.value = response.message || 'Failed to fetch enrolled courses'
        return []
      }
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Failed to fetch enrolled courses'
      console.error('Error fetching enrolled courses:', err)
      return []
    } finally {
      isLoading.value = false
    }
  }

  /**
   * Fetch course structure (sections, units, lessons)
   */
  const getCourseStructure = async (courseId: number): Promise<CourseStructure | null> => {
    isLoading.value = true
    error.value = null

    try {
      const response = await $fetch<ApiResponse<CourseStructure>>(
        `${apiBaseUrl}/learning/courses/${courseId}/structure`,
        {
          method: 'GET',
          headers: {
            Accept: 'application/json',
            Authorization: `Bearer ${accessToken.value}`,
          },
        }
      )

      if (response.status && response.data) {
        currentCourse.value = response.data
        return response.data
      } else {
        error.value = response.message || 'Failed to fetch course structure'
        return null
      }
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Failed to fetch course structure'
      console.error('Error fetching course structure:', err)
      return null
    } finally {
      isLoading.value = false
    }
  }

  /**
   * Fetch lesson details with questions
   */
  const getLesson = async (lessonId: number): Promise<Lesson | null> => {
    // CRITICAL FIX: Reset current lesson first to avoid showing stale data
    currentLesson.value = null
    isLoading.value = true
    error.value = null

    console.log('🔄 [Composable] Fetching lesson:', lessonId)
    console.log('📍 [Composable] API URL:', `${apiBaseUrl}/learning/lessons/${lessonId}`)
    console.log('🔑 [Composable] Has token:', !!accessToken.value)

    try {
      const response = await $fetch<ApiResponse<Lesson>>(
        `${apiBaseUrl}/learning/lessons/${lessonId}`,
        {
          method: 'GET',
          headers: {
            Accept: 'application/json',
            Authorization: `Bearer ${accessToken.value}`,
          },
        }
      )

      console.log('📦 [Composable] Response:', response)

      if (response.status && response.data) {
        currentLesson.value = response.data
        console.log('✅ [Composable] Lesson set:', response.data)
        return response.data
      } else {
        error.value = response.message || 'Failed to fetch lesson'
        console.error('❌ [Composable] Response error:', response.message)
        return null
      }
    } catch (err: any) {
      error.value = err instanceof Error ? err.message : 'Failed to fetch lesson'
      console.error('❌ [Composable] Fetch error:', err)
      console.error('❌ [Composable] Error details:', {
        message: err.message,
        statusCode: err.statusCode,
        data: err.data,
      })
      return null
    } finally {
      isLoading.value = false
      console.log('🏁 [Composable] Loading complete. isLoading:', isLoading.value)
    }
  }

  /**
   * Submit lesson answers
   */
  const submitLessonAnswers = async (
    lessonId: number,
    answers: Record<number, string>,
    timeSpent?: number
  ): Promise<LessonResult | null> => {
    isSubmitting.value = true
    error.value = null

    try {
      const response = await $fetch<ApiResponse<LessonResult>>(
        `${apiBaseUrl}/learning/lessons/${lessonId}/submit`,
        {
          method: 'POST',
          headers: {
            Accept: 'application/json',
            Authorization: `Bearer ${accessToken.value}`,
          },
          body: {
            answers,
            time_spent: timeSpent,
          },
        }
      )

      if (response.status && response.data) {
        return response.data
      } else {
        error.value = response.message || 'Failed to submit answers'
        return null
      }
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Failed to submit answers'
      console.error('Error submitting answers:', err)
      return null
    } finally {
      isSubmitting.value = false
    }
  }

  /**
   * Fetch course progress
   */
  const getCourseProgress = async (courseId: number): Promise<CourseProgress | null> => {
    try {
      const response = await $fetch<ApiResponse<CourseProgress>>(
        `${apiBaseUrl}/learning/courses/${courseId}/progress`,
        {
          method: 'GET',
          headers: {
            Accept: 'application/json',
            Authorization: `Bearer ${accessToken.value}`,
          },
        }
      )

      if (response.status && response.data) {
        courseProgress.value = response.data
        return response.data
      } else {
        error.value = response.message || 'Failed to fetch progress'
        return null
      }
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Failed to fetch progress'
      console.error('Error fetching progress:', err)
      return null
    }
  }

  /**
   * Fetch next lesson
   */
  const getNextLesson = async (currentLessonId: number): Promise<NextLesson | null> => {
    try {
      const response = await $fetch<ApiResponse<NextLesson | null>>(
        `${apiBaseUrl}/learning/lessons/${currentLessonId}/next`,
        {
          method: 'GET',
          headers: {
            Accept: 'application/json',
            Authorization: `Bearer ${accessToken.value}`,
          },
        }
      )

      if (response.status) {
        return response.data
      } else {
        return null
      }
    } catch (err) {
      console.error('Error fetching next lesson:', err)
      return null
    }
  }

  /**
   * Clear errors
   */
  const clearError = () => {
    error.value = null
  }

  /**
   * Reset learning state
   */
  const reset = () => {
    currentLesson.value = null
    currentCourse.value = null
    courseProgress.value = null
    error.value = null
    isLoading.value = false
    isSubmitting.value = false
  }

  return {
    // State
    enrolledCourses,
    currentCourse,
    currentLesson,
    courseProgress,
    isLoading,
    isSubmitting,
    error,
    // Methods
    getEnrolledCourses,
    getCourseStructure,
    getLesson,
    submitLessonAnswers,
    getCourseProgress,
    getNextLesson,
    clearError,
    reset,
  }
}