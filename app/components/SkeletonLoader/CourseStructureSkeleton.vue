<template>
  <div class="min-h-screen bg-default">
    <!-- Header with Progress Skeleton -->
    <div class="bg-gradient-to-br from-primary/10 via-secondary/5 to-background border-b border-default">
      <UContainer class="py-8 lg:py-12">
        <div class="space-y-6">
          <!-- Back Button and Title -->
          <div class="space-y-4">
            <USkeleton class="h-10 w-32 rounded-lg" />
            <div class="space-y-2">
              <USkeleton class="h-12 w-96" />
              <USkeleton class="h-6 w-full max-w-2xl" />
              <USkeleton class="h-6 w-24 rounded-full" />
            </div>
          </div>

          <!-- Progress Stats Skeleton -->
          <div class="space-y-4">
            <!-- Progress Bar -->
            <div class="space-y-2">
              <div class="flex items-center justify-between">
                <USkeleton class="h-4 w-32" />
                <USkeleton class="h-4 w-12" />
              </div>
              <USkeleton class="h-2 w-full rounded-full" />
            </div>

            <!-- Stats Cards -->
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <UCard v-for="i in 3" :key="i" class="text-center">
                <div class="space-y-2">
                  <USkeleton class="h-8 w-20 mx-auto" />
                  <USkeleton class="h-4 w-32 mx-auto" />
                </div>
              </UCard>
            </div>
          </div>
        </div>
      </UContainer>
    </div>

    <!-- Main Content -->
    <UContainer class="py-8">
      <div class="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <!-- Course Structure Sidebar Skeleton -->
        <div class="lg:col-span-1">
          <div class="sticky top-4 space-y-2">
            <USkeleton class="h-6 w-40" />

            <!-- Sections Skeleton -->
            <div class="space-y-2">
              <div v-for="i in 4" :key="i">
                <!-- Section Header -->
                <USkeleton class="h-12 w-full rounded-lg" />

                <!-- Units and Lessons (for first section) -->
                <div v-if="i === 1" class="space-y-1 pl-2 border-l border-default mt-2">
                  <div v-for="j in 2" :key="j" class="space-y-1">
                    <!-- Unit -->
                    <USkeleton class="h-6 w-32 rounded" />

                    <!-- Lessons -->
                    <div v-for="k in 3" :key="k">
                      <USkeleton class="h-10 w-full rounded-lg" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Main Content Area Skeleton -->
        <div class="lg:col-span-3">
          <div class="text-center py-12">
            <USkeleton class="size-16 rounded-full mx-auto mb-4" />
            <USkeleton class="h-8 w-48 mx-auto mb-2" />
            <USkeleton class="h-5 w-64 mx-auto" />
          </div>
        </div>
      </div>
    </UContainer>
  </div>
</template>
