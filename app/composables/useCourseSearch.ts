import type { ApiResponse } from "~~/types/ApiResponse";
import type { Course } from "~~/types/course";

export const useCourseSearch = () => {
  const config = useRuntimeConfig();
  const apiBaseUrl = config.public.apiBaseUrl;
  const accessToken = useCookie("access-token");

  // use $fetch instead of usefetch
  const searchCourses = async (searchTerm: string) => {
    if (!searchTerm) {
      return { data: null, error: "Please provide a search term.", status: false };
    }

    try {
      const response = await $fetch<ApiResponse<Course[]>>(
        `${apiBaseUrl}/search?search=${searchTerm}`,
        {
          method: 'GET',
          headers: {
            Accept: "application/json",
            Authorization: `Bearer ${accessToken.value}`,
          },
        }
      );
      return response;
    } catch (error: any) {
      return { data: null, error: error.message || "An unknown error occurred.", status: false };
    }
  };

  return { searchCourses };
  
};
