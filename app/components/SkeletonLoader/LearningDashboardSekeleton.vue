<template>
  <div class="min-h-screen bg-default">
    <!-- Header Skeleton -->
    <div class="bg-gradient-to-br from-primary/10 via-secondary/5 to-background border-b border-default">
      <UContainer class="py-12 lg:py-16">
        <div class="space-y-6">
          <!-- Title Section -->
          <div class="space-y-2">
            <div class="flex items-center gap-3">
              <USkeleton class="size-12" />
              <USkeleton class="h-12 w-80" />
            </div>
            <USkeleton class="h-6 w-96" />
          </div>

          <!-- Stats Cards -->
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
            <UCard v-for="i in 6" :key="i" class="text-center">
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
      <!-- Controls Skeleton -->
      <div class="space-y-4 mb-8">
        <div class="flex flex-col lg:flex-row gap-4">
          <!-- Search Skeleton -->
          <div class="flex-1">
            <USkeleton class="h-12 w-full rounded-lg" />
          </div>

          <!-- Sort Skeleton -->
          <USkeleton class="h-12 w-full lg:w-64 rounded-lg" />
        </div>

        <!-- Level Filter Skeleton -->
        <div class="flex flex-wrap gap-2">
          <USkeleton v-for="i in 4" :key="i" class="h-10 w-28 rounded-lg" />
        </div>
      </div>

      <!-- Courses Grid Skeleton -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <UCard v-for="i in 6" :key="i">
          <!-- Course Image Skeleton -->
          <USkeleton class="h-40 w-full rounded-lg mb-4" />

          <!-- Content Skeleton -->
          <div class="space-y-4">
            <!-- Title and Description -->
            <div class="space-y-2">
              <USkeleton class="h-6 w-3/4" />
              <USkeleton class="h-4 w-full" />
              <USkeleton class="h-4 w-5/6" />
            </div>

            <!-- Progress Section -->
            <div class="space-y-2">
              <div class="flex items-center justify-between">
                <USkeleton class="h-4 w-16" />
                <USkeleton class="h-4 w-12" />
              </div>
              <USkeleton class="h-2 w-full rounded-full" />
              <USkeleton class="h-3 w-32" />
            </div>

            <!-- Meta Section -->
            <div class="flex items-center justify-between pt-2 border-t border-default">
              <USkeleton class="h-4 w-20" />
              <USkeleton class="h-8 w-24 rounded-lg" />
            </div>
          </div>
        </UCard>
      </div>
    </UContainer>
  </div>
</template>
