<script setup lang="ts">
import { useCourseSearch } from "~/composables/useCourseSearch";
import type { ApiResponse } from "~~/types/ApiResponse";

definePageMeta({
  title: "Courses",
});

useSeoMeta({
  title: "All Courses",
  description: "Browse and enroll in courses to start your learning journey",
});

const toast = useToast();
const route = useRoute();
const router = useRouter();

// Use the course search composable
const {
  courses,
  isLoading,
  error,
  searchQuery,
  selectedLevel,
  selectedLanguage,
  sortBy,
  availableLanguages,
  filteredCourses,
  stats,
  searchCourses,
} = useCourseSearch();

// Enrollment state
const enrollingCourseId = ref<number | null>(null);

// Get level color
const getLevelColor = (level: string) => {
  switch (level) {
    case "beginner":
      return "success";
    case "intermediate":
      return "warning";
    case "advanced":
      return "error";
    default:
      return "neutral";
  }
};

// Navigate to course details
const viewCourseDetails = (courseId: number) => {
  navigateTo(`/courses/${courseId}`);
};

// Enroll in course
const enrollInCourse = async (courseId: number) => {
  try {
    enrollingCourseId.value = courseId;

    const response = await $fetch<ApiResponse<any>>(
      `/enrollments/${courseId}`,
      {
        method: "POST",
      },
    );

    if (response.status) {
      toast.add({
        title: "Success!",
        description: "You have been enrolled in this course",
        color: "success",
      });

      // Redirect to learning page
      setTimeout(() => {
        navigateTo(`/learning/${courseId}`);
      }, 1000);
    }
  } catch (error: any) {
    toast.add({
      title: "Error",
      description: error.message || "Failed to enroll in course",
      color: "error",
    });
  } finally {
    enrollingCourseId.value = null;
  }
};

// Watch for errors
watch(error, (newError) => {
  if (newError) {
    toast.add({
      title: "Error",
      description: newError,
      color: "error",
    });
  }
});

// Initialize - check if there are query params from URL
onMounted(() => {
  const urlQuery = route.query.q as string;
  const urlLevel = route.query.level as string;
  const urlLanguage = route.query.language as string;

  if (urlQuery) searchQuery.value = urlQuery;
  if (urlLevel) selectedLevel.value = urlLevel as any;
  if (urlLanguage) selectedLanguage.value = urlLanguage;

  searchCourses();
});

// Update URL when filters change
watch([searchQuery, selectedLevel, selectedLanguage], () => {
  const query: any = {};
  if (searchQuery.value) query.q = searchQuery.value;
  if (selectedLevel.value !== "all") query.level = selectedLevel.value;
  if (selectedLanguage.value !== "all") query.language = selectedLanguage.value;

  router.replace({ query });
});
</script>

<template>
  <div class="min-h-screen bg-default">
    <!-- Header -->
    <div
      class="bg-gradient-to-br from-primary/10 via-secondary/5 to-background border-b border-default"
    >
      <UContainer class="py-12 lg:py-16">
        <div class="space-y-6">
          <div class="space-y-2">
            <div class="flex items-center gap-3">
              <UIcon
                name="i-lucide-graduation-cap"
                class="size-12 text-primary"
              />
              <h1 class="text-4xl lg:text-5xl font-bold text-highlighted">
                All Courses
              </h1>
            </div>
            <p class="text-lg text-muted max-w-2xl">
              Explore our comprehensive collection of courses and start your
              learning journey
            </p>
          </div>

          <!-- Stats Cards -->
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <UCard class="text-center">
              <div class="space-y-2">
                <div class="flex justify-center">
                  <div class="p-3 rounded-full bg-primary/10">
                    <UIcon name="i-lucide-book" class="size-6 text-primary" />
                  </div>
                </div>
                <p class="text-2xl font-bold text-highlighted">
                  {{ stats.totalCourses }}
                </p>
                <p class="text-sm text-muted">Total Courses</p>
              </div>
            </UCard>

            <UCard class="text-center">
              <div class="space-y-2">
                <div class="flex justify-center">
                  <div class="p-3 rounded-full bg-success/10">
                    <UIcon name="i-lucide-signal" class="size-6 text-success" />
                  </div>
                </div>
                <p class="text-2xl font-bold text-highlighted">
                  {{ stats.beginnerCourses }}
                </p>
                <p class="text-sm text-muted">Beginner</p>
              </div>
            </UCard>

            <UCard class="text-center">
              <div class="space-y-2">
                <div class="flex justify-center">
                  <div class="p-3 rounded-full bg-warning/10">
                    <UIcon
                      name="i-lucide-trending-up"
                      class="size-6 text-warning"
                    />
                  </div>
                </div>
                <p class="text-2xl font-bold text-highlighted">
                  {{ stats.intermediateCourses }}
                </p>
                <p class="text-sm text-muted">Intermediate</p>
              </div>
            </UCard>

            <UCard class="text-center">
              <div class="space-y-2">
                <div class="flex justify-center">
                  <div class="p-3 rounded-full bg-error/10">
                    <UIcon name="i-lucide-zap" class="size-6 text-error" />
                  </div>
                </div>
                <p class="text-2xl font-bold text-highlighted">
                  {{ stats.advancedCourses }}
                </p>
                <p class="text-sm text-muted">Advanced</p>
              </div>
            </UCard>
          </div>
        </div>
      </UContainer>
    </div>

    <!-- Main Content -->
    <UContainer class="py-8">
      <!-- Filters -->
      <div class="space-y-4 mb-8">
        <!-- Search and Sort -->
        <div class="flex flex-col lg:flex-row gap-4">
          <div class="flex-1">
            <UInput
              v-model="searchQuery"
              icon="i-lucide-search"
              placeholder="Search courses..."
              size="lg"
            />
          </div>

          <USelect
            v-model="sortBy"
            :items="[
              { value: 'newest', label: 'Newest First' },
              { value: 'oldest', label: 'Oldest First' },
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

        <!-- Language Filter -->
        <div class="flex flex-wrap gap-2">
          <UButton
            label="All Languages"
            :variant="selectedLanguage === 'all' ? 'solid' : 'outline'"
            :color="selectedLanguage === 'all' ? 'primary' : 'neutral'"
            @click="selectedLanguage = 'all'"
          />
          <UButton
            v-for="language in availableLanguages"
            :key="language"
            :label="language"
            :variant="selectedLanguage === language ? 'solid' : 'outline'"
            :color="selectedLanguage === language ? 'primary' : 'neutral'"
            @click="selectedLanguage = language"
          />
        </div>
      </div>

      <!-- Loading State -->
      <div
        v-if="isLoading"
        class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
      >
        <div
          v-for="i in 6"
          :key="i"
          class="h-96 rounded-lg bg-elevated animate-pulse"
        />
      </div>

      <!-- Empty State -->
      <div v-else-if="courses.length === 0">
        <UCard class="text-center p-12">
          <UIcon
            name="i-lucide-inbox"
            class="size-16 text-muted mx-auto mb-4"
          />
          <h3 class="text-xl font-semibold text-highlighted mb-2">
            No courses available
          </h3>
          <p class="text-muted">Check back later for new courses</p>
        </UCard>
      </div>

      <!-- No Results -->
      <div v-else-if="filteredCourses.length === 0" class="text-center py-12">
        <UIcon name="i-lucide-search" class="size-12 text-muted mx-auto mb-4" />
        <p class="text-muted mb-4">No courses match your search criteria</p>
        <UButton
          label="Clear Filters"
          variant="outline"
          @click="
            () => {
              searchQuery = '';
              selectedLevel = 'all';
              selectedLanguage = 'all';
            }
          "
        />
      </div>

      <!-- Courses Grid -->
      <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div v-for="course in filteredCourses" :key="course.course_id">
          <UCard
            class="h-full hover:ring-2 hover:ring-primary transition-all group"
          >
            <!-- Course Image -->
            <div
              class="relative h-48 mb-4 rounded-lg overflow-hidden bg-elevated group-hover:brightness-110 transition-all cursor-pointer"
              @click="viewCourseDetails(course.course_id)"
            >
              <img
                v-if="course.image_url"
                :src="course.image_url"
                :alt="course.title"
                class="w-full h-full object-cover"
              />
              <div
                v-else
                class="w-full h-full flex items-center justify-center"
              >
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
                  v-if="course.is_enrolled"
                  label="Enrolled"
                  color="primary"
                  variant="solid"
                />
              </div>
            </div>

            <!-- Content -->
            <div class="space-y-4">
              <div
                class="cursor-pointer"
                @click="viewCourseDetails(course.course_id)"
              >
                <h3
                  class="font-semibold text-highlighted line-clamp-2 mb-1 group-hover:text-primary transition-colors"
                >
                  {{ course.title }}
                </h3>
                <p class="text-sm text-muted line-clamp-3">
                  {{ course.description }}
                </p>
              </div>

              <!-- Course Info -->
              <div class="flex items-center gap-4 text-xs text-muted">
                <div class="flex items-center gap-1">
                  <UIcon name="i-lucide-globe" class="size-4" />
                  {{ course.language }}
                </div>
                <div
                  v-if="course.average_rating"
                  class="flex items-center gap-1"
                >
                  <UIcon name="i-lucide-star" class="size-4 text-warning" />
                  {{ course.average_rating.toFixed(1) }}
                </div>
              </div>

              <!-- Price -->
              <div class="pt-2 border-t border-default">
                <div
                  v-if="course.pricing?.is_free"
                  class="text-success font-semibold"
                >
                  Free
                </div>
                <div
                  v-else-if="course.pricing"
                  class="flex items-baseline gap-2"
                >
                  <span class="text-xl font-bold text-highlighted">
                    ${{ course.pricing.discount_price || course.pricing.price }}
                  </span>
                  <span
                    v-if="course.pricing.discount_price"
                    class="text-sm text-muted line-through"
                  >
                    ${{ course.pricing.price }}
                  </span>
                </div>
              </div>

              <!-- Actions -->
              <div class="flex gap-2">
                <UButton
                  label="View Details"
                  variant="outline"
                  size="sm"
                  block
                  @click="viewCourseDetails(course.course_id)"
                />
                <UButton
                  v-if="course.is_enrolled"
                  label="Continue"
                  icon="i-lucide-arrow-right"
                  trailing
                  size="sm"
                  block
                  @click="navigateTo(`/learning/${course.course_id}`)"
                />
                <UButton
                  v-else
                  label="Enroll"
                  icon="i-lucide-bookmark-plus"
                  size="sm"
                  block
                  @click="viewCourseDetails(course.course_id)"
                />
              </div>
            </div>
          </UCard>
        </div>
      </div>
    </UContainer>
  </div>
</template>
