import type {ShopCourse} from "~~/types/shop/ShopCourse";
import type {ApiResponse} from "~~/types/ApiResponse";

export const UseGetShopCourse = () => {
  const config = useRuntimeConfig();
  const apiUrl = config.public.apiBaseUrl;
  // token
  const token = useCookie("access-token");
  const {
    data: courses,
    pending,
    error,
    refresh,
  } = useFetch<ApiResponse<ShopCourse[]>>(`${apiUrl}/shop/courses`, {
    method: "GET",
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${token.value}`,
    },
  });

  return {
    courses,
    pending,
    error,
    refresh,
  };

}
