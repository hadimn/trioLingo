// useUnEnrollCourse
import type { ApiResponse } from "~~/types/ApiResponse";

export const useUnEnrollCourse = () => {
  const config = useRuntimeConfig();
  const apiUrl = config.public.apiBaseUrl;
  const token = useCookie("access-token");
  const loading = ref(false);
  const error = ref<string | null>(null);

  const unenrollCourse = async (courseId: number) => {
    loading.value = true;
    error.value = null;
    try {
      const response = await $fetch<ApiResponse<any>>(`${apiUrl}/shop/courses/${courseId}/unenroll`, {
        method: "POST",
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${token.value}`,
        },
      });
      if (!response.status) {
        error.value = response.message;
      }
      return response;
    } catch (e: any) {
      error.value = e.message || "An unexpected error occurred.";
      return { status: false, message: error.value, data: null };
    } finally {
      loading.value = false;
    }
  };

  return {
    unenrollCourse,
    loading,
    error,
  };
};