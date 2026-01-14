// composables/course/useCourseDetails.ts
import type { ApiResponse } from '~~/types/ApiResponse'
import type { Course } from '~~/types/course'

export const useCourseDetails = (courseId: Ref<number> | number) => {
  const config = useRuntimeConfig()
  const apiBaseUrl = config.public.apiBaseUrl
  const accessToken = useCookie('access-token')

  // Convert courseId to ref if it's not already
  const id = isRef(courseId) ? courseId : ref(courseId)

  const getCourseDetails = () => {
    return useFetch<ApiResponse<Course>>(
      () => `${apiBaseUrl}/courses/${id.value}`,
      {
        method: 'GET',
        headers: {
          Accept: 'application/json',
          ...(accessToken.value && { Authorization: `Bearer ${accessToken.value}` })
        },
        key: `course-details-${id.value}`,
        watch: [id],
        // Handle errors gracefully
        onResponseError({ response }) {
          console.error('Course fetch error:', response._data)
        }
      }
    )
  }

  return {
    getCourseDetails
  }
}
