import type { ApiResponse } from "~~/types/ApiResponse";
import type { HomeSuggestedPath } from "~~/types/Home/suggestedPath";

export const UseSuggestedPaths = () => {
  const config = useRuntimeConfig();
  const apiBaseUrl = config.public.apiBaseUrl;
  const accessToken = useCookie("access-token");

  const getSuggestedPaths = () => {
    return useFetch<ApiResponse<HomeSuggestedPath[]>>(
      `${apiBaseUrl}/home/recommendations`,
      {
        method: "GET",
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${accessToken.value}`,
        },
        key: 'suggested-paths', // Cache key
      }
    );
  };

  return { getSuggestedPaths };
}
