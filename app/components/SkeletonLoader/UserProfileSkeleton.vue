<script setup lang="ts">
// No props needed for this simple skeleton loader
</script>

<template>
  <div class="min-h-screen bg-default pb-12">
    <!-- Profile Header Skeleton -->
    <div class="bg-gradient-to-br from-primary/10 via-secondary/5 to-background border-b border-default">
      <UContainer class="py-12 lg:py-16">
        <div class="flex flex-col lg:flex-row gap-8 items-center lg:items-start">
          <!-- Avatar Section Skeleton -->
          <div class="flex flex-col items-center gap-4">
            <USkeleton class="size-32 rounded-full" />
            <div class="text-center space-y-2">
              <USkeleton class="h-8 w-48" />
              <USkeleton class="h-4 w-32 mx-auto" />
              <USkeleton class="h-4 w-64 mx-auto mt-3" />
            </div>
            <USkeleton class="h-10 w-32 mt-4 rounded-md" />
          </div>

          <!-- User Stats Cards Skeleton -->
          <div class="flex-1 w-full">
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <UCard v-for="i in 4" :key="i" class="text-center">
                <div class="space-y-2">
                  <div class="flex justify-center">
                    <USkeleton class="size-12 rounded-full" />
                  </div>
                  <div class="flex flex-col items-center gap-2">
                    <USkeleton class="h-8 w-16" />
                    <USkeleton class="h-4 w-24" />
                  </div>
                </div>
              </UCard>
            </div>
          </div>
        </div>
      </UContainer>
    </div>

    <!-- Profile Details Section Skeleton -->
    <UContainer class="py-8">
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <!-- Main Content -->
        <div class="lg:col-span-2 space-y-6">
          <!-- About Section Skeleton -->
          <UCard>
            <template #header>
              <div class="flex items-center gap-2">
                <USkeleton class="size-5 rounded-md" />
                <USkeleton class="h-5 w-24" />
              </div>
            </template>

            <div class="space-y-4">
              <div class="flex items-center justify-between py-3 border-b border-default">
                <div class="flex items-center gap-3">
                  <USkeleton class="size-5 rounded-md" />
                  <div class="space-y-2">
                    <USkeleton class="h-3 w-24" />
                    <USkeleton class="h-4 w-32" />
                  </div>
                </div>
              </div>

              <div class="flex items-center justify-between py-3">
                <div class="flex items-center gap-3">
                  <USkeleton class="size-5 rounded-md" />
                  <div class="space-y-2">
                    <USkeleton class="h-3 w-24" />
                    <USkeleton class="h-4 w-32" />
                  </div>
                </div>
              </div>
            </div>
          </UCard>

          <!-- Recent Achievements Skeleton -->
          <UCard>
            <template #header>
              <div class="flex items-center gap-2">
                <USkeleton class="size-5 rounded-md" />
                <USkeleton class="h-5 w-36" />
              </div>
            </template>

            <div class="space-y-3">
              <div
                v-for="i in 3"
                :key="i"
                class="flex items-center gap-4 p-3 rounded-lg"
              >
                <USkeleton class="size-9 rounded-full" />
                <div class="flex-1 space-y-2">
                  <USkeleton class="h-4 w-40" />
                  <USkeleton class="h-3 w-56" />
                </div>
                <USkeleton class="h-3 w-20" />
              </div>
            </div>
          </UCard>
        </div>

        <!-- Sidebar -->
        <div class="space-y-6">
          <!-- Streak Status Skeleton -->
          <UCard>
            <template #header>
              <div class="flex items-center gap-2">
                <USkeleton class="size-5 rounded-md" />
                <USkeleton class="h-5 w-28" />
              </div>
            </template>

            <div class="space-y-4">
              <div class="text-center p-4 bg-warning/10 rounded-lg">
                <div class="flex items-center justify-center gap-2 mb-2">
                  <USkeleton class="size-8 rounded-md" />
                  <USkeleton class="h-10 w-16" />
                </div>
                <USkeleton class="h-3 w-20 mx-auto" />
              </div>

              <div class="flex items-center justify-between p-3 bg-elevated rounded-lg">
                <div class="flex items-center gap-2">
                  <USkeleton class="size-5 rounded-md" />
                  <USkeleton class="h-3 w-20" />
                </div>
                <USkeleton class="h-4 w-16" />
              </div>
            </div>
          </UCard>

          <!-- Learning Stats Skeleton -->
          <UCard>
            <template #header>
              <USkeleton class="h-5 w-28" />
            </template>

            <div class="space-y-3">
              <div
                v-for="i in 3"
                :key="i"
                class="flex items-center justify-between p-3 bg-elevated rounded-lg"
              >
                <div class="flex items-center gap-2">
                  <USkeleton class="size-5 rounded-md" />
                  <USkeleton class="h-3 w-24" />
                </div>
                <USkeleton class="h-4 w-12" />
              </div>
            </div>
          </UCard>

          <!-- Share Profile Skeleton -->
          <UCard>
            <template #header>
              <USkeleton class="h-5 w-24" />
            </template>

            <div class="space-y-2">
              <USkeleton class="h-10 w-full rounded-md" />
            </div>
          </UCard>
        </div>
      </div>
    </UContainer>
  </div>
</template>
