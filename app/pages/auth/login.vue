<!-- pages/auth/login.vue -->
<script setup lang="ts">
import * as z from "zod";
import type { FormSubmitEvent, AuthFormField } from "@nuxt/ui";
import { useAuth } from "~/composables/auth/useAuth";
import type { ApiErrorResponse } from "~~/types/ApiResponse";

const toast = useToast();

// take the url parameter "redirect" and set it to the ref "redirect"
const redirect = ref("");

if (useRoute().query.redirect) {
  redirect.value = String(useRoute().query.redirect);
}

definePageMeta({
  title: "Login - TrioLingo",
  meta: [
    {
      name: "description",
      content: "Log in to your TrioLingo account and start learning courses!",
    },
  ],
  layout: "auth",
});

// Define form fields
const fields: AuthFormField[] = [
  {
    name: "email",
    type: "email",
    label: "Email",
    placeholder: "Enter your email",
    required: true,
  },
  {
    name: "password",
    label: "Password",
    type: "password",
    placeholder: "Enter your password",
    required: true,
  },
];

// Validation schema
const schema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

type Schema = z.output<typeof schema>;

// loading variable localy
const loading = ref(false);

const { login } = useAuth();

// Submit handler
// In your login page
async function onSubmit(payload: FormSubmitEvent<Schema>) {
  try {
    loading.value = true;
    const response = await login(payload.data.email, payload.data.password);

    // User exists but email not verified
    if (
      response.data?.type == "use_old_otp" ||
      response.data?.type == "new_otp"
    ) {
      // use cookie instead of local storage
      useCookie("verification_user_id", {
        maxAge: 60 * 10, // 10 minutes
        sameSite: "none",
        secure: true,
      }).value = String(response.data.user_id);

      toast.add({
        title: "Verification Required",
        description: response.message,
        color: "info",
      });

      // Navigate to OTP verification page
      navigateTo(
        `/auth/verify?userId=${response.data.user_id}&email=${payload.data.email}`,
      );
      return;
    }

    // Handle different response types from backend
    if (!response.status) {
      // Other errors (wrong password, etc.)
      toast.add({
        title: "Error!",
        description: response.message,
        color: "error",
      });
      return;
    }

    // Email is verified, proceed with login
    if (response.status && response.data?.token) {
      toast.add({
        title: "Success!",
        description: response.message,
        color: "success",
      });
      if (redirect.value) {
        // Ensure redirect path is internal and doesn't get double slashes
        const target = redirect.value.startsWith("/")
          ? redirect.value
          : "/" + redirect.value;
        navigateTo(target);
      } else {
        navigateTo("/");
      }
    }
  } catch (error: any) {
    console.error("Login error:", error);

    // Handle different error types
    if (error.data) {
      // API returned an error response
      const errorResponse = error.data as ApiErrorResponse;
      toast.add({
        title: errorResponse.message || "Login Failed",
        description:
          errorResponse.errors?.join(", ") ||
          "Please check your credentials and try again.",
        color: "error",
      });
    } else if (error.message) {
      // Network or other errors
      toast.add({
        title: "Connection Error",
        description:
          error.message ||
          "Unable to connect to the server. Please check your internet connection.",
        color: "error",
      });
    } else {
      // Unknown error
      toast.add({
        title: "Error",
        description: "An unexpected error occurred. Please try again.",
        color: "error",
      });
    }
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <div
    class="min-h-screen bg-linear-to-br from-blue-50 to-green-50 dark:from-gray-900 dark:to-gray-800"
  >
    <!-- Desktop Layout (2 columns) -->
    <div class="hidden lg:grid lg:grid-cols-2 min-h-screen">
      <!-- Left Column - Branding -->
      <div
        class="flex flex-col justify-center items-center p-12 bg-linear-to-br from-blue-600 to-green-500"
      >
        <div class="max-w-lg text-white">
          <NuxtLink to="/" class="inline-flex items-center gap-3 mb-8">
            <UIcon name="i-lucide-languages" class="h-16 w-16" />
            <span class="font-bold text-5xl">TrioLingo</span>
          </NuxtLink>

          <h1 class="text-4xl font-bold mb-6">Welcome back!</h1>

          <p class="text-xl text-blue-50 mb-8">
            Continue your language learning journey. Practice makes perfect!
          </p>

          <div class="space-y-4">
            <div class="flex items-center gap-3">
              <UIcon name="i-lucide-check-circle" class="h-6 w-6" />
              <span class="text-lg">Learn at your own pace</span>
            </div>
            <div class="flex items-center gap-3">
              <UIcon name="i-lucide-check-circle" class="h-6 w-6" />
              <span class="text-lg">Track your progress</span>
            </div>
            <div class="flex items-center gap-3">
              <UIcon name="i-lucide-check-circle" class="h-6 w-6" />
              <span class="text-lg">Join millions of learners</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Right Column - Form -->
      <div class="flex items-center justify-center p-12">
        <div class="w-full max-w-md">
          <UPageCard class="shadow-2xl">
            <UAuthForm
              :schema="schema"
              :fields="fields"
              :submit="{
                label: 'LOG IN',
                color: 'primary',
                block: true,
                size: 'xl',
                loading: loading,
                disabled: loading,
              }"
              @submit="onSubmit"
            >
              <template #description>
                <div class="text-sm text-muted">
                  Don't have an account?
                  <ULink
                    to="/auth/signup"
                    class="text-blue-600 dark:text-blue-400 font-semibold hover:underline"
                  >
                    SIGN UP
                  </ULink>
                </div>
              </template>

              <template #password-hint>
                <ULink
                  to="/forgot-password"
                  class="text-sm text-blue-600 dark:text-blue-400 font-medium hover:underline"
                >
                  Forgot password?
                </ULink>
              </template>

              <template #footer>
                <div class="text-xs text-muted text-center">
                  By signing in, you agree to our
                  <ULink
                    to="/terms"
                    class="text-blue-600 dark:text-blue-400 hover:underline"
                  >
                    Terms
                  </ULink>
                  and
                  <ULink
                    to="/privacy"
                    class="text-blue-600 dark:text-blue-400 hover:underline"
                  >
                    Privacy Policy
                  </ULink>
                </div>
              </template>
            </UAuthForm>
          </UPageCard>
        </div>
      </div>
    </div>

    <!-- Mobile Layout (Single column) -->
    <div class="lg:hidden flex items-center justify-center min-h-screen p-4">
      <div class="w-full max-w-md">
        <!-- Logo -->
        <div class="text-center mb-8">
          <NuxtLink to="/" class="inline-flex items-center gap-2 mb-6">
            <UIcon name="i-lucide-languages" class="h-12 w-12 text-blue-500" />
            <span class="font-bold text-3xl text-blue-600 dark:text-blue-400"
              >TrioLingo</span
            >
          </NuxtLink>
          <h1 class="text-2xl font-bold text-highlighted">Welcome back!</h1>
        </div>

        <!-- Auth Form Card -->
        <UPageCard class="shadow-xl">
          <UAuthForm
            :schema="schema"
            :fields="fields"
            :submit="{
              label: 'LOG IN',
              color: 'primary',
              block: true,
              size: 'lg',
              loading: loading,
              disabled: loading,
            }"
            @submit="onSubmit"
          >
            <template #description>
              <div class="text-sm text-muted">
                Don't have an account?
                <ULink
                  to="/auth/signup"
                  class="text-blue-600 dark:text-blue-400 font-semibold hover:underline"
                >
                  SIGN UP
                </ULink>
              </div>
            </template>

            <template #password-hint>
              <ULink
                to="/forgot-password"
                class="text-sm text-blue-600 dark:text-blue-400 font-medium hover:underline"
              >
                Forgot password?
              </ULink>
            </template>

            <template #footer>
              <div class="text-xs text-muted text-center">
                By signing in, you agree to our
                <ULink
                  to="/terms"
                  class="text-blue-600 dark:text-blue-400 hover:underline"
                >
                  Terms
                </ULink>
                and
                <ULink
                  to="/privacy"
                  class="text-blue-600 dark:text-blue-400 hover:underline"
                >
                  Privacy Policy
                </ULink>
              </div>
            </template>
          </UAuthForm>
        </UPageCard>
      </div>
    </div>
  </div>
</template>
