import type { ApiResponse } from "~~/types/ApiResponse";
import type { User } from "~~/types/User";

export const UseDetails = () => {
  const config = useRuntimeConfig();
  const apiBaseUrl = config.public.apiBaseUrl;
  const accessToken = useCookie("access-token");

  const getUserDetails = () => {
    return useFetch<ApiResponse<User>>(
      `${apiBaseUrl}/profile/details`,
      {
        method: "GET",
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${accessToken.value}`,
        },
        key: 'user-details', // Cache key
      }
    );
  };

  return { getUserDetails };
}
