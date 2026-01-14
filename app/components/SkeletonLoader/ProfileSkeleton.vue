<template>
  <div class="min-h-screen bg-default pb-12">
    <!-- Profile Header Skeleton -->
    <div class="bg-linear-to-br from-primary/10 via-secondary/5 to-background border-b border-default">
      <UContainer class="py-12 lg:py-16">
        <div class="flex flex-col lg:flex-row gap-8 items-center lg:items-start">
          <!-- Avatar Section Skeleton -->
          <div class="flex flex-col items-center gap-4">
            <USkeleton class="size-12 rounded-full ring-4 ring-elevated" />
            <div class="text-center lg:text-left">
              <USkeleton class="h-9 w-48 mb-1" />
              <USkeleton class="h-5 w-32" />
            </div>
          </div>

          <!-- Stats Cards Skeleton -->
          <div class="flex-1 w-full">
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <UCard v-for="i in 4" :key="i" class="text-center">
                <div class="space-y-2">
                  <div class="flex justify-center">
                    <div class="p-3 rounded-full bg-elevated">
                      <USkeleton class="size-6" />
                    </div>
                  </div>
                  <div>
                    <USkeleton class="h-8 w-16 mx-auto mb-2" />
                    <USkeleton class="h-5 w-24 mx-auto" />
                  </div>
                </div>
              </UCard>
            </div>
          </div>
        </div>
      </UContainer>
    </div>

    <!-- Tabs Section Skeleton -->
    <UContainer class="py-8">
      <!-- Tabs Skeleton -->
      <div class="mb-6">
        <div class="flex gap-4">
          <USkeleton v-for="i in 4" :key="i" class="h-10 w-24" />
        </div>
      </div>

      <!-- Content Skeleton -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <!-- Main Content - Account Information -->
        <div class="lg:col-span-2">
          <UCard>
            <template #header>
              <div class="flex items-center gap-2">
                <USkeleton class="size-5" />
                <USkeleton class="h-6 w-48" />
              </div>
            </template>

            <div class="space-y-4">
              <!-- Account Info Items -->
              <div v-for="i in 3" :key="i" class="flex items-center justify-between py-3 border-b border-default">
                <div class="flex items-center gap-3">
                  <USkeleton class="size-5" />
                  <div class="space-y-2">
                    <USkeleton class="h-4 w-20" />
                    <USkeleton class="h-5 w-40" />
                  </div>
                </div>
                <USkeleton v-if="i === 2" class="h-5 w-16 rounded-full" />
              </div>
              
              <!-- Last item without border -->
              <div class="flex items-center justify-between py-3">
                <div class="flex items-center gap-3">
                  <USkeleton class="size-5" />
                  <div class="space-y-2">
                    <USkeleton class="h-4 w-20" />
                    <USkeleton class="h-5 w-40" />
                  </div>
                </div>
              </div>
            </div>
          </UCard>
        </div>

        <!-- Sidebar -->
        <div class="space-y-6">
          <!-- Streak Status Card -->
          <UCard>
            <template #header>
              <div class="flex items-center gap-2">
                <USkeleton class="size-5" />
                <USkeleton class="h-6 w-32" />
              </div>
            </template>

            <div class="space-y-4">
              <div class="text-center p-4 bg-warning/10 rounded-lg">
                <div class="flex items-center justify-center gap-2 mb-2">
                  <USkeleton class="size-8" />
                  <USkeleton class="h-10 w-16" />
                </div>
                <USkeleton class="h-4 w-20 mx-auto" />
              </div>

              <div class="flex items-center justify-between p-3 bg-elevated rounded-lg">
                <div class="flex items-center gap-2">
                  <USkeleton class="size-5" />
                  <USkeleton class="h-4 w-24" />
                </div>
                <USkeleton class="h-5 w-16" />
              </div>
            </div>
          </UCard>

          <!-- Quick Actions Card -->
          <UCard>
            <template #header>
              <USkeleton class="h-6 w-32" />
            </template>

            <div class="space-y-2">
              <USkeleton v-for="i in 3" :key="i" class="h-10 w-full rounded-md" />
            </div>
          </UCard>
        </div>
      </div>
    </UContainer>
  </div>
</template>