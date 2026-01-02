// composables/Home/usePopularPaths.ts
import type { ApiResponse } from "~~/types/ApiResponse";
import type { HomePopularPath } from "~~/types/Home/popularPaths";

export const usePopularPaths = () => {
  const config = useRuntimeConfig();
  const apiBaseUrl = config.public.apiBaseUrl;
  const accessToken = useCookie("access-token");

  const getPopularPaths = () => {
    return useFetch<ApiResponse<HomePopularPath[]>>(
      `${apiBaseUrl}/home/popular-paths`,
      {
        method: "GET",
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${accessToken.value}`,
        },
        key: 'popular-paths', // Cache key
      }
    );
  };

  return { getPopularPaths };
};
