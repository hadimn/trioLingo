import type { ApiResponse } from "~~/types/ApiResponse";
import type { HomeLatestCourse } from "~~/types/Home/latestCourses";

export const UseLatestCourses = () => {
  const config = useRuntimeConfig();
  const apiBaseUrl = config.public.apiBaseUrl;
  const accessToken = useCookie("access-token");

  const getLatestCourses = () => {
    return useFetch<ApiResponse<HomeLatestCourse[]>>(
      `${apiBaseUrl}/home/new-courses`,
      {
        method:'GET',
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${accessToken.value}`,
        },
        key: 'latest-courses', // Cache key
      }
    );
  }

  return { getLatestCourses };
}
