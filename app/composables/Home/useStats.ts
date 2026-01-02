import type { ApiResponse } from "~~/types/ApiResponse";

export const UseStats = () => {
  const config = useRuntimeConfig();
  const apiBaseUrl = config.public.apiBaseUrl;
  const accessToken = useCookie("access-token");

  const getStats = () => {
    return useFetch<ApiResponse<any>>(
      `${apiBaseUrl}/home/stats`,
      {
        method: "GET",
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${accessToken.value}`,
        },
        key: 'home-stats', // Cache key
      }
    );
  };

  return { getStats };
}
