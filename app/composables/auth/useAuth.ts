// composables/useAuth.ts
import type { ApiResponse } from "~~/types/ApiResponse";
import type { UserAuth, User } from "~~/types/User";
import { useAuthUser } from "../global/useAuthUser";

export const useAuth = () => {
  const accessToken = useCookie("access-token", {
    sameSite: 'none',
    secure: true,
    maxAge: 60 * 60 * 24 * 7, // 7 days
  });
  const isAuthenticated = computed(() => !!accessToken.value);

  const config = useRuntimeConfig();
  const apiBaseUrl = config.public.apiBaseUrl;

  const login = async (email: string, password: string) => {
    const response = await $fetch<ApiResponse<UserAuth<User>>>(`${apiBaseUrl}/login`, {
      method: "POST",
      body: { email, password },
    });

    if (response.status && response.data?.token) {
      accessToken.value = response.data.token;
    }

    return response;
  };

  // register method
  const register = async (
    name: string,
    email: string,
    username: string,
    password: string,
    password_confirmation: string
  ): Promise<ApiResponse<UserAuth<User>>> => {
    const response = await $fetch<ApiResponse<UserAuth<User>>>(
      `${apiBaseUrl}/register`,
      {
        method: "POST",
        body: {
          name,
          email,
          password,
          username,
          password_confirmation,
        },
      }
    );

    if (response.status) {
      accessToken.value = response.data.token;
    }
    return response;
  };

  // Updated logout method with optional parameter
  const logout = async (skipApiCall = false) => {
    // If token is already invalid, skip the API call
    if (skipApiCall || !accessToken.value) {
      accessToken.value = null;
      return { status: true, message: "Logged out", data: null };
    }

    try {
      const response = await $fetch<ApiResponse<UserAuth<User>>>(
        `${apiBaseUrl}/logout`,
        {
          method: "POST",
          headers: {
            Accept: "application/json",
            Authorization: `Bearer ${accessToken.value}`,
          },
        }
      );
      accessToken.value = null;
      return response;
    } catch (error) {
      // Even if logout API fails, clear the token
      accessToken.value = null;
      throw error;
    }
  };

  // Verify token validity
  const verifyToken = async (): Promise<boolean> => {
    if (!accessToken.value) {
      return false;
    }

    try {
      const response = await $fetch<ApiResponse<User>>(
        `${apiBaseUrl}/is-authenticated`,
        {
          headers: {
            Accept: "application/json",
            Authorization: `Bearer ${accessToken.value}`,
          },
        }
      );

      return response.status;
    } catch (error) {
      return false;
    }
  };

  const resendVerificationOtp = async (
    userId: string
  ): Promise<ApiResponse<any>> => {
    const response = await $fetch<ApiResponse<any>>(
      `${apiBaseUrl}/resend-otp`,
      {
        method: "POST",
        body: { user_id: userId },
      }
    );
    return response;
  };

  const isCurrentUser = (username: string): boolean => {
    const { user } = useAuthUser();
    return user.value?.username === username;
  };


  return {
    accessToken,
    isAuthenticated,
    login,
    logout,
    verifyToken,
    register,
    resendVerificationOtp,
    isCurrentUser,
  };
};
