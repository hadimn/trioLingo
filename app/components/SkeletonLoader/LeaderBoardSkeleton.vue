<template>
  <div class="min-h-screen bg-default">
    <!-- Hero Section Skeleton -->
    <div class="bg-linear-to-br from-primary/10 via-secondary/5 to-background border-b border-default">
      <UContainer class="py-12 lg:py-16">
        <div class="flex flex-col gap-6">
          <div class="space-y-4">
            <div class="flex items-center gap-3">
              <USkeleton class="size-12 rounded-lg" />
              <USkeleton class="h-10 w-64" />
            </div>
            <USkeleton class="h-6 w-full max-w-2xl" />
            <USkeleton class="h-6 w-96" />
          </div>

          <!-- Period Filter Skeleton -->
          <div class="flex flex-wrap gap-2">
            <USkeleton v-for="i in 3" :key="i" class="h-10 w-32 rounded-lg" />
          </div>
        </div>
      </UContainer>
    </div>

    <!-- Main Content -->
    <UContainer class="py-8">
      <!-- My Rank Card Skeleton -->
      <div class="mb-8">
        <UCard>
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-4">
              <USkeleton class="size-8 rounded-lg" />
              <USkeleton class="h-8 w-16" />
              <div class="space-y-2">
                <USkeleton class="h-4 w-20" />
                <USkeleton class="h-5 w-32" />
              </div>
            </div>
            <div class="flex items-center gap-6">
              <div class="space-y-2">
                <USkeleton class="h-4 w-16 ml-auto" />
                <div class="flex items-center gap-2 justify-end">
                  <USkeleton class="size-5 rounded-full" />
                  <USkeleton class="h-6 w-8" />
                </div>
              </div>
              <div class="space-y-2">
                <USkeleton class="h-4 w-24 ml-auto" />
                <USkeleton class="h-6 w-20 ml-auto" />
              </div>
            </div>
          </div>
        </UCard>
      </div>

      <!-- Top 3 Podium Skeleton -->
      <div class="mb-12">
        <USkeleton class="h-8 w-48 mx-auto mb-6" />
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-4xl mx-auto">
          <!-- 2nd Place -->
          <div class="md:order-1 order-2">
            <UCard class="text-center">
              <div class="space-y-4">
                <div class="flex flex-col items-center gap-3">
                  <USkeleton class="size-20 rounded-full" />
                  <USkeleton class="h-5 w-12 rounded-full" />
                </div>
                <div class="space-y-2">
                  <USkeleton class="h-5 w-32 mx-auto" />
                  <USkeleton class="h-8 w-24 mx-auto" />
                  <USkeleton class="h-4 w-16 mx-auto" />
                </div>
                <USkeleton class="h-4 w-28 mx-auto" />
              </div>
            </UCard>
          </div>

          <!-- 1st Place -->
          <div class="md:order-2 order-1">
            <UCard class="text-center md:scale-110">
              <div class="space-y-4">
                <div class="flex flex-col items-center gap-3">
                  <USkeleton class="size-8 rounded-lg mx-auto mb-2" />
                  <USkeleton class="size-24 rounded-full" />
                  <USkeleton class="h-5 w-12 rounded-full" />
                </div>
                <div class="space-y-2">
                  <USkeleton class="h-5 w-36 mx-auto" />
                  <USkeleton class="h-9 w-28 mx-auto" />
                  <USkeleton class="h-4 w-16 mx-auto" />
                </div>
                <USkeleton class="h-4 w-32 mx-auto" />
              </div>
            </UCard>
          </div>

          <!-- 3rd Place -->
          <div class="md:order-3 order-3">
            <UCard class="text-center">
              <div class="space-y-4">
                <div class="flex flex-col items-center gap-3">
                  <USkeleton class="size-20 rounded-full" />
                  <USkeleton class="h-5 w-12 rounded-full" />
                </div>
                <div class="space-y-2">
                  <USkeleton class="h-5 w-32 mx-auto" />
                  <USkeleton class="h-8 w-24 mx-auto" />
                  <USkeleton class="h-4 w-16 mx-auto" />
                </div>
                <USkeleton class="h-4 w-28 mx-auto" />
              </div>
            </UCard>
          </div>
        </div>
      </div>

      <!-- All Users Table Skeleton -->
      <div class="space-y-4">
        <div class="flex items-center justify-between">
          <USkeleton class="h-8 w-40" />
          <USkeleton class="h-10 w-64 rounded-lg" />
        </div>

        <UCard>
          <div class="space-y-4">
            <!-- Table Header -->
            <div class="grid grid-cols-4 gap-4 pb-3 border-b border-default">
              <USkeleton class="h-4 w-12" />
              <USkeleton class="h-4 w-16" />
              <USkeleton class="h-4 w-16 mx-auto" />
              <USkeleton class="h-4 w-16 ml-auto" />
            </div>
            
            <!-- Table Rows -->
            <div v-for="i in 10" :key="i" class="grid grid-cols-4 gap-4 py-3 items-center">
              <div class="flex items-center gap-2">
                <USkeleton class="size-5 rounded-full" />
                <USkeleton class="h-5 w-10" />
              </div>
              <div class="flex items-center gap-3">
                <USkeleton class="size-10 rounded-full" />
                <USkeleton class="h-5 w-24" />
              </div>
              <div class="flex items-center justify-center gap-2">
                <USkeleton class="size-4 rounded-full" />
                <USkeleton class="h-5 w-6" />
              </div>
              <USkeleton class="h-5 w-16 ml-auto" />
            </div>
          </div>
        </UCard>
      </div>

      <!-- Statistics Section Skeleton -->
      <div class="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
        <UCard v-for="i in 3" :key="i">
          <div class="flex items-center gap-4">
            <USkeleton class="size-12 rounded-full" />
            <div class="space-y-2 flex-1">
              <USkeleton class="h-8 w-16" />
              <USkeleton class="h-4 w-32" />
            </div>
          </div>
        </UCard>
      </div>
    </UContainer>
  </div>
</template>
