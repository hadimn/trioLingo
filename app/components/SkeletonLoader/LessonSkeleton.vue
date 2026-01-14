<template>
  <div class="min-h-screen bg-default">
    <!-- Header Skeleton -->
    <div
      class="sticky top-0 z-40 bg-gradient-to-r from-primary/10 via-secondary/5 to-background border-b border-default backdrop-blur-sm">
      <UContainer class="py-4">
        <div class="flex items-center justify-between gap-4">
          <!-- Left: Back button and title -->
          <div class="flex items-center gap-3 min-w-0 flex-1">
            <USkeleton class="size-8 rounded-md" />
            <div class="min-w-0 flex-1 space-y-2">
              <USkeleton class="h-3 w-32" />
              <USkeleton class="h-4 w-48" />
            </div>
          </div>

          <!-- Right: Timer -->
          <div class="flex items-center gap-2">
            <USkeleton class="size-4" />
            <USkeleton class="h-4 w-12" />
          </div>
        </div>
      </UContainer>
    </div>

    <!-- Main Content -->
    <UContainer class="py-6 sm:py-8">
      <div class="max-w-4xl mx-auto">
        <!-- Tabs Skeleton -->
        <div class="w-full">
          <!-- Tab List -->
          <div class="flex gap-2 p-1 bg-elevated rounded-lg mb-6">
            <USkeleton class="h-10 flex-1 rounded-md" />
            <USkeleton class="h-10 flex-1 rounded-md" />
          </div>

          <!-- Tab Content -->
          <div class="space-y-6 pt-6">
            <!-- Media Skeleton -->
            <USkeleton class="w-full aspect-video rounded-lg" />

            <!-- Content Card -->
            <UCard>
              <div class="space-y-4">
                <!-- Title and Description -->
                <div class="space-y-3">
                  <USkeleton class="h-8 w-3/4" />
                  <USkeleton class="h-4 w-full" />
                  <USkeleton class="h-4 w-5/6" />
                </div>

                <!-- Content Paragraphs -->
                <div class="space-y-2 pt-4">
                  <USkeleton class="h-4 w-full" />
                  <USkeleton class="h-4 w-full" />
                  <USkeleton class="h-4 w-4/5" />
                  <USkeleton class="h-4 w-full" />
                  <USkeleton class="h-4 w-3/4" />
                </div>

                <!-- Meta Info -->
                <div class="flex flex-wrap gap-4 pt-4 border-t border-default">
                  <div class="flex items-center gap-2">
                    <USkeleton class="size-4" />
                    <USkeleton class="h-4 w-16" />
                  </div>
                  <div class="flex items-center gap-2">
                    <USkeleton class="size-4" />
                    <USkeleton class="h-4 w-20" />
                  </div>
                  <div class="flex items-center gap-2">
                    <USkeleton class="size-4" />
                    <USkeleton class="h-4 w-24" />
                  </div>
                </div>
              </div>
            </UCard>

            <!-- Action Button -->
            <USkeleton class="h-12 w-full rounded-lg" />
          </div>
        </div>
      </div>
    </UContainer>
  </div>
</template>