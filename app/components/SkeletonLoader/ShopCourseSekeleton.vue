<!-- components/SkeletonLoader/ShopCourseSkeleton.vue -->
<template>
  <div class="min-h-screen bg-default">
    <!-- Header Skeleton -->
    <div class="bg-gradient-to-br from-primary/10 via-secondary/5 to-background border-b border-default">
      <UContainer class="py-12 lg:py-16">
        <div class="space-y-6">
          <!-- Title Section -->
          <div class="space-y-2">
            <div class="flex items-center gap-3">
              <USkeleton class="size-12 rounded" />
              <USkeleton class="h-12 w-64" />
            </div>
            <USkeleton class="h-6 w-full max-w-2xl" />
            <USkeleton class="h-6 w-96" />
          </div>

          <!-- Stats Cards -->
          <div class="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <UCard v-for="i in 4" :key="`stat-${i}`" class="text-center">
              <div class="space-y-2">
                <div class="flex justify-center">
                  <USkeleton class="size-12 rounded-full" />
                </div>
                <USkeleton class="h-8 w-16 mx-auto" />
                <USkeleton class="h-4 w-24 mx-auto" />
              </div>
            </UCard>
          </div>
        </div>
      </UContainer>
    </div>

    <!-- Main Content -->
    <UContainer class="py-8">
      <!-- Controls Section -->
      <div class="space-y-4 mb-8">
        <!-- Search and Sort Row -->
        <div class="flex flex-col lg:flex-row gap-4">
          <!-- Search -->
          <div class="flex-1">
            <USkeleton class="h-12 w-full rounded-lg" />
          </div>

          <!-- Sort -->
          <USkeleton class="h-12 w-full lg:w-64 rounded-lg" />
        </div>

        <!-- Filters Row -->
        <div class="flex flex-col sm:flex-row gap-4">
          <!-- Level Filter Buttons -->
          <div class="flex flex-wrap gap-2">
            <USkeleton v-for="i in 4" :key="`level-${i}`" class="h-10 w-28 rounded-lg" />
          </div>

          <!-- Language Filter -->
          <USkeleton class="h-12 w-full sm:w-48 rounded-lg" />
        </div>
      </div>

      <!-- Courses Grid Skeleton -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <UCard v-for="i in 9" :key="`course-${i}`" class="h-full">
          <!-- Course Image -->
          <div class="relative h-40 mb-4 rounded-lg overflow-hidden">
            <USkeleton class="w-full h-full" />
            
            <!-- Badges Position -->
            <div class="absolute top-3 right-3 flex flex-col gap-2">
              <USkeleton class="h-6 w-20 rounded-full" />
              <USkeleton class="h-6 w-16 rounded-full" />
            </div>
          </div>

          <!-- Content -->
          <div class="space-y-4">
            <!-- Title and Description -->
            <div class="space-y-2">
              <USkeleton class="h-6 w-full" />
              <USkeleton class="h-6 w-4/5" />
              <USkeleton class="h-4 w-full" />
              <USkeleton class="h-4 w-3/4" />
              
              <!-- Language -->
              <div class="flex items-center gap-2 pt-2">
                <USkeleton class="size-4 rounded" />
                <USkeleton class="h-4 w-20" />
              </div>

              <!-- Topics -->
              <div class="flex flex-wrap gap-1 pt-2">
                <USkeleton v-for="j in 3" :key="`topic-${i}-${j}`" class="h-6 w-16 rounded-full" />
                <USkeleton class="h-6 w-10 rounded-full" />
              </div>
            </div>

            <!-- Price and Action -->
            <div class="flex items-center justify-between pt-4 border-t border-default">
              <USkeleton class="h-7 w-20" />
              <USkeleton class="h-9 w-28 rounded-lg" />
            </div>
          </div>
        </UCard>
      </div>
    </UContainer>
  </div>
</template>