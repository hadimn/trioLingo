// error page that looks like duolingo errors page
<script setup lang="ts">
import type { NuxtError } from '#app'

useHead({
  title: 'Error - TrioLingo',
})

const props = defineProps({
  error: Object as () => NuxtError
})

const handleError = () => {
  clearError({ redirect: '/' })
}
</script>

<template>
  <UContainer class="flex flex-col items-center justify-center min-h-screen py-12 px-4 sm:px-6 lg:px-8">
    <div class="max-w-md w-full space-y-8 text-center">
      <NuxtLink to="/" class="inline-flex items-center gap-3 mb-8">
        <UIcon name="i-lucide-languages" class="h-16 w-16 text-blue-500" />
        <span class="font-bold text-5xl text-blue-600 dark:text-blue-400">TrioLingo</span>
      </NuxtLink>

      <h1 class="text-4xl font-extrabold text-gray-900 dark:text-white mt-8">
        {{ error?.statusCode }} - Oh no!
      </h1>

      <p class="mt-4 text-xl text-gray-600 dark:text-gray-300">
        {{ error?.message || "Something went wrong. Let's get you back on track!" }}
      </p>

      <div class="mt-6">
        <UButton
          size="xl"
          color="primary"
          variant="solid"
          @click="handleError"
          icon="i-lucide-home"
        >
          Go back home
        </UButton>
      </div>

      <div class="mt-8 text-sm text-gray-500 dark:text-gray-400">
        <span>
            
If the problem persists, please contact support.
        </span>
      </div>
    </div>
  </UContainer>
</template>

<style scoped>
/* Add any specific styles for the error page here */
</style>
