// composables/shop/useEnrollCourse.ts
import type { ApiResponse } from "~~/types/ApiResponse";
import type { EnrolledCourseResponse } from "~~/types/shop/EnrollCourseResponse";

export const UseEnrollCourse = () => {
  const config = useRuntimeConfig();
  const apiUrl = config.public.apiBaseUrl;
  const token = useCookie("access-token");
  const loading = ref(false);
  const error = ref<string | null>(null);

  const enrollCourse = async (
    courseId: number,
    paymentDetails?: {
      paymentId?: string;
      amount?: number;
      paymentMethod?: string;
      paymentStatus?: string;
    }
  ): Promise<ApiResponse<EnrolledCourseResponse>> => {
    loading.value = true;
    error.value = null;
    
    try {
      const response = await $fetch<ApiResponse<EnrolledCourseResponse>>(
        `${apiUrl}/shop/courses/${courseId}/enroll`,
        {
          method: "POST",
          headers: {
            Accept: "application/json",
            Authorization: `Bearer ${token.value}`,
          },
          body: paymentDetails ? {
            payment_id: paymentDetails.paymentId,
            amount_paid: paymentDetails.amount,
            payment_method: paymentDetails.paymentMethod || 'google_pay',
            payment_status: paymentDetails.paymentStatus || 'paid',
          } : undefined,
        }
      );

      if (!response.status) {
        error.value = response.message;
      }

      return response;
    } catch (e: any) {
      // Handle different HTTP error codes
      let errorMessage = "An unexpected error occurred.";
      
      if (e.response) {
        const statusCode = e.response.status;
        
        switch (statusCode) {
          case 401:
            errorMessage = "Please login to enroll in this course.";
            break;
          case 404:
            errorMessage = "Course not found.";
            break;
          case 409:
            errorMessage = "You are already enrolled in this course.";
            break;
          case 403:
            errorMessage = "You don't have permission to enroll in this course.";
            break;
          case 422:
            errorMessage = e.response._data?.message || "Invalid enrollment request.";
            break;
          case 500:
            errorMessage = "Server error. Please try again later.";
            break;
          default:
            errorMessage = e.response._data?.message || e.message || errorMessage;
        }
      } else if (e.message) {
        errorMessage = e.message;
      }

      error.value = errorMessage;
      
      return { 
        status: false, 
        message: errorMessage, 
        data: null 
      };
    } finally {
      loading.value = false;
    }
  };

  return {
    enrollCourse,
    loading,
    error,
  };
};

