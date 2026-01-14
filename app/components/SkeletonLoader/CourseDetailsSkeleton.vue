<!-- components/SkeletonLoader/CourseDetailsSkeleton.vue -->
<template>
  <div class="min-h-screen bg-default">
    <!-- Hero Header Skeleton -->
    <div class="bg-gradient-to-br from-primary/10 via-secondary/5 to-background border-b border-default">
      <UContainer class="py-12 lg:py-16">
        <div class="grid lg:grid-cols-3 gap-8 items-start">
          <!-- Left Sidebar - Course Image & Actions -->
          <div class="lg:col-span-1">
            <div class="sticky top-4 space-y-6">
              <!-- Course Image Card -->
              <div class="relative aspect-video rounded-xl overflow-hidden bg-elevated shadow-xl border border-default">
                <USkeleton class="w-full h-full" />
                <!-- Level Badge Position -->
                <div class="absolute top-4 left-4">
                  <USkeleton class="h-8 w-24 rounded-full" />
                </div>
                <!-- Price Badge Position -->
                <div class="absolute bottom-4 right-4">
                  <USkeleton class="h-8 w-20 rounded-full" />
                </div>
              </div>

              <!-- Action Buttons -->
              <div class="space-y-3">
                <USkeleton class="h-12 w-full rounded-lg" />
                <USkeleton class="h-11 w-full rounded-lg" />
              </div>

              <!-- Quick Info Card -->
              <UCard>
                <template #header>
                  <div class="flex items-center gap-2">
                    <USkeleton class="size-5 rounded" />
                    <USkeleton class="h-5 w-24" />
                  </div>
                </template>

                <div class="space-y-3">
                  <div class="flex items-center justify-between py-2 border-b border-default">
                    <USkeleton class="h-4 w-16" />
                    <USkeleton class="h-6 w-20 rounded-full" />
                  </div>
                  <div class="flex items-center justify-between py-2 border-b border-default">
                    <USkeleton class="h-4 w-20" />
                    <USkeleton class="h-5 w-24" />
                  </div>
                  <div class="flex items-center justify-between py-2">
                    <USkeleton class="h-4 w-16" />
                    <USkeleton class="h-5 w-20" />
                  </div>
                </div>
              </UCard>
            </div>
          </div>

          <!-- Right Content - Course Info -->
          <div class="lg:col-span-2 space-y-6">
            <!-- Topics Pills -->
            <div class="flex flex-wrap gap-2">
              <USkeleton v-for="i in 5" :key="`topic-${i}`" class="h-6 w-20 rounded-full" />
              <USkeleton class="h-6 w-12 rounded-full" />
            </div>

            <!-- Title -->
            <div class="space-y-3">
              <USkeleton class="h-12 w-full" />
              <USkeleton class="h-12 w-4/5" />
              <div class="pt-2 space-y-2">
                <USkeleton class="h-6 w-full" />
                <USkeleton class="h-6 w-3/4" />
              </div>
            </div>

            <!-- Stats Grid -->
            <div class="grid grid-cols-2 md:grid-cols-3 gap-4">
              <UCard v-for="i in 6" :key="`stat-${i}`" class="text-center">
                <div class="space-y-2">
                  <div class="flex justify-center">
                    <USkeleton class="size-12 rounded-lg" />
                  </div>
                  <div class="space-y-1">
                    <USkeleton class="h-8 w-16 mx-auto" />
                    <USkeleton class="h-4 w-20 mx-auto" />
                  </div>
                </div>
              </UCard>
            </div>
          </div>
        </div>
      </UContainer>
    </div>

    <!-- Main Content with Tabs -->
    <UContainer class="py-8">
      <div class="w-full space-y-6">
        <!-- Tab Navigation -->
        <div class="relative">
          <div class="flex p-1 bg-elevated rounded-lg w-fit">
            <USkeleton v-for="i in 3" :key="`tab-${i}`" class="h-10 w-32 rounded-md mx-1" />
          </div>
        </div>

        <!-- Tab Content Area -->
        <div class="space-y-6">
          <!-- About This Course Card -->
          <UCard>
            <template #header>
              <div class="flex items-center gap-2">
                <USkeleton class="size-5 rounded" />
                <USkeleton class="h-6 w-48" />
              </div>
            </template>

            <div class="space-y-3">
              <USkeleton v-for="i in 5" :key="`desc-${i}`" class="h-4 w-full" />
              <USkeleton class="h-4 w-2/3" />
            </div>
          </UCard>

          <!-- What You'll Learn Card -->
          <UCard>
            <template #header>
              <div class="flex items-center gap-2">
                <USkeleton class="size-5 rounded" />
                <USkeleton class="h-6 w-40" />
              </div>
            </template>

            <div class="flex flex-wrap gap-2">
              <USkeleton v-for="i in 10" :key="`learn-${i}`" class="h-7 w-24 rounded-md" />
            </div>
          </UCard>

          <!-- Course Details Grid -->
          <div class="grid md:grid-cols-2 gap-4">
            <UCard v-for="i in 2" :key="`detail-${i}`">
              <div class="flex items-start gap-3">
                <USkeleton class="size-10 rounded-lg shrink-0" />
                <div class="space-y-2 flex-1">
                  <USkeleton class="h-4 w-28" />
                  <USkeleton class="h-5 w-32" />
                </div>
              </div>
            </UCard>
          </div>

          <!-- Curriculum Accordion Skeleton -->
          <div class="space-y-4">
            <div v-for="section in 3" :key="`section-${section}`" class="border border-default rounded-lg">
              <!-- Accordion Header -->
              <div class="flex items-center gap-3 p-3.5 border-b border-default">
                <USkeleton class="size-5 rounded shrink-0" />
                <USkeleton class="h-5 flex-1" />
                <USkeleton class="size-5 rounded shrink-0" />
              </div>
              
              <!-- Accordion Content (sometimes visible) -->
              <div v-if="section === 1" class="p-4 space-y-3">
                <USkeleton class="h-4 w-full" />
                <USkeleton class="h-4 w-3/4" />
                
                <!-- Unit Cards -->
                <div class="space-y-2 mt-4">
                  <div v-for="unit in 2" :key="`unit-${unit}`" class="p-3 rounded-lg bg-elevated border border-default">
                    <div class="flex items-start gap-3">
                      <USkeleton class="size-8 rounded-lg shrink-0" />
                      <div class="flex-1 space-y-2">
                        <USkeleton class="h-5 w-48" />
                        <div class="space-y-1">
                          <div v-for="lesson in 3" :key="`lesson-${lesson}`" class="flex items-center gap-2">
                            <USkeleton class="size-3 rounded-full shrink-0" />
                            <USkeleton class="h-4 w-40" />
                          </div>
                        </div>
                      </div>
                      <USkeleton class="h-6 w-20 rounded-full shrink-0" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </UContainer>
  </div>
</template>
