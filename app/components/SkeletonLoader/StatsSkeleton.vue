<template>
  <div class="relative overflow-hidden rounded-lg border border-default bg-elevated/50">
    <!-- Hover Glow Effect Placeholder -->
    <div class="absolute inset-0 bg-gradient-to-br from-gray-100 to-gray-50 dark:from-gray-800 dark:to-gray-900" />

    <!-- Content -->
    <div class="relative z-10 p-8 text-center">
      <!-- Icon Skeleton -->
      <div class="relative shrink-0 mb-6 flex justify-center">
        <div class="relative inline-flex items-center justify-center">
          <div class="absolute inset-0 bg-gray-200 dark:bg-gray-700 rounded-2xl blur-xl animate-pulse" />
          <div class="relative w-20 h-20 rounded-2xl bg-gray-200 dark:bg-gray-700 animate-pulse ring-2 ring-gray-300 dark:ring-gray-600" />
        </div>
      </div>

      <!-- Value Skeleton -->
      <div class="flex justify-center mb-3">
        <div class="h-14 lg:h-16 w-32 lg:w-40 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
      </div>

      <!-- Label Skeleton -->
      <div class="flex justify-center">
        <div class="h-5 lg:h-6 w-24 lg:w-32 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
      </div>
    </div>

    <!-- Bottom accent line placeholder -->
    <div class="absolute bottom-0 left-0 right-0 h-1 bg-gray-200 dark:bg-gray-700" />
  </div>
</template>
