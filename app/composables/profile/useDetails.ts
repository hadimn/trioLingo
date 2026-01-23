import type { ApiResponse } from "~~/types/ApiResponse";
import type { User, Stats } from "~~/types/User";

export const UseDetails = () => {
  const config = useRuntimeConfig();
  const apiBaseUrl = config.public.apiBaseUrl;
  const accessToken = useCookie("access-token");

  const updateUserDetails = async (
    formData: FormData,
  ): Promise<ApiResponse<User>> => {
    formData.append("_method", "PUT");
    const response = await $fetch<ApiResponse<User>>(
      `${apiBaseUrl}/profile/details/edit`,
      {
        method: "POST",
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${accessToken.value}`,
        },
        body: formData,
      }
    );
    return response;
  };
  

  const getUserDetails = () => {
    return useFetch<ApiResponse<User<Stats>>>(
      `${apiBaseUrl}/profile/details`,
      {
        method: "GET",
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${accessToken.value}`,
        },
        key: 'user-details', // Cache key
        immediate: !!accessToken.value, // Only fetch if token exists
        watch: [accessToken], // Re-fetch when token changes
      }
    );
  };

  return { getUserDetails, updateUserDetails };
}
