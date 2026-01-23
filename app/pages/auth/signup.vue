<script setup lang="ts">
import * as z from "zod";
import type { FormSubmitEvent, AuthFormField } from "@nuxt/ui";
import { useAuth } from "~/composables/auth/useAuth";

definePageMeta({
  title: "Sign Up - TrioLingo",
  meta: [
    {
      name: "description",
      content:
        "Sign up for a new account on TrioLingo and start learning courses!",
    },
  ],
  layout: "auth",
});

const toast = useToast();

const fields: AuthFormField[] = [
  {
    name: "name",
    type: "text",
    label: "Name",
    placeholder: "Enter your name",
    required: true,
  },
  {
    name: "email",
    type: "email",
    label: "Email",
    placeholder: "Enter your email",
    required: true,
  },
  {
    name: "username",
    type: "text",
    label: "Username",
    placeholder: "Enter your username",
    required: true,
  },
  {
    name: "password",
    label: "Password",
    type: "password",
    placeholder: "Create a password",
    required: true,
  },
  {
    name: "passwordConfirmation",
    label: "Confirm Password",
    type: "password",
    placeholder: "Confirm your password",
    required: true,
  },
];

const schema = z
  .object({
    name: z.string().min(2),
    email: z.string().email(),
    username: z.string().min(2),
    password: z.string().min(8),
    passwordConfirmation: z.string().min(8),
  })
  .refine((data) => data.password === data.passwordConfirmation, {
    message: "Passwords do not match",
    path: ["passwordConfirmation"],
  });

type Schema = z.output<typeof schema>;

const { register } = useAuth();
const registerLoading = ref(false);

async function onSubmit(payload: FormSubmitEvent<Schema>) {
  try {
    registerLoading.value = true;
    const response = await register(
      payload.data.name,
      payload.data.email,
      payload.data.username,
      payload.data.password,
      payload.data.passwordConfirmation,
    );
    console.log("Sign up submitted:", payload.data);
    toast.add({
      title: "Welcome!",
      description: "Account created successfully! please verify your email.",
      color: "success",
    });
    registerLoading.value = false;

    if (response.status) {
      // Store user ID in cookie for verification page
      useCookie("verification_user_id", {
        maxAge: 60 * 10, // 10 minutes
        sameSite: "none",
        secure: true,
      }).value = String(response.data.user_id);

      navigateTo(
        `/auth/verify?userId=${response.data.user_id}&email=${payload.data.email}`,
      );
    } else {
      toast.add({
        title: "Error!",
        description: response.message,
        color: "error",
      });
    }
  } catch (error) {
    registerLoading.value = false;
    toast.add({
      title: "Error!",
      description: (error as string) || "An unexpected error occurred.",
      color: "error",
    });
  } finally {
    registerLoading.value = false;
  }
}
</script>

<template>
  <div
    class="min-h-screen bg-linear-to-br from-blue-50 to-green-50 dark:from-gray-900 dark:to-gray-800"
  >
    <!-- Desktop Layout -->
    <div class="hidden lg:grid lg:grid-cols-2 min-h-screen">
      <!-- Left Column - Form -->
      <div class="flex items-center justify-center p-12">
        <div class="w-full max-w-md">
          <UPageCard class="shadow-2xl">
            <UAuthForm
              :schema="schema"
              :fields="fields"
              :submit="{
                label: 'CREATE ACCOUNT',
                color: 'primary',
                block: true,
                size: 'xl',
                loading: registerLoading,
                disabled: registerLoading,
              }"
              @submit="onSubmit"
            >
              <template #description>
                <div class="text-sm text-muted">
                  Already have an account?
                  <ULink
                    to="/auth/login"
                    class="text-blue-600 dark:text-blue-400 font-semibold hover:underline"
                  >
                    LOG IN
                  </ULink>
                </div>
              </template>

              <template #footer>
                <div class="text-xs text-muted text-center">
                  By signing up, you agree to our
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

      <!-- Right Column - Branding -->
      <div
        class="flex flex-col justify-center items-center p-12 bg-linear-to-br from-green-500 to-blue-600"
      >
        <div class="max-w-lg text-white">
          <NuxtLink to="/" class="inline-flex items-center gap-3 mb-8">
            <UIcon name="i-lucide-languages" class="h-16 w-16" />
            <span class="font-bold text-5xl">TrioLingo</span>
          </NuxtLink>

          <h1 class="text-4xl font-bold mb-6">Start your journey today!</h1>

          <p class="text-xl text-blue-50 mb-8">
            Join millions of people learning languages with TrioLingo. It's fun,
            free, and proven to work!
          </p>

          <div class="space-y-4">
            <div class="flex items-center gap-3">
              <UIcon name="i-lucide-globe" class="h-6 w-6" />
              <span class="text-lg">40+ languages available</span>
            </div>
            <div class="flex items-center gap-3">
              <UIcon name="i-lucide-users" class="h-6 w-6" />
              <span class="text-lg">500M+ learners worldwide</span>
            </div>
            <div class="flex items-center gap-3">
              <UIcon name="i-lucide-trophy" class="h-6 w-6" />
              <span class="text-lg">Gamified learning experience</span>
            </div>
            <div class="flex items-center gap-3">
              <UIcon name="i-lucide-zap" class="h-6 w-6" />
              <span class="text-lg">Just 5 minutes a day</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Mobile Layout -->
    <div class="lg:hidden flex items-center justify-center min-h-screen p-4">
      <div class="w-full max-w-md">
        <div class="text-center mb-8">
          <NuxtLink to="/" class="inline-flex items-center gap-2 mb-4">
            <UIcon name="i-lucide-languages" class="h-12 w-12 text-blue-500" />
            <span class="font-bold text-3xl text-blue-600 dark:text-blue-400">
              TrioLingo
            </span>
          </NuxtLink>

          <h1 class="text-2xl font-bold text-highlighted mt-4">
            Get started for free
          </h1>
          <p class="text-sm text-muted mt-2">
            Join millions of learners worldwide
          </p>
        </div>

        <UPageCard class="shadow-xl">
          <UAuthForm
            :schema="schema"
            :fields="fields"
            :submit="{
              label: 'CREATE ACCOUNT',
              color: 'primary',
              block: true,
              size: 'lg',
              loading: registerLoading,
              disabled: registerLoading,
            }"
            @submit="onSubmit"
          >
            <template #description>
              <div class="text-sm text-muted">
                Already have an account?
                <ULink
                  to="/auth/login"
                  class="text-blue-600 dark:text-blue-400 font-semibold hover:underline"
                >
                  LOG IN
                </ULink>
              </div>
            </template>

            <template #footer>
              <div class="text-xs text-muted text-center">
                By signing up, you agree to our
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
