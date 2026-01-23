<script setup lang="ts">
import { UseGetShopCourse } from "~/composables/shop/useGetShopCourse";

definePageMeta({
  title: "Shop",
});

useSeoMeta({
  title: "Shop - TrioLingo",
  description: "Explore and enroll in a variety of language courses.",
});

const toast = useToast();
const {
  courses: apiResponse,
  pending: isLoading,
  error: fetchError,
  refresh: getShopCourses,
} = UseGetShopCourse();

// Extract courses from API response
const courses = computed(() => {
  if (!apiResponse.value) return [];
  return apiResponse.value.status ? apiResponse.value.data : [];
});

// Error handling
const error = computed(() => {
  if (fetchError.value) return "Failed to load courses. Please try again.";
  if (apiResponse.value && !apiResponse.value.status) {
    return apiResponse.value.message || "Failed to load courses";
  }
  return null;
});

// Filter state
const searchQuery = ref("");
const selectedLevel = ref<"all" | "beginner" | "intermediate" | "advanced">(
  "all",
);
const selectedLanguage = ref<"all" | string>("all");

// Sorting
const sortBy = ref<"popularity" | "newest" | "price_asc" | "price_desc">(
  "popularity",
);

// Filter and sort courses
const filteredCourses = computed(() => {
  let filtered = courses.value;

  // Filter by level
  if (selectedLevel.value !== "all") {
    filtered = filtered.filter((c) => c.level === selectedLevel.value);
  }

  // Filter by language
  if (selectedLanguage.value !== "all") {
    filtered = filtered.filter((c) => c.language === selectedLanguage.value);
  }

  // Filter by search
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase();
    filtered = filtered.filter(
      (c) =>
        c.title.toLowerCase().includes(query) ||
        c.description.toLowerCase().includes(query) ||
        c.language.toLowerCase().includes(query),
    );
  }

  // Sort
  switch (sortBy.value) {
    case "popularity":
      return [...filtered].sort((a, b) => b.order - a.order);
    case "newest":
      return [...filtered].sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
      );
    case "price_asc":
      return [...filtered].sort(
        (a, b) => (a.pricing?.price || 0) - (b.pricing?.price || 0),
      );
    case "price_desc":
      return [...filtered].sort(
        (a, b) => (b.pricing?.price || 0) - (a.pricing?.price || 0),
      );
    default:
      return filtered;
  }
});

// Get unique languages for filter
const availableLanguages = computed(() => {
  const languages = new Set(courses.value.map((c) => c.language));
  return [
    { value: "all", label: "All Languages" },
    ...Array.from(languages).map((lang) => ({ value: lang, label: lang })),
  ];
});

// Statistics
const stats = computed(() => ({
  totalCourses: courses.value.length,
  freeCourses: courses.value.filter((c) => c.pricing?.is_free).length,
  languages: new Set(courses.value.map((c) => c.language)).size,
  averagePrice:
    courses.value.length > 0
      ? Math.round(
          courses.value.reduce(
            (sum, c) =>
              sum +
              (c.pricing?.is_free
                ? 0
                : c.pricing?.discount_price || c.pricing?.price || 0),
            0,
          ) / courses.value.filter((c) => !c.pricing?.is_free).length || 1,
        )
      : 0,
}));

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

// Navigate to course detail
const navigateToCourse = (courseId: number) => {
  navigateTo(`/courses/${courseId}`);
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

// Initialize
onMounted(async () => {
  await getShopCourses();
});
</script>

<template>
  <div class="min-h-screen bg-default">
    <SkeletonLoaderShopCourseSekeleton v-if="isLoading" />
    <div v-else>
      <!-- Header -->
      <div
        class="bg-gradient-to-br from-primary/10 via-secondary/5 to-background border-b border-default"
      >
        <UContainer class="py-12 lg:py-16">
          <div class="space-y-6">
            <div class="space-y-2">
              <div class="flex items-center gap-3">
                <UIcon
                  name="i-lucide-shopping-bag"
                  class="size-12 text-primary"
                />
                <h1 class="text-4xl lg:text-5xl font-bold text-highlighted">
                  Course Shop
                </h1>
              </div>
              <p class="text-lg text-muted max-w-2xl">
                Discover and enroll in a variety of language courses to start
                your learning journey today.
              </p>
            </div>

            <!-- Stats Cards -->
            <div class="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <UCard class="text-center">
                <div class="space-y-2">
                  <div class="flex justify-center">
                    <div class="p-3 rounded-full bg-primary/10">
                      <UIcon
                        name="i-lucide-book"
                        class="flex justify-center items-center size-6 text-primary"
                      />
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
                      <UIcon
                        name="i-lucide-gift"
                        class="flex justify-center items-center size-6 text-success"
                      />
                    </div>
                  </div>
                  <p class="text-2xl font-bold text-highlighted">
                    {{ stats.freeCourses }}
                  </p>
                  <p class="text-sm text-muted">Free Courses</p>
                </div>
              </UCard>

              <UCard class="text-center">
                <div class="space-y-2">
                  <div class="flex justify-center">
                    <div class="p-3 rounded-full bg-info/10">
                      <UIcon
                        name="i-lucide-globe"
                        class="flex justify-center items-center size-6 text-info"
                      />
                    </div>
                  </div>
                  <p class="text-2xl font-bold text-highlighted">
                    {{ stats.languages }}
                  </p>
                  <p class="text-sm text-muted">Languages</p>
                </div>
              </UCard>

              <UCard class="text-center">
                <div class="space-y-2">
                  <div class="flex justify-center">
                    <div class="p-3 rounded-full bg-warning/10">
                      <UIcon
                        name="i-lucide-dollar-sign"
                        class="flex justify-center items-center size-6 text-warning"
                      />
                    </div>
                  </div>
                  <p class="text-2xl font-bold text-highlighted">
                    ${{ stats.averagePrice }}
                  </p>
                  <p class="text-sm text-muted">Avg Price</p>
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
                placeholder="Search courses by name, description, or language..."
                size="lg"
              />
            </div>

            <!-- Sort -->
            <USelect
              v-model="sortBy"
              :items="[
                { value: 'popularity', label: 'Sort by Popularity' },
                { value: 'newest', label: 'Newest First' },
                { value: 'price_asc', label: 'Price: Low to High' },
                { value: 'price_desc', label: 'Price: High to Low' },
              ]"
              size="lg"
              class="w-full lg:w-64"
            />
          </div>

          <!-- Filters -->
          <div class="flex flex-col sm:flex-row gap-4">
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
            <USelect
              v-model="selectedLanguage"
              :items="availableLanguages"
              placeholder="Filter by Language"
              size="lg"
              class="w-full sm:w-48"
            />
          </div>
        </div>

        <!-- Empty State -->
        <div v-if="courses.length === 0">
          <UCard class="text-center p-12">
            <UIcon
              name="i-lucide-shopping-bag"
              class="size-16 text-muted mx-auto mb-4"
            />
            <h3 class="text-xl font-semibold text-highlighted mb-2">
              No courses available
            </h3>
            <p class="text-muted mb-6">
              Check back soon for new courses! We're constantly adding new
              content.
            </p>
            <UButton
              label="Refresh"
              icon="i-lucide-refresh-cw"
              @click="getShopCourses()"
            />
          </UCard>
        </div>

        <!-- No Results -->
        <div v-else-if="filteredCourses.length === 0" class="text-center py-12">
          <UIcon
            name="i-lucide-search"
            class="size-12 text-muted mx-auto mb-4"
          />
          <p class="text-muted mb-4">
            No courses match your search or filter criteria
          </p>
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
        <div
          v-else
          class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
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
                <div
                  v-else
                  class="w-full h-full flex items-center justify-center"
                >
                  <UIcon name="i-lucide-book-open" class="size-12 text-muted" />
                </div>

                <!-- Badges -->
                <div class="absolute top-3 right-3 flex flex-col gap-2">
                  <UBadge
                    :label="course.level"
                    :color="getLevelColor(course.level)"
                    variant="solid"
                  />
                  <UBadge
                    v-if="course.pricing?.is_free"
                    label="Free"
                    color="success"
                    variant="solid"
                  />
                  <UBadge
                    v-else-if="course.pricing?.discount_price"
                    label="Sale"
                    color="error"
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
                <div>
                  <h3
                    class="font-semibold text-lg text-highlighted line-clamp-2 mb-2"
                  >
                    {{ course.title }}
                  </h3>
                  <p class="text-sm text-muted line-clamp-2 mb-3">
                    {{ course.description }}
                  </p>

                  <!-- Language -->
                  <div class="flex items-center gap-2 text-xs text-muted mb-2">
                    <UIcon name="i-lucide-globe" class="size-4" />
                    <span>{{ course.language }}</span>
                  </div>

                  <!-- Topics -->
                  <div
                    v-if="course.topics && course.topics.length > 0"
                    class="flex flex-wrap gap-1"
                  >
                    <UBadge
                      v-for="(topic, index) in course.topics.slice(0, 3)"
                      :key="index"
                      :label="topic"
                      variant="soft"
                      color="neutral"
                      size="sm"
                    />
                    <UBadge
                      v-if="course.topics.length > 3"
                      :label="`+${course.topics.length - 3}`"
                      variant="soft"
                      color="neutral"
                      size="sm"
                    />
                  </div>
                </div>

                <!-- Price and Action -->
                <div
                  class="flex items-center justify-between pt-4 border-t border-default"
                >
                  <div class="flex flex-col">
                    <div
                      v-if="course.pricing?.is_free"
                      class="text-lg font-bold text-success"
                    >
                      Free
                    </div>
                    <div
                      v-else-if="course.pricing?.discount_price"
                      class="flex items-center gap-2"
                    >
                      <span class="text-lg font-bold text-primary">
                        ${{ course.pricing?.discount_price }}
                      </span>
                      <span class="text-sm text-muted line-through">
                        ${{ course.pricing?.price }}
                      </span>
                    </div>
                    <div v-else class="text-lg font-bold text-primary">
                      ${{ course.pricing?.price || 0 }}
                    </div>
                  </div>
                  <UButton
                    v-if="course.is_enrolled"
                    icon="i-lucide-play-circle"
                    color="success"
                    size="sm"
                    label="Continue"
                    @click.stop="navigateTo(`/learning/${course.course_id}`)"
                  />
                  <UButton
                    v-else
                    icon="i-lucide-arrow-right"
                    color="primary"
                    size="sm"
                    label="View Details"
                    @click.stop="navigateToCourse(course.course_id)"
                  />
                </div>
              </div>
            </UCard>
          </div>
        </div>
      </UContainer>
    </div>
  </div>
</template>

<style scoped></style>
