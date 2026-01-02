<!-- pages/explore.vue -->
<script setup lang="ts">
import type { Course } from "~~/types/course";

// Meta tags
definePageMeta({
  title: "Explore Courses",
});

useSeoMeta({
  title: "Explore Courses - TrioLingo",
  description: "Discover programming courses across different languages and skill levels",
});

// Composables
const { searchCourses } = useCourseSearch();
const toast = useToast();

// State
const selectedLevel = ref<string>("all");
const selectedLanguage = ref<string>("all");
const searchQuery = ref("");
const courses = ref<Course[]>([]);
const isLoading = ref(true);

// Filter options
const levels = [
  { label: "All Levels", value: "all" },
  { label: "Beginner", value: "beginner" },
  { label: "Intermediate", value: "intermediate" },
  { label: "Advanced", value: "advanced" },
];

const languages = ref([
  { label: "All Languages", value: "all" },
  { label: "JavaScript", value: "javascript" },
  { label: "Python", value: "python" },
  { label: "TypeScript", value: "typescript" },
  { label: "Java", value: "java" },
  { label: "Go", value: "go" },
]);

// Tabs for course categories
const categories = [
  { label: "All Courses", value: "all", icon: "i-lucide-book-open" },
  { label: "Popular", value: "popular", icon: "i-lucide-trending-up" },
  { label: "New", value: "new", icon: "i-lucide-sparkles" },
  { label: "My Courses", value: "my-courses", icon: "i-lucide-bookmark" },
];

const activeCategory = ref("all");

// Filtered courses
const filteredCourses = computed(() => {
  return courses.value.filter((course:any) => {
    const matchesLevel =
      selectedLevel.value === "all" || course.level === selectedLevel.value;
    const matchesLanguage =
      selectedLanguage.value === "all" ||
      course.language.toLowerCase() === selectedLanguage.value.toLowerCase();
    const matchesSearch =
      !searchQuery.value ||
      course.title.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
      course.description.toLowerCase().includes(searchQuery.value.toLowerCase());

    return matchesLevel && matchesLanguage && matchesSearch;
  });
});

// Mock data - Replace with your API call
const fetchCourses = async () => {
  isLoading.value = true;
  
  try {
    // Replace with your actual API call
    // const response = await $fetch('/api/courses');
    
    // Mock data for demonstration
    courses.value = [
      {
        course_id: 1,
        title: "JavaScript Fundamentals",
        description: "Learn the basics of JavaScript programming from scratch",
        level: "beginner",
        topics: ["Variables", "Functions", "DOM", "Events"],
        video_url: "https://example.com/video1.mp4",
        image_url: "https://images.unsplash.com/photo-1627398242454-45a1465c2479?w=500",
        language: "JavaScript",
        order: 1,
        created_at: "2024-01-15",
      },
      {
        course_id: 2,
        title: "Advanced TypeScript",
        description: "Master TypeScript with advanced patterns and best practices",
        level: "advanced",
        topics: ["Generics", "Decorators", "Types", "Modules"],
        video_url: "https://example.com/video2.mp4",
        image_url: "https://images.unsplash.com/photo-1516116216624-53e697fedbea?w=500",
        language: "TypeScript",
        order: 2,
        created_at: "2024-01-20",
      },
      {
        course_id: 3,
        title: "Python for Data Science",
        description: "Introduction to Python programming for data analysis",
        level: "intermediate",
        topics: ["Pandas", "NumPy", "Matplotlib", "Scikit-learn"],
        video_url: "https://example.com/video3.mp4",
        image_url: "https://images.unsplash.com/photo-1526379095098-d400fd0bf935?w=500",
        language: "Python",
        order: 3,
        created_at: "2024-01-25",
      },
      {
        course_id: 4,
        title: "React Hooks Deep Dive",
        description: "Master React Hooks and modern React patterns",
        level: "intermediate",
        topics: ["useState", "useEffect", "Custom Hooks", "Context"],
        video_url: "https://example.com/video4.mp4",
        image_url: "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=500",
        language: "JavaScript",
        order: 4,
        created_at: "2024-02-01",
      },
      {
        course_id: 5,
        title: "Go Concurrency Patterns",
        description: "Learn concurrent programming patterns in Go",
        level: "advanced",
        topics: ["Goroutines", "Channels", "Select", "Patterns"],
        video_url: "https://example.com/video5.mp4",
        image_url: "https://images.unsplash.com/photo-1607799279861-4dd421887fb3?w=500",
        language: "Go",
        order: 5,
        created_at: "2024-02-05",
      },
      {
        course_id: 6,
        title: "Java Spring Boot Basics",
        description: "Build RESTful APIs with Spring Boot",
        level: "beginner",
        topics: ["Spring Boot", "REST API", "JPA", "Security"],
        video_url: "https://example.com/video6.mp4",
        image_url: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=500",
        language: "Java",
        order: 6,
        created_at: "2024-02-10",
      },
    ];
  } catch (error) {
    toast.add({
      title: "Error",
      description: "Failed to fetch courses",
      color: "error",
    });
  } finally {
    isLoading.value = false;
  }
};

// composables/useDebounceFn.ts (if not using VueUse)
// export function useDebounceFn<T extends (...args: any[]) => any>(
//   fn: T,
//   delay: number = 300
// ): (...args: Parameters<T>) => void {
//   let timeoutId: NodeJS.Timeout;

//   return (...args: Parameters<T>) => {
//     clearTimeout(timeoutId);
//     timeoutId = setTimeout(() => fn(...args), delay);
//   };
// }


// // Search courses
// const handleSearch = useDebounceFn(async (term: string) => {
//   if (!term || term.length < 2) return;
  
//   isLoading.value = true;
//   const response = await searchCourses(term);
  
//   if (response.status && response.data) {
//     courses.value = response.data;
//   }
//   isLoading.value = false;
// }, 300);

// watch(searchQuery, (newValue) => {
//   if (newValue && newValue.length >= 2) {
//     handleSearch(newValue);
//   } else if (!newValue) {
//     fetchCourses();
//   }
// });

// Get level badge color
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

// Initialize
onMounted(() => {
  fetchCourses();
});
</script>

<template>
  <div class="min-h-screen bg-default">
    <!-- Hero Section -->
    <div class="bg-linear-to-br from-primary/10 via-secondary/5 to-background border-b border-default">
      <UContainer class="py-12 lg:py-16">
        <div class="flex flex-col gap-6">
          <div class="space-y-4">
            <h1 class="text-4xl lg:text-5xl font-bold text-highlighted">
              Explore Courses
            </h1>
            <p class="text-lg text-muted max-w-2xl">
              Discover our collection of programming courses designed to take you from beginner to expert.
            </p>
          </div>

          <!-- Search Bar -->
          <div class="max-w-2xl">
            <UInput
              v-model="searchQuery"
              icon="i-lucide-search"
              size="lg"
              placeholder="Search courses..."
              :loading="isLoading"
            />
          </div>

          <!-- Quick Stats -->
          <div class="flex flex-wrap gap-6 pt-4">
            <div class="flex items-center gap-2">
              <UIcon name="i-lucide-book-open" class="size-5 text-primary" />
              <span class="text-sm text-muted">
                <span class="font-semibold text-highlighted">{{ courses.length }}</span> Courses
              </span>
            </div>
            <div class="flex items-center gap-2">
              <UIcon name="i-lucide-users" class="size-5 text-primary" />
              <span class="text-sm text-muted">
                <span class="font-semibold text-highlighted">10k+</span> Students
              </span>
            </div>
            <div class="flex items-center gap-2">
              <UIcon name="i-lucide-star" class="size-5 text-primary" />
              <span class="text-sm text-muted">
                <span class="font-semibold text-highlighted">4.8</span> Average Rating
              </span>
            </div>
          </div>
        </div>
      </UContainer>
    </div>

    <!-- Main Content -->
    <UContainer class="py-8">
      <!-- Categories Tabs -->
      <UTabs
        v-model="activeCategory"
        :items="categories"
        :content="false"
        class="mb-8"
      />

      <!-- Filters -->
      <div class="flex flex-col lg:flex-row gap-4 mb-8">
        <div class="flex flex-col sm:flex-row gap-4 flex-1">
          <USelectMenu
            v-model="selectedLevel"
            :items="levels"
            value-key="value"
            placeholder="Select Level"
            icon="i-lucide-signal"
            class="flex-1 sm:w-48"
          />
          
          <USelectMenu
            v-model="selectedLanguage"
            :items="languages"
            value-key="value"
            placeholder="Select Language"
            icon="i-lucide-code"
            class="flex-1 sm:w-48"
          />
        </div>

        <div class="flex items-center gap-2">
          <UBadge variant="soft" color="neutral" class="hidden sm:inline-flex">
            {{ filteredCourses.length }} courses
          </UBadge>
        </div>
      </div>

      <!-- Loading State -->
      <div v-if="isLoading" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <USkeleton v-for="i in 6" :key="i" class="h-96 rounded-lg" />
      </div>

      <!-- Empty State -->
      <UEmpty
        v-else-if="filteredCourses.length === 0"
        icon="i-lucide-search-x"
        title="No courses found"
        description="Try adjusting your filters or search query"
        class="py-12"
      >
        <template #actions>
          <UButton
            label="Clear filters"
            variant="soft"
            @click="() => {
              selectedLevel = 'all';
              selectedLanguage = 'all';
              searchQuery = '';
            }"
          />
        </template>
      </UEmpty>

      <!-- Course Grid -->
      <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <UCard
          v-for="course in filteredCourses"
          :key="course.course_id"
          class="group cursor-pointer hover:ring-2 hover:ring-primary transition-all duration-200"
          @click="navigateTo(`/learn/course/${course.course_id}`)"
        >
          <!-- Course Image -->
          <div class="relative aspect-video mb-4 rounded-lg overflow-hidden bg-elevated">
            <img
              :src="course.image_url"
              :alt="course.title"
              class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
            <div class="absolute top-3 left-3">
              <UBadge
                :label="course.level"
                :color="getLevelColor(course.level)"
                variant="solid"
                class="capitalize"
              />
            </div>
          </div>

          <!-- Course Info -->
          <div class="space-y-3">
            <div class="flex items-start justify-between gap-2">
              <h3 class="text-lg font-semibold text-highlighted line-clamp-2 group-hover:text-primary transition-colors">
                {{ course.title }}
              </h3>
            </div>

            <p class="text-sm text-muted line-clamp-2">
              {{ course.description }}
            </p>

            <!-- Language Badge -->
            <div class="flex items-center gap-2">
              <UBadge
                :label="course.language"
                variant="soft"
                color="neutral"
                size="sm"
                icon="i-lucide-code"
              />
            </div>

            <!-- Topics -->
            <div class="flex flex-wrap gap-2">
              <UBadge
                v-for="topic in course.topics.slice(0, 3)"
                :key="topic"
                :label="topic"
                variant="outline"
                color="neutral"
                size="sm"
              />
              <UBadge
                v-if="course.topics.length > 3"
                :label="`+${course.topics.length - 3}`"
                variant="outline"
                color="neutral"
                size="sm"
              />
            </div>
          </div>

          <!-- Card Footer -->
          <template #footer>
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-2 text-sm text-muted">
                <UIcon name="i-lucide-clock" class="size-4" />
                <span>{{ course.topics.length }} lessons</span>
              </div>

              <UButton
                icon="i-lucide-arrow-right"
                variant="ghost"
                color="primary"
                size="sm"
                trailing
              >
                Start Learning
              </UButton>
            </div>
          </template>
        </UCard>
      </div>

      <!-- Load More (Optional) -->
      <div v-if="!isLoading && filteredCourses.length > 0" class="flex justify-center mt-12">
        <UButton
          label="Load More Courses"
          variant="soft"
          color="neutral"
          icon="i-lucide-refresh-cw"
          size="lg"
        />
      </div>
    </UContainer>
  </div>
</template>
