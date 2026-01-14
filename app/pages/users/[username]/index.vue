<script setup lang="ts">
import { useUserProfile } from '~/composables/profile/useUserProfile'
import { useAuthUser } from '~/composables/global/useAuthUser'
import type { User } from '~~/types/User'

// Get username from route
const route = useRoute()
const username = computed(() => route.params.username as string)

// Meta tags
definePageMeta({
  title: 'User Profile',
})

useSeoMeta({
  title: () => `${username.value}'s Profile - TrioLingo`,
  description: () => `View ${username.value}'s profile, achievements, and learning statistics`,
})

// Composables
const toast = useToast()
const { user: currentUser } = useAuthUser()
const { user, achievements, isLoading, error, initializeProfile } = useUserProfile(username.value)

// Check if this is the current user's profile
const isOwnProfile = computed(() => currentUser.value?.username === username.value)

// Format date helper
const formatDate = (date: string | null) => {
  if (!date) return 'N/A'
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

// Statistics computed property
const statistics = computed(() => [
  {
    label: 'Courses Completed',
    value: `${user.value?.stats?.courses_completed || 0}`,
    icon: 'i-lucide-graduation-cap',
    color: 'primary' as const,
  },
  {
    label: 'Current Streak',
    value: user.value?.current_streak || 0,
    icon: 'i-lucide-flame',
    color: 'warning' as const,
  },
  {
    label: 'Longest Streak',
    value: user.value?.longest_streak || 0,
    icon: 'i-lucide-trophy',
    color: 'success' as const,
  },
  {
    label: 'Courses In Progress',
    value: `${user.value?.stats?.courses_in_progress || 0}`,
    icon: 'i-lucide-zap',
    color: 'info' as const,
  },
])

// Copy profile link function
const copyProfileLink = () => {
  if (typeof window !== 'undefined') {
    navigator.clipboard.writeText(window.location.href)
    toast.add({
      title: 'Success',
      description: 'Profile link copied to clipboard',
      color: 'success',
    })
  }
}

// Watch for errors
watch(error, (newError) => {
  if (newError) {
    toast.add({
      title: 'Error',
      description: newError,
      color: 'error',
    })
  }
})

// Initialize profile on mount
onMounted(() => {
  initializeProfile()
})

// Re-initialize when username changes
watch(
  () => route.params.username,
  () => {
    initializeProfile()
  }
)
</script>

<template>
  <div class="min-h-screen bg-default">
    <!-- Loading State -->
    <SkeletonLoaderUserProfileSkeleton v-if="isLoading" />

    <!-- Error State -->
    <div v-else-if="error && !user">
      <UContainer class="py-12">
        <UCard class="text-center p-8">
          <UIcon name="i-lucide-alert-circle" class="size-12 text-error mx-auto mb-4" />
          <h2 class="text-xl font-bold text-highlighted mb-2">Profile Not Found</h2>
          <p class="text-muted mb-6">{{ error }}</p>
          <UButton label="Go Back" icon="i-lucide-arrow-left" to="/leaderboard" />
        </UCard>
      </UContainer>
    </div>

    <!-- Profile Content -->
    <div v-else-if="user" class="pb-12">
      <!-- Profile Header -->
      <div class="bg-gradient-to-br from-primary/10 via-secondary/5 to-background border-b border-default">
        <UContainer class="py-12 lg:py-16">
          <div class="flex flex-col lg:flex-row gap-8 items-center lg:items-start">
            <!-- Avatar Section -->
            <div class="flex flex-col items-center gap-4">
              <UAvatar
                :src="user.profile_image || undefined"
                :alt="user.name"
                size="3xl"
                class="ring-4 ring-elevated"
              />
              <div class="text-center">
                <h1 class="text-3xl font-bold text-highlighted">
                  {{ user.name }}
                </h1>
                <p v-if="user.username" class="text-muted mt-1">
                  @{{ user.username }}
                </p>
                <p v-if="user.bio" class="text-default mt-3 max-w-md text-center">
                  {{ user.bio }}
                </p>
              </div>

              <!-- Action Buttons -->
              <div class="flex gap-2 mt-4">
                <UButton
                  v-if="isOwnProfile"
                  label="Edit Profile"
                  icon="i-lucide-edit"
                  variant="soft"
                  to="/profile"
                />
              </div>
            </div>

            <!-- User Stats Cards -->
            <div class="flex-1 w-full">
              <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <UCard v-for="stat in statistics" :key="stat.label" class="text-center">
                  <div class="space-y-2">
                    <div class="flex justify-center">
                      <div class="p-3 rounded-full bg-elevated">
                        <UIcon :name="stat.icon" class="size-6" />
                      </div>
                    </div>
                    <div>
                      <p class="text-2xl font-bold text-highlighted">
                        {{ stat.value }}
                      </p>
                      <p class="text-sm text-muted">{{ stat.label }}</p>
                    </div>
                  </div>
                </UCard>
              </div>
            </div>
          </div>
        </UContainer>
      </div>

      <!-- Profile Details Section -->
      <UContainer class="py-8">
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <!-- Main Content -->
          <div class="lg:col-span-2 space-y-6">
            <!-- About Section -->
            <UCard>
              <template #header>
                <div class="flex items-center gap-2">
                  <UIcon name="i-lucide-user-circle" class="size-5" />
                  <h2 class="text-lg font-semibold">About</h2>
                </div>
              </template>

              <div class="space-y-4">
                <div class="flex items-center justify-between py-3 border-b border-default">
                  <div class="flex items-center gap-3">
                    <UIcon name="i-lucide-align-left" class="size-5 text-muted" />
                    <div>
                      <p class="text-sm text-muted">Bio</p>
                      <p class="font-medium text-highlighted">
                        {{ user.bio || 'No bio available'}}
                      </p>
                    </div>
                  </div>
                </div>

                <div class="flex items-center justify-between py-3 border-b border-default">
                  <div class="flex items-center gap-3">
                    <UIcon name="i-lucide-calendar" class="size-5 text-muted" />
                    <div>
                      <p class="text-sm text-muted">Member Since</p>
                      <p class="font-medium text-highlighted">
                        {{ formatDate(user.created_at) }}
                      </p>
                    </div>
                  </div>
                </div>

                <div class="flex items-center justify-between py-3">
                  <div class="flex items-center gap-3">
                    <UIcon name="i-lucide-activity" class="size-5 text-muted" />
                    <div>
                      <p class="text-sm text-muted">Last Active</p>
                      <p class="font-medium text-highlighted">
                        {{ formatDate(user.last_activity_date) }}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </UCard>

            <!-- Recent Achievements -->
            <UCard v-if="achievements.length > 0">
              <template #header>
                <div class="flex items-center gap-2">
                  <UIcon name="i-lucide-award" class="size-5" />
                  <h2 class="text-lg font-semibold">Recent Achievements</h2>
                </div>
              </template>

              <div class="space-y-3">
                <div
                  v-for="achievement in achievements"
                  :key="achievement.id"
                  class="flex items-center gap-4 p-3 rounded-lg hover:bg-elevated transition-colors"
                >
                  <div class="p-2 rounded-full bg-elevated">
                    <UIcon :name="achievement.icon" class="size-5" />
                  </div>
                  <div class="flex-1">
                    <p class="font-medium text-highlighted">{{ achievement.title }}</p>
                    <p class="text-sm text-muted">{{ achievement.description }}</p>
                  </div>
                  <div class="text-xs text-muted">
                    {{ formatDate(achievement.date) }}
                  </div>
                </div>
              </div>
            </UCard>
          </div>

          <!-- Sidebar -->
          <div class="space-y-6">
            <!-- Streak Status -->
            <UCard>
              <template #header>
                <div class="flex items-center gap-2">
                  <UIcon name="i-lucide-flame" class="size-5 text-warning" />
                  <h2 class="text-lg font-semibold">Streak Status</h2>
                </div>
              </template>

              <div class="space-y-4">
                <div class="text-center p-4 bg-warning/10 rounded-lg">
                  <div class="flex items-center justify-center gap-2 mb-2">
                    <UIcon name="i-lucide-flame" class="size-8 text-warning" />
                    <span class="text-4xl font-bold text-highlighted">
                      {{ user.current_streak || 0 }}
                    </span>
                  </div>
                  <p class="text-sm text-muted">Day Streak</p>
                </div>

                <div class="flex items-center justify-between p-3 bg-elevated rounded-lg">
                  <div class="flex items-center gap-2">
                    <UIcon name="i-lucide-trophy" class="size-5 text-success" />
                    <span class="text-sm text-muted">Best Streak</span>
                  </div>
                  <span class="font-semibold text-highlighted">
                    {{ user.longest_streak || 0 }} days
                  </span>
                </div>
              </div>
            </UCard>

            <!-- Learning Stats -->
            <UCard>
              <template #header>
                <h2 class="text-lg font-semibold">Learning Stats</h2>
              </template>

              <div class="space-y-3">
                <div class="flex items-center justify-between p-3 bg-elevated rounded-lg">
                  <div class="flex items-center gap-2">
                    <UIcon name="i-lucide-book-open" class="size-5 text-primary" />
                    <span class="text-sm text-muted">Courses Enrolled</span>
                  </div>
                  <span class="font-semibold text-highlighted">
                    {{ user.stats?.courses_enrolled || 0 }}
                  </span>
                </div>

                <div class="flex items-center justify-between p-3 bg-elevated rounded-lg">
                  <div class="flex items-center gap-2">
                    <UIcon name="i-lucide-check-circle" class="size-5 text-success" />
                    <span class="text-sm text-muted">Completed</span>
                  </div>
                  <span class="font-semibold text-highlighted">
                    {{ user.stats?.courses_completed || 0 }}
                  </span>
                </div>

                <div class="flex items-center justify-between p-3 bg-elevated rounded-lg">
                  <div class="flex items-center gap-2">
                    <UIcon name="i-lucide-clock" class="size-5 text-info" />
                    <span class="text-sm text-muted">Learning Time</span>
                  </div>
                  <span class="font-semibold text-highlighted">
                    {{ user.stats?.courses_enrolled || 0 }}h
                  </span>
                </div>
              </div>
            </UCard>

            <!-- Share Profile -->
            <UCard v-if="!isOwnProfile">
              <template #header>
                <h2 class="text-lg font-semibold">Share Profile</h2>
              </template>

              <div class="space-y-2">
                <UButton
                  label="Copy Link"
                  icon="i-lucide-link"
                  variant="soft"
                  block
                  @click="copyProfileLink"
                />
              </div>
            </UCard>
          </div>
        </div>
      </UContainer>
    </div>
  </div>
</template>