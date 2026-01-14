<script setup lang="ts">
import { useLearning } from '~/composables/learning/useLearning'
import type { CourseStructure, Section, Unit, LessonItem } from '~~/types/learning/learning'

const route = useRoute()
const courseId = computed(() => parseInt(route.params.courseId as string))

definePageMeta({
  title: 'Course Learning',
})

const toast = useToast()
const router = useRouter()
const {
  currentCourse,
  courseProgress,
  isLoading,
  error,
  getCourseStructure,
  getCourseProgress,
} = useLearning()

// UI State
const expandedSections = ref<Set<number>>(new Set())
const selectedLesson = ref<LessonItem | null>(null)

// Load course structure
const loadCourse = async () => {
  const structure = await getCourseStructure(courseId.value)
  if (structure) {
    // Auto-expand first section
    if (structure.sections.length > 0) {
      expandedSections.value.add(structure.sections[0]!.section_id)
    }
  }
}

// Load progress
const loadProgress = async () => {
  await getCourseProgress(courseId.value)
}

// Toggle section expansion
const toggleSection = (sectionId: number) => {
  if (expandedSections.value.has(sectionId)) {
    expandedSections.value.delete(sectionId)
  } else {
    expandedSections.value.add(sectionId)
  }
}

// Select lesson
const selectLesson = (lesson: LessonItem) => {
  selectedLesson.value = lesson
  navigateTo(`/learning/${courseId.value}/lesson/${lesson.lesson_id}`)
}

// Get progress color
const getProgressColor = (percentage: number) => {
  if (percentage === 100) return 'success'
  if (percentage >= 70) return 'warning'
  return 'primary'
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
onMounted(() => {
  loadCourse()
  loadProgress()
})
</script>

<template>
  <div class="min-h-screen bg-default">
    <SkeletonLoaderCourseStructureSkeleton v-if="isLoading" />
    <!-- Header with Progress -->
    <template v-else>
      <div class="bg-gradient-to-br from-primary/10 via-secondary/5 to-background border-b border-default">
        <UContainer class="py-8 lg:py-12">
          <div class="space-y-6">
            <!-- Back Button and Title -->
            <div class="space-y-4">
              <UButton icon="i-lucide-arrow-left" variant="ghost" color="neutral" to="/learning" />
              <div v-if="currentCourse" class="space-y-2">
                <h1 class="text-4xl lg:text-5xl font-bold text-highlighted">
                  {{ currentCourse.title }}
                </h1>
                <p class="text-lg text-muted">{{ currentCourse.description }}</p>
                <div class="flex gap-2">
                  <UBadge :label="currentCourse.level" :color="currentCourse.level === 'beginner'
                      ? 'success'
                      : currentCourse.level === 'intermediate'
                        ? 'warning'
                        : 'error'
                    " />
                </div>
              </div>
            </div>

            <!-- Progress Stats -->
            <div v-if="courseProgress" class="space-y-4">
              <div class="space-y-2">
                <div class="flex items-center justify-between">
                  <span class="text-muted">Course Progress</span>
                  <span class="font-semibold text-highlighted">{{ courseProgress.progress_percentage }}%</span>
                </div>
                <UProgress :value="courseProgress.progress_percentage"
                  :color="getProgressColor(courseProgress.progress_percentage)" />
              </div>

              <!-- Stats Cards -->
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <UCard class="text-center">
                  <div class="space-y-1">
                    <p class="text-2xl font-bold text-highlighted">
                      {{ courseProgress.completed_lessons }}/{{ courseProgress.total_lessons }}
                    </p>
                    <p class="text-sm text-muted">Lessons Completed</p>
                  </div>
                </UCard>

                <UCard class="text-center">
                  <div class="space-y-1">
                    <p class="text-2xl font-bold text-primary">{{ courseProgress.total_points }}</p>
                    <p class="text-sm text-muted">Points Earned</p>
                  </div>
                </UCard>

                <UCard class="text-center">
                  <div class="space-y-1">
                    <p :class="[
                      'text-2xl font-bold',
                      courseProgress.is_completed ? 'text-success' : 'text-highlighted',
                    ]">
                      {{ courseProgress.is_completed ? '✓ Completed' : 'In Progress' }}
                    </p>
                    <p class="text-sm text-muted">Status</p>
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
          <!-- Course Structure Sidebar -->
          <div class="lg:col-span-1">
            <div class="sticky top-4 space-y-2">
              <h3 class="font-semibold text-highlighted px-2">Course Content</h3>

              <!-- Course Sections -->
              <div v-if="currentCourse" class="space-y-2">
                <div v-for="(section, sectionIdx) in currentCourse.sections" :key="section.section_id">
                  <!-- Section Header -->
                  <button
                    class="w-full flex items-center justify-between p-3 rounded-lg hover:bg-elevated transition-colors text-left"
                    @click="toggleSection(section.section_id)">
                    <div class="flex items-center gap-2 flex-1 min-w-0">
                      <UIcon :name="expandedSections.has(section.section_id)
                          ? 'i-lucide-chevron-down'
                          : 'i-lucide-chevron-right'
                        " class="size-4 flex-shrink-0" />
                      <span class="font-medium text-highlighted truncate">
                        {{ sectionIdx + 1 }}. {{ section.title }}
                      </span>
                    </div>
                  </button>

                  <!-- Units and Lessons -->
                  <div v-if="expandedSections.has(section.section_id)" class="space-y-1 pl-2 border-l border-default">
                    <div v-for="unit in section.units" :key="unit.unit_id" class="space-y-1">
                      <!-- Unit -->
                      <div class="text-xs font-medium text-muted px-3 py-1 rounded"
                        :style="{ backgroundColor: unit.color + '20', color: unit.color }">
                        {{ unit.title }}
                      </div>

                      <!-- Lessons -->
                      <div v-for="lesson in unit.lessons" :key="lesson.lesson_id" class="space-y-1">
                        <button
                          class="w-full flex items-center gap-2 p-2 px-3 rounded-lg hover:bg-elevated transition-colors text-left text-sm group"
                          :class="{
                            'bg-primary/10': selectedLesson?.lesson_id === lesson.lesson_id,
                          }" @click="selectLesson(lesson)">
                          <!-- Completion Icon -->
                          <div class="flex-shrink-0">
                            <UIcon v-if="lesson.is_completed" name="i-lucide-check-circle"
                              class="size-4 text-success" />
                            <div v-else
                              class="size-4 rounded-full border-2 border-muted group-hover:border-highlighted" />
                          </div>

                          <!-- Lesson Title -->
                          <span class="flex-1 min-w-0 text-muted group-hover:text-highlighted truncate">
                            {{ lesson.title }}
                          </span>

                          <!-- Chest Icon -->
                          <UIcon v-if="lesson.chest_after" name="i-lucide-gift"
                            class="size-4 text-warning flex-shrink-0" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Main Content Area -->
          <div class="lg:col-span-3">
            <div v-if="!selectedLesson" class="text-center py-12">
              <UIcon name="i-lucide-book" class="size-16 text-muted mx-auto mb-4" />
              <h3 class="text-xl font-semibold text-highlighted mb-2">Select a Lesson</h3>
              <p class="text-muted">Choose a lesson from the sidebar to start learning</p>
            </div>

            <div v-else class="text-center py-12">
              <UIcon name="i-lucide-arrow-right" class="size-16 text-muted mx-auto mb-4 animate-bounce" />
              <h3 class="text-xl font-semibold text-highlighted mb-2">Loading Lesson...</h3>
              <p class="text-muted">{{ selectedLesson.title }}</p>
            </div>
          </div>
        </div>
      </UContainer>
    </template>
  </div>
</template>