<!-- components/CourseCardSkeleton.vue -->
<template>
  <UCard class="overflow-hidden">
    <template #header>
      <div class="flex items-start gap-3">
        <!-- Icon Skeleton -->
        <USkeleton class="h-12 w-12 rounded-lg shrink-0" />
        
        <!-- Title Skeleton -->
        <div class="flex-1 space-y-2">
          <USkeleton class="h-5 w-3/4" />
          <USkeleton class="h-4 w-1/2" />
        </div>
      </div>
    </template>

    <!-- Description Skeleton -->
    <div class="space-y-2 mb-4">
      <USkeleton class="h-4 w-full" />
      <USkeleton class="h-4 w-full" />
      <USkeleton class="h-4 w-2/3" />
    </div>

    <!-- Meta Info Skeleton -->
    <div class="flex items-center gap-4 mb-4">
      <USkeleton class="h-5 w-20" />
      <USkeleton class="h-5 w-24" />
      <USkeleton class="h-5 w-16" />
    </div>

    <!-- Tags Skeleton -->
    <div class="flex flex-wrap gap-2 mb-4">
      <USkeleton class="h-6 w-16 rounded-full" />
      <USkeleton class="h-6 w-20 rounded-full" />
      <USkeleton class="h-6 w-14 rounded-full" />
    </div>

    <!-- Enrollments Skeleton -->
    <div class="flex items-center gap-2 mb-4 pb-4 border-b border-default">
      <USkeleton class="h-4 w-32" />
      <USkeleton class="h-4 w-12" />
    </div>

    <!-- Button Skeleton -->
    <USkeleton class="h-10 w-full rounded-md" />
  </UCard>
</template>
