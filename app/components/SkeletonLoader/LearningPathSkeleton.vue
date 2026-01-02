<!-- components/LearningPathSkeleton.vue -->
<template>
  <UCard variant="subtle" class="overflow-hidden">
    <!-- Header -->
    <template #header>
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-3 flex-1">
          <!-- Course Icon/Image -->
          <USkeleton class="h-10 w-10 rounded" />
          
          <!-- Title and Level -->
          <div class="flex-1 space-y-2">
            <USkeleton class="h-5 w-50" />
            <USkeleton class="h-4 w-20" />
          </div>
        </div>

        <!-- Lessons Badge -->
        <USkeleton class="h-6 w-20 rounded-full" />
      </div>
    </template>

    <!-- Body -->
    <div class="space-y-4">
      <!-- Description Lines -->
      <div class="space-y-2">
        <USkeleton class="h-4 w-full" />
        <USkeleton class="h-4 w-full" />
        <USkeleton class="h-4 w-3/4" />
      </div>

      <!-- Topics Badges -->
      <div class="flex flex-wrap gap-2">
        <USkeleton v-for="i in 4" :key="i" class="h-6 w-16 rounded-full" />
      </div>

      <!-- Stats Section -->
      <div class="pt-4 border-t border-default">
        <div class="flex items-center justify-between">
          <USkeleton class="h-4 w-25" />
          <USkeleton class="h-4 w-20" />
        </div>
      </div>
    </div>

    <!-- Footer -->
    <template #footer>
      <USkeleton class="h-11 w-full rounded-lg" />
    </template>
  </UCard>
</template>
