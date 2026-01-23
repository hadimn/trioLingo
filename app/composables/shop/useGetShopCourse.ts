import type {ShopCourse} from "~~/types/shop/ShopCourse";
import type {ApiResponse} from "~~/types/ApiResponse";

export const UseGetShopCourse = () => {
  const config = useRuntimeConfig();
  const apiUrl = config.public.apiBaseUrl;
  const token = useCookie("access-token");

  // Make headers reactive using computed
  const headers = computed(() => {
    const h: Record<string, string> = {
      Accept: "application/json",
    };
    
    // Only add Authorization header if token exists
    if (token.value) {
      h.Authorization = `Bearer ${token.value}`;
    }
    
    return h;
  });

  const {
    data: courses,
    pending,
    error,
    refresh,
  } = useFetch<ApiResponse<ShopCourse[]>>(`${apiUrl}/shop/courses`, {
    method: "GET",
    headers: headers,
    watch: [token], // Re-fetch when token changes
  });

  return {
    courses,
    pending,
    error,
    refresh,
  };

}
