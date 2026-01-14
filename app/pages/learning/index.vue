<script setup lang="ts">
import { useLearning } from '~/composables/learning/useLearning'

definePageMeta({
  title: 'Learning',
})

useSeoMeta({
  title: 'Learning Dashboard - TrioLingo',
  description: 'Continue learning your enrolled courses',
})

const toast = useToast()
const { enrolledCourses, isLoading, error, getEnrolledCourses } = useLearning()

// Filter state
const searchQuery = ref('')
const selectedLevel = ref<'all' | 'beginner' | 'intermediate' | 'advanced'>('all')

// Sorting
const sortBy = ref<'progress' | 'enrolled' | 'alphabetical'>('progress')

// Filter and sort courses
const filteredCourses = computed(() => {
  let filtered = enrolledCourses.value

  // Filter by level
  if (selectedLevel.value !== 'all') {
    filtered = filtered.filter((c) => c.level === selectedLevel.value)
  }

  // Filter by search
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    filtered = filtered.filter(
      (c) =>
        c.title.toLowerCase().includes(query) ||
        c.description.toLowerCase().includes(query)
    )
  }

  // Sort
  switch (sortBy.value) {
    case 'progress':
      return [...filtered].sort((a, b) => b.progress_percentage - a.progress_percentage)
    case 'enrolled':
      return [...filtered].sort(
        (a, b) => new Date(b.enrolled_at).getTime() - new Date(a.enrolled_at).getTime()
      )
    case 'alphabetical':
      return [...filtered].sort((a, b) => a.title.localeCompare(b.title))
    default:
      return filtered
  }
})

// Statistics
const stats = computed(() => ({
  totalCourses: enrolledCourses.value.length,
  completedCourses: enrolledCourses.value.filter((c) => c.is_completed).length,
  inProgressCourses: enrolledCourses.value.filter((c) => !c.is_completed && c.progress_percentage > 0).length,
  averageProgress: enrolledCourses.value.length > 0
    ? Math.round(
        enrolledCourses.value.reduce((sum, c) => sum + c.progress_percentage, 0) /
          enrolledCourses.value.length
      )
    : 0,
  totalLessons: enrolledCourses.value.reduce((sum, c) => sum + c.total_lessons, 0),
  completedLessons: enrolledCourses.value.reduce((sum, c) => sum + c.completed_lessons, 0),
}))

// Navigate to course learning
const navigateToCourse = (courseId: number) => {
  navigateTo(`/learning/${courseId}`)
}

// Get progress color
const getProgressColor = (percentage: number) => {
  if (percentage === 100) return 'success'
  if (percentage >= 70) return 'warning'
  return 'primary'
}

// Get level color
const getLevelColor = (level: string) => {
  switch (level) {
    case 'beginner':
      return 'success'
    case 'intermediate':
      return 'warning'
    case 'advanced':
      return 'error'
    default:
      return 'neutral'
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

// Initialize
onMounted(async() => {
  await getEnrolledCourses()
})
</script>

<template>
  <div class="min-h-screen bg-default">
    <SkeletonLoaderLearningDashboardSekeleton v-if="isLoading" />
    <!-- Header -->
    <div v-else class="bg-gradient-to-br from-primary/10 via-secondary/5 to-background border-b border-default">
      <UContainer class="py-12 lg:py-16">
        <div class="space-y-6">
          <div class="space-y-2">
            <div class="flex items-center gap-3">
              <UIcon name="i-lucide-book-open" class="size-12 text-primary" />
              <h1 class="text-4xl lg:text-5xl font-bold text-highlighted">
                Learning Dashboard
              </h1>
            </div>
            <p class="text-lg text-muted max-w-2xl">
              Continue learning from where you left off
            </p>
          </div>

          <!-- Stats Cards -->
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
            <UCard class="text-center">
              <div class="space-y-2">
                <div class="flex justify-center">
                  <div class="p-3 rounded-full bg-primary/10">
                    <UIcon name="i-lucide-book" class="flex justify-center items-center size-6 text-primary" />
                  </div>
                </div>
                <p class="text-2xl font-bold text-highlighted">{{ stats.totalCourses }}</p>
                <p class="text-sm text-muted">Total Enrolled</p>
              </div>
            </UCard>

            <UCard class="text-center">
              <div class="space-y-2">
                <div class="flex justify-center">
                  <div class="p-3 rounded-full bg-success/10">
                    <UIcon name="i-lucide-check-circle" class="flex justify-center items-center size-6 text-success" />
                  </div>
                </div>
                <p class="text-2xl font-bold text-highlighted">{{ stats.completedCourses }}</p>
                <p class="text-sm text-muted">Completed</p>
              </div>
            </UCard>

            <UCard class="text-center">
              <div class="space-y-2">
                <div class="flex justify-center">
                  <div class="p-3 rounded-full bg-info/10">
                    <UIcon name="i-lucide-loader" class="flex justify-center items-center size-6 text-info" />
                  </div>
                </div>
                <p class="text-2xl font-bold text-highlighted">{{ stats.inProgressCourses }}</p>
                <p class="text-sm text-muted">In Progress</p>
              </div>
            </UCard>

            <UCard class="text-center">
              <div class="space-y-2">
                <div class="flex justify-center">
                  <div class="p-3 rounded-full bg-warning/10">
                    <UIcon name="i-lucide-percent" class="flex justify-center items-center size-6 text-warning" />
                  </div>
                </div>
                <p class="text-2xl font-bold text-highlighted">{{ stats.averageProgress }}%</p>
                <p class="text-sm text-muted">Avg Progress</p>
              </div>
            </UCard>

            <UCard class="text-center">
              <div class="space-y-2">
                <div class="flex justify-center">
                  <div class="p-3 rounded-full bg-info/10">
                    <UIcon name="i-lucide-layers" class="flex justify-center items-center size-6 text-info" />
                  </div>
                </div>
                <p class="text-2xl font-bold text-highlighted">{{ stats.totalLessons }}</p>
                <p class="text-sm text-muted">Total Lessons</p>
              </div>
            </UCard>

            <UCard class="text-center">
              <div class="space-y-2">
                <div class="flex justify-center">
                  <div class="p-3 rounded-full bg-success/10">
                    <UIcon name="i-lucide-zap" class="flex justify-center items-center size-6 text-success" />
                  </div>
                </div>
                <p class="text-2xl font-bold text-highlighted">{{ stats.completedLessons }}</p>
                <p class="text-sm text-muted">Lessons Done</p>
              </div>
            </UCard>
          </div>
        </div>
      </UContainer>
    </div>

    <!-- Main Content -->
    <UContainer class="py-8">
      <!-- Controls -->
      <div class="space-y-4 mb-8">
        <div class="flex flex-col lg:flex-row gap-4">
          <!-- Search -->
          <div class="flex-1">
            <UInput
              v-model="searchQuery"
              icon="i-lucide-search"
              placeholder="Search courses..."
              size="lg"
            />
          </div>

          <!-- Sort -->
          <USelect
            v-model="sortBy"
            :items="[
              { value: 'progress', label: 'Sort by Progress' },
              { value: 'enrolled', label: 'Recently Enrolled' },
              { value: 'alphabetical', label: 'A - Z' },
            ]"
            size="lg"
            class="w-full lg:w-64"
          />
        </div>

        <!-- Level Filter -->
        <div class="flex flex-wrap gap-2">
          <UButton
            v-for="level in [
              { value: 'all', label: 'All Levels' },
              { value: 'beginner', label: 'Beginner' },
              { value: 'intermediate', label: 'Intermediate' },
              { value: 'advanced', label: 'Advanced' },
            ]"
            :key="level.value"
            :label="level.label"
            :variant="selectedLevel === level.value ? 'solid' : 'outline'"
            :color="selectedLevel === level.value ? 'primary' : 'neutral'"
            @click="selectedLevel = level.value as any"
          />
        </div>
      </div>

      <!-- Empty State -->
      <div v-if="enrolledCourses.length === 0">
        <UCard class="text-center p-12">
          <UIcon name="i-lucide-inbox" class="size-16 text-muted mx-auto mb-4" />
          <h3 class="text-xl font-semibold text-highlighted mb-2">No courses yet</h3>
          <p class="text-muted mb-6">Enroll in courses to start learning</p>
          <UButton label="Browse Courses" icon="i-lucide-arrow-right" to="/courses" />
        </UCard>
      </div>

      <!-- No Results -->
      <div v-else-if="filteredCourses.length === 0" class="text-center py-12">
        <UIcon name="i-lucide-search" class="size-12 text-muted mx-auto mb-4" />
        <p class="text-muted">No courses match your search</p>
      </div>

      <!-- Courses Grid -->
      <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div v-for="course in filteredCourses" :key="course.course_id">
          <UCard
            class="h-full hover:ring-2 hover:ring-primary transition-all cursor-pointer group"
            @click="navigateToCourse(course.course_id)"
          >
            <!-- Course Image -->
            <div
              class="relative h-40 mb-4 rounded-lg overflow-hidden bg-elevated group-hover:brightness-110 transition-all"
            >
              <img
                v-if="course.image_url"
                :src="course.image_url"
                :alt="course.title"
                class="w-full h-full object-cover"
              />
              <div v-else class="w-full h-full flex items-center justify-center">
                <UIcon name="i-lucide-image" class="size-12 text-muted" />
              </div>

              <!-- Badge -->
              <div class="absolute top-3 right-3 flex gap-2">
                <UBadge
                  :label="course.level"
                  :color="getLevelColor(course.level)"
                  variant="solid"
                />
                <UBadge 
                  v-if="course.is_completed" 
                  label="Completed" 
                  color="primary" 
                  variant="solid" 
                />
              </div>
            </div>

            <!-- Content -->
            <div class="space-y-4">
              <div>
                <h3 class="font-semibold text-highlighted line-clamp-2 mb-1">
                  {{ course.title }}
                </h3>
                <p class="text-sm text-muted line-clamp-2">
                  {{ course.description }}
                </p>
              </div>

              <!-- Progress -->
              <div class="space-y-2">
                <div class="flex items-center justify-between text-sm">
                  <span class="text-muted">Progress</span>
                  <span class="font-semibold text-highlighted">{{ course.progress_percentage }}%</span>
                </div>
                <UProgress
                  :value="course.progress_percentage"
                  :color="getProgressColor(course.progress_percentage)"
                />
                <p class="text-xs text-muted">
                  {{ course.completed_lessons }} / {{ course.total_lessons }} lessons completed
                </p>
              </div>

              <!-- Meta -->
              <div class="flex items-center justify-between pt-2 border-t border-default">
                <div class="flex items-center gap-1 text-xs text-muted">
                  <UIcon name="i-lucide-globe" class="size-4" />
                  {{ course.language }}
                </div>
                <UButton
                  icon="i-lucide-arrow-right"
                  variant="ghost"
                  color="primary"
                  size="sm"
                  :label="course.is_completed ? 'Review' : 'Continue'"
                  @click.stop="navigateToCourse(course.course_id)"
                />
              </div>
            </div>
          </UCard>
        </div>
      </div>
    </UContainer>
  </div>
</template>