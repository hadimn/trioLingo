<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import Typed from 'typed.js'
import { useAuth } from '~/composables/auth/useAuth'
import { usePopularPaths } from '~/composables/Home/usePopularPaths'
import { UseStats } from '~/composables/Home/useStats'
import { useAnimatedBackground } from '~/composables/useHeroBackgroundGsap'
import { UseLatestCourses } from '~/composables/Home/useLatestCourses'
import { UseSuggestedPaths } from '~/composables/Home/useSuggestedPaths'

definePageMeta({
  title: "Home Page",
})

useSeoMeta({
  title: "",
  description: "Master coding with interactive lessons, real-world projects, and a gamified learning experience. Start your programming journey today!",
  ogTitle: "Learn Programming Interactively - TrioLingo",
  ogDescription: "Master coding with interactive lessons, real-world projects, and a gamified learning experience. Start your programming journey today!",
  // ogImage: "/social-share-image.png", // Replace with your actual social share image
  // twitterCard: "summary_large_image",
  // twitterTitle: "Learn Programming Interactively - TrioLingo",
  // twitterDescription: "Master coding with interactive lessons, real-world projects, and a gamified learning experience. Start your programming journey today!",
  // twitterImage: "/social-share-image.png", // Replace with your actual social share image
})


const backgroundRef = ref<HTMLDivElement | null>(null)

// check if authenticated
const { isAuthenticated } = useAuth();

// text animation variables start
const staticText = "Master Programming Through"
const typedElement = ref(null)
let typedInstance: Typed | null = null
const strings = ['Watching', 'Listening', 'Practicing', 'Learning'];

onMounted(() => {
  if (typedElement.value) {
    typedInstance = new Typed(typedElement.value, {
      strings: strings,
      typeSpeed: 100,
      backSpeed: 70,
      loop: true,
      showCursor: true,
      cursorChar: '|',
    });
  }
})
// text animation variables end

// Initialize the composable with cursor trail enabled
const { initAnimations, destroyAnimations, trailElements } = useAnimatedBackground(backgroundRef, {
  particleCount: 200,
  lineCount: 45,
  orbCount: 20,
  shapeCount: 15,
  enableCursorTrail: true
})

const heroIcons = ref([
  { icon: 'i-lucide-code', label: 'Interactive Code' },
  { icon: 'i-lucide-trophy', label: 'Achievements' },
  { icon: 'i-lucide-target', label: 'Real Projects' },
  { icon: 'i-lucide-brain', label: 'Smart Learning' },
  { icon: 'i-lucide-users', label: 'Community' },
  { icon: 'i-lucide-trending-up', label: 'Track Progress' }
])

const features = ref([
  {
    icon: 'i-lucide-layers',
    title: 'Structured Curriculum',
    description: 'Learn through carefully crafted courses, sections, and units designed by industry experts',
    badge: 'Beginner to Advanced',
    badgeColor: 'success' as const,
  },
  {
    icon: 'i-lucide-code-2',
    title: 'Hands-On Practice',
    description: 'Write real code in every lesson with instant feedback and detailed explanations',
    badge: 'Interactive',
    badgeColor: 'info' as const,
  },
  {
    icon: 'i-lucide-award',
    title: 'Gamified Experience',
    description: 'Earn XP, unlock achievements, and compete with peers as you progress',
    badge: 'Motivating',
    badgeColor: 'warning' as const,
  },
  {
    icon: 'i-lucide-line-chart',
    title: 'Track Your Growth',
    description: 'Monitor your progress with detailed analytics and personalized recommendations',
    badge: 'Data-Driven',
    badgeColor: 'primary' as const,
  },
  {
    icon: 'i-lucide-book-open',
    title: 'Rich Resources',
    description: 'Access comprehensive documentation, video tutorials, and community discussions',
    badge: 'Complete',
    badgeColor: 'secondary' as const,
  },
  {
    icon: 'i-lucide-sparkles',
    title: 'AI-Powered Help',
    description: 'Get personalized hints and explanations powered by advanced AI technology',
    badge: 'Smart',
    badgeColor: 'error' as const,
  }
])

// Fetch popular paths using useFetch || start
const { getPopularPaths } = usePopularPaths();
const { data: popularPathsData, pending: loadingPaths, error: pathsError } = getPopularPaths();

// Computed property to extract the actual paths data
const learningPaths = computed(() => {
  if (popularPathsData.value?.status) {
    return popularPathsData.value.data;
  }
  return [];
});

const selectedLevel = ref<'all' | 'beginner' | 'intermediate' | 'advanced'>('all');
const filteredPaths = computed(() => {
  if (selectedLevel.value === 'all') {
    return learningPaths.value;
  }
  return learningPaths.value.filter(path => path.level === selectedLevel.value);
});
// Fetch popular paths using useFetch || end

// Fetch Stats using useFetch || start
const { getStats } = UseStats();
const { data: statsData, pending: loadingStats, error: statsError } = getStats();

// Computed property to extract the actual stats
const stats = computed(() => {
  if (statsData.value?.status) {
    const fetchedStats = statsData.value.data;
    return [
      // take into consideration all numbers, from 0 having nothing beside, thousands have k, millions have m and billions have B
      { icon: 'i-lucide-users', value: formatNumber(fetchedStats.active_learners), label: 'Active Learners' },
      { icon: 'i-lucide-book-open', value: formatNumber(fetchedStats.courses_available), label: 'Courses Available' },
      { icon: 'i-lucide-check-circle', value: formatNumber(fetchedStats.lessons_completed), label: 'Lessons Completed' },
      { icon: 'i-lucide-star', value: `4.6/5`, label: 'Average Rating' }
    ];
  }
});

const formatNumber = (num: number): string => {
  if (num >= 1000000000) {
    return (num / 1000000000).toFixed(1).replace(/\.0$/, '') + 'B+';
  }
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1).replace(/\.0$/, '') + 'M+';
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1).replace(/\.0$/, '') + 'K+';
  }
  return num.toString();
};
// Fetch Stats using useFetch || end

// =================================================
// latest courses section start
// =================================================

// Fetch latest courses || start
const { getLatestCourses } = UseLatestCourses();
const { data: latestCoursesData, pending: loadingLatestCourses, error: latestCoursesError } = getLatestCourses();

const latestCourses = computed(() => {
  if (latestCoursesData.value?.status) {
    return latestCoursesData.value.data;
  }
  return [];
});

// First latestCourse in a variable called LargeCardCourse
const LargeCardCourse = computed(() => {
  if (latestCoursesData.value?.status && latestCoursesData.value.data.length > 0) {
    return latestCoursesData.value.data[0];
  }
  return null;
});

// All other latestCourses in a variable called SmallCardCourses
const SmallCardCourses = computed(() => {
  if (latestCoursesData.value?.status && latestCoursesData.value.data.length > 1) {
    return latestCoursesData.value.data.slice(1, 3); // Take the next two courses
  }
  return [];
});

// Helper function to format enrollment numbers
const formatEnrollments = (count: number): string => {
  if (count >= 1000000) {
    return `${(count / 1000000).toFixed(1)}M`;
  }
  if (count >= 1000) {
    return `${(count / 1000).toFixed(1)}K`;
  }
  return count.toString();
};

// Helper function to format duration (assumes minutes)
const formatDuration = (minutes: number): string => {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;

  if (hours > 0 && mins > 0) {
    return `${hours}h ${mins}m`;
  } else if (hours > 0) {
    return `${hours}h`;
  } else {
    return `${mins}m`;
  }
};

// Helper function to get level color
const getLevelColor = (level: 'beginner' | 'intermediate' | 'advanced'): string => {
  const colors = {
    beginner: 'success',
    intermediate: 'warning',
    advanced: 'error'
  };
  return colors[level] || 'gray';
};

// Helper function to capitalize first letter
const capitalizeFirst = (str: string): string => {
  return str.charAt(0).toUpperCase() + str.slice(1);
};

// Calculate total hours for stats
const totalHours = computed(() => {
  if (latestCourses.value.length === 0) return 0;
  const totalMinutes = latestCourses.value.reduce((sum, course) => sum + course.total_duration, 0);
  return Math.round(totalMinutes / 60);
});

// Calculate total enrollments for stats
const totalEnrollments = computed(() => {
  if (latestCourses.value.length === 0) return '0';
  const total = latestCourses.value.reduce((sum, course) => sum + course.enrollments_count, 0);
  return formatEnrollments(total);
});

// =================================================
// latest courses section end
// =================================================

// =================================================
// Recommended courses section start
// =================================================

// Fetch the recommended courses
const { getSuggestedPaths } = UseSuggestedPaths();
const { data: suggestedCoursesData, pending: loadingSuggestedCourses, error: suggestedCoursesError } = getSuggestedPaths();

const suggestedCourses = computed(() => {
  if (suggestedCoursesData.value?.status) {
    return suggestedCoursesData.value.data;
  }
  return [];
});


// Helper function to get course icon based on topic
const getCourseIcon = (topic: string): string => {
  const topicLower = topic?.toLowerCase() || '';

  if (topicLower.includes('javascript') || topicLower.includes('js')) return 'i-lucide-terminal';
  if (topicLower.includes('design') || topicLower.includes('ui')) return 'i-lucide-figma';
  if (topicLower.includes('database') || topicLower.includes('sql')) return 'i-lucide-database';
  if (topicLower.includes('react') || topicLower.includes('vue')) return 'i-lucide-code-2';
  if (topicLower.includes('python')) return 'i-lucide-snake';
  if (topicLower.includes('data') || topicLower.includes('analytics')) return 'i-lucide-bar-chart-3';
  if (topicLower.includes('machine') || topicLower.includes('ai')) return 'i-lucide-brain';
  if (topicLower.includes('mobile') || topicLower.includes('app')) return 'i-lucide-smartphone';
  if (topicLower.includes('web')) return 'i-lucide-globe';
  if (topicLower.includes('security')) return 'i-lucide-shield';

  return 'i-lucide-book-open'; // Default icon
};

// Helper function to get icon background color
const getCourseIconBg = (level: 'beginner' | 'intermediate' | 'advanced'): string => {
  const backgrounds = {
    beginner: 'bg-success/20',
    intermediate: 'bg-warning/20',
    advanced: 'bg-error/20'
  };
  return backgrounds[level] || 'bg-primary/20';
};

// Helper function to get icon text color
const getCourseIconColor = (level: 'beginner' | 'intermediate' | 'advanced'): string => {
  const colors = {
    beginner: 'text-success',
    intermediate: 'text-warning',
    advanced: 'text-error'
  };
  return colors[level] || 'text-primary';
};

// Helper function to generate random progress (for demo purposes)
// Remove this and use actual progress data if available
const getRandomProgress = (): number | undefined => {
  const progressOptions = [25, 35, 50, 60, 75, 80, 90];
  return progressOptions[Math.floor(Math.random() * progressOptions.length)];
};

// =================================================
// Recommended courses section end
// =================================================


onMounted(() => {
  initAnimations()
})

onBeforeUnmount(() => {
  destroyAnimations()
})
</script>

<template>
  <div class="relative">
    <!-- Cursor Trail Overlay -->
    <div class="fixed inset-0 pointer-events-none z-50 overflow-hidden">
      <div
        v-for="element in trailElements"
        :key="element.id"
        :class="['cursor-trail-element', element.color]"
        :style="{
          left: `${element.x}px`,
          top: `${element.y}px`
        }"
      >
        {{ element.symbol }}
      </div>
    </div>

    <!-- Animated Background with GSAP -->
    <div ref="backgroundRef" class="absolute inset-0 -z-50 overflow-hidden pointer-events-none" />
    <!-- Hero Section -->
    <UPageHero
      description="Learn coding languages, frameworks, and computer science fundamentals through interactive lessons and real-world challenges. Build your skills one lesson at a time."
      orientation="vertical" :links="[
        { label: 'Start Learning', size: 'xl', color: 'primary', to: '/courses', icon: 'i-lucide-rocket' },
        { label: 'Explore Courses', size: 'xl', color: 'neutral', variant: 'outline', to: '/explore', icon: 'i-lucide-book-open' }
      ]" :ui="{
        container: 'py-12 sm:py-16 lg:py-20'
      }">
      <template #title>
        <span>{{ staticText }}</span><br>
        <span ref="typedElement"></span>
      </template>
      <template #headline>
        <UBadge color="primary" variant="subtle" size="lg" class="animate-pulse">
          <UIcon name="i-lucide-sparkles" class="mr-1" />
          New courses added weekly
        </UBadge>
      </template>

      <template #description>
        <div class="flex flex-wrap justify-center gap-4 mt-8">
          <div v-for="(item, index) in heroIcons" :key="index" class="flex items-center gap-2 text-sm text-muted">
            <UIcon :name="item.icon" class="text-lg text-primary" />
            <span>{{ item.label }}</span>
          </div>
        </div>
      </template>
    </UPageHero>

    <!-- Features Section -->
    <UContainer class="py-24">
      <div class="text-center mb-16">
        <UBadge color="primary" variant="soft" size="lg" class="mb-4">
          Why Triolingo?
        </UBadge>
        <h2 class="text-4xl font-bold text-highlighted mb-4">
          Learn Programming The Right Way
        </h2>
        <p class="text-lg text-muted max-w-2xl mx-auto">
          Structured learning paths designed to take you from beginner to expert
        </p>
      </div>

      <UPageGrid>
        <UCard v-for="(feature, index) in features" :key="index" variant="outline"
          class="hover:shadow-lg transition-all duration-300 hover:scale-105 cursor-pointer group">
          <div class="p-2">
            <div class="flex items-center gap-4 mb-4">
              <div
                class="flex justify-center items-center p-3 rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-colors">
                <UIcon :name="feature.icon" class="text-3xl text-primary" />
              </div>
              <UBadge :color="feature.badgeColor" variant="soft">
                {{ feature.badge }}
              </UBadge>
            </div>
            <h3 class="text-xl font-bold text-highlighted mb-2">{{ feature.title }}</h3>
            <p class="text-muted">{{ feature.description }}</p>
          </div>
        </UCard>
      </UPageGrid>
    </UContainer>

    <!-- Suggested courses section -->
    <UContainer class="py-12 sm:py-16 md:py-20 lg:py-24" v-if="isAuthenticated">
      <!-- Header Section -->
      <div class="text-center mb-8 sm:mb-12 lg:mb-16 px-4 sm:px-0">
        <h2 class="text-3xl sm:text-4xl lg:text-5xl font-bold text-highlighted mb-3 sm:mb-4">
          Suggested Courses for You
        </h2>
        <p class="text-base sm:text-lg text-muted max-w-2xl mx-auto">
          Based on your interests and learning goals
        </p>
      </div>

      <!-- Loading State -->
      <div v-if="loadingSuggestedCourses"
        class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
        <SkeletonLoaderCourseCardSkeleton v-for="i in 3" :key="i" />
      </div>

      <!-- Error State -->
      <template v-else-if="suggestedCoursesError">
        <UCard variant="soft" class="max-w-md mx-auto">
          <div class="text-center py-6 sm:py-8 px-4">
            <div
              class="inline-flex items-center justify-center w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-error/10 mb-3 sm:mb-4">
              <UIcon name="i-lucide-alert-circle" class="text-2xl sm:text-3xl text-error" />
            </div>
            <h3 class="text-base sm:text-lg font-semibold text-highlighted mb-2">
              Failed to Load Courses
            </h3>
            <p class="text-sm sm:text-base text-muted mb-4">
              We couldn't load the suggested courses. Please try again later.
            </p>
            <UButton color="error" variant="soft" size="md" class="w-full sm:w-auto">
              Try Again
            </UButton>
          </div>
        </UCard>
      </template>

      <!-- Courses Grid -->
      <template v-else-if="suggestedCourses.length > 0">
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
          <UCard v-for="course in suggestedCourses" :key="course.course_id"
            class="hover:shadow-xl transition-all duration-300 group cursor-pointer h-full flex flex-col">
            <template #header>
              <div class="flex items-start gap-3">
                <!-- Course Icon/Image -->
                <div v-if="course.image_url" class="shrink-0 w-10 h-10 sm:w-12 sm:h-12 rounded-lg overflow-hidden">
                  <img :src="course.image_url" :alt="course.title" class="w-full h-full object-cover" />
                </div>
                <div v-else class="shrink-0 w-10 h-10 sm:w-12 sm:h-12 rounded-lg flex items-center justify-center"
                  :class="getCourseIconBg(course.level)">
                  <UIcon :name="getCourseIcon(course.topics[0] as string)" class="text-xl sm:text-2xl"
                    :class="getCourseIconColor(course.level)" />
                </div>

                <!-- Course Title -->
                <div class="flex-1 min-w-0">
                  <h3
                    class="text-base sm:text-lg font-bold text-highlighted group-hover:text-primary transition-colors line-clamp-2">
                    {{ course.title }}
                  </h3>
                </div>
              </div>
            </template>

            <!-- Course Description -->
            <p class="text-sm sm:text-base text-muted mb-3 sm:mb-4 line-clamp-3">
              {{ course.description }}
            </p>

            <!-- Course Meta Info - Responsive Grid -->
            <div
              class="grid grid-cols-2 sm:flex sm:flex-wrap gap-x-3 gap-y-2 sm:gap-4 text-xs sm:text-sm text-muted mb-3 sm:mb-4">
              <div class="flex items-center gap-1.5">
                <UIcon name="i-lucide-signal" class="text-base sm:text-lg shrink-0" />
                <span class="capitalize truncate">{{ course.level }}</span>
              </div>
              <div class="flex items-center gap-1.5">
                <UIcon name="i-lucide-book-open" class="text-base sm:text-lg shrink-0" />
                <span class="truncate">{{ course.total_lessons }} lessons</span>
              </div>
              <div class="flex items-center gap-1.5">
                <UIcon name="i-line-md-star" class="text-base sm:text-lg shrink-0" />
                <span>{{ course.average_rating }}</span>
              </div>
              <div class="flex items-center gap-1.5">
                <UIcon name="i-lucide-clock" class="text-base sm:text-lg shrink-0" />
                <span class="truncate">{{ formatDuration(course.total_duration) }}</span>
              </div>
            </div>

            <!-- Topics/Tags -->
            <div class="flex flex-wrap gap-1.5 sm:gap-2 mb-3 sm:mb-4">
              <UBadge v-for="(topic, index) in course.topics.slice(0, 3)" :key="index"
                :color="getLevelColor(course.level) as any" variant="soft" size="sm" class="text-xs">
                {{ topic }}
              </UBadge>
              <UBadge v-if="course.topics.length > 3" color="neutral" variant="soft" size="sm" class="text-xs">
                +{{ course.topics.length - 3 }}
              </UBadge>
            </div>

            <!-- Enrollments Info -->
            <div
              class="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-muted mb-3 sm:mb-4 pb-3 sm:pb-4 border-b border-default">
              <div class="flex items-center gap-1.5">
                <UIcon name="i-lucide-users" class="text-base sm:text-lg shrink-0" />
                <span>{{ formatEnrollments(course.enrollments_count) }} enrolled</span>
              </div>
              <span class="hidden sm:inline">•</span>
              <div class="flex items-center gap-1.5">
                <UIcon name="i-lucide-globe" class="text-sm sm:text-base shrink-0" />
                <span class="uppercase text-xs">{{ course.language }}</span>
              </div>
            </div>

            <!-- Action Button -->
            <div class="mt-auto">
              <UButton :color="getLevelColor(course.level) as any" variant="solid" block
                :to="`/courses/${course.course_id}`" trailing-icon="i-lucide-arrow-right" size="md">
                View Course
              </UButton>
            </div>
          </UCard>
        </div>
      </template>

      <!-- Empty State -->
      <template v-else>
        <UCard variant="soft" class="max-w-2xl mx-auto">
          <div class="text-center py-8 sm:py-12 px-4 sm:px-6">
            <div
              class="inline-flex items-center justify-center w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-primary/10 mb-4 sm:mb-6">
              <UIcon name="i-lucide-lightbulb" class="text-3xl sm:text-4xl text-primary" />
            </div>
            <h3 class="text-xl sm:text-2xl font-bold text-highlighted mb-2 sm:mb-3">
              No Suggestions Yet
            </h3>
            <p class="text-sm sm:text-base text-muted max-w-md mx-auto mb-6 sm:mb-8">
              Start exploring courses and we'll provide personalized recommendations based on your interests.
            </p>
            <UButton color="primary" size="lg" to="/courses" trailing-icon="i-lucide-arrow-right"
              class="w-full sm:w-auto">
              Browse All Courses
            </UButton>
          </div>
        </UCard>
      </template>
    </UContainer>



    <!-- Popular Learning Path Section -->
    <div class="relative py-24 overflow-hidden">
      <!-- Decorative Background Elements -->
      <div class="absolute inset-0 bg-linear-to-br from-primary/5 via-purple-500/5 to-blue-500/5" />
      <div
        class="absolute top-0 right-0 w-96 h-96 bg-primary/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
      <div
        class="absolute bottom-0 left-0 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />

      <UContainer class="relative z-10">
        <!-- Header with Enhanced Design -->
        <div class="text-center mb-16">
          <div
            class="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-6">
            <UIcon name="i-lucide-rocket" class="text-primary animate-bounce" />
            <span class="text-sm font-medium text-primary">Most Popular</span>
          </div>

          <h2
            class="text-4xl font-bold text-highlighted mb-4 bg-linear-to-r from-primary via-purple-500 to-blue-500 bg-clip-text">
            Popular Learning Paths
          </h2>
          <p class="text-xl text-muted max-w-2xl mx-auto">
            Choose your path and start your coding journey today
          </p>

          <!-- Quick Filter Tabs (Optional Enhancement) -->
          <div class="flex flex-wrap justify-center gap-3 mt-8">
            <UButton size="sm" :color="selectedLevel === 'all' ? 'primary' : 'neutral'"
              :variant="selectedLevel === 'all' ? 'soft' : 'ghost'" @click="selectedLevel = 'all'">
              All Paths
            </UButton>

            <UButton size="sm" :color="selectedLevel === 'beginner' ? 'primary' : 'neutral'"
              :variant="selectedLevel === 'beginner' ? 'soft' : 'ghost'" @click="selectedLevel = 'beginner'">
              Beginner
            </UButton>

            <UButton size="sm" :color="selectedLevel === 'intermediate' ? 'primary' : 'neutral'"
              :variant="selectedLevel === 'intermediate' ? 'soft' : 'ghost'" @click="selectedLevel = 'intermediate'">
              Intermediate
            </UButton>

            <UButton size="sm" :color="selectedLevel === 'advanced' ? 'primary' : 'neutral'"
              :variant="selectedLevel === 'advanced' ? 'soft' : 'ghost'" @click="selectedLevel = 'advanced'">
              Advanced
            </UButton>
          </div>

        </div>

        <!-- Loading State with Better Design -->
        <UPageGrid v-if="loadingPaths">
          <SkeletonLoaderLearningPathSkeleton v-for="i in 3" :key="i" />
        </UPageGrid>

        <!-- Enhanced Error State -->
        <div v-else-if="pathsError" class="text-center py-20">
          <div
            class="inline-flex items-center justify-center w-24 h-24 rounded-full bg-error/10 border-4 border-error/20 mb-6">
            <UIcon name="i-lucide-alert-triangle" class="text-5xl text-error animate-pulse" />
          </div>
          <h3 class="text-2xl font-bold text-highlighted mb-3">Oops! Something went wrong</h3>
          <p class="text-muted mb-8 max-w-md mx-auto">
            We couldn't load the learning paths right now. Please check your connection and try again.
          </p>
          <div class="flex gap-4 justify-center">
            <UButton color="primary" size="lg" icon="i-lucide-refresh-cw">
              Try Again
            </UButton>
            <UButton color="neutral" variant="outline" size="lg" icon="i-lucide-home">
              Go Home
            </UButton>
          </div>
        </div>

        <!-- Enhanced Paths Grid -->
        <UPageGrid v-else class="relative">
          <UCard v-for="(path, index) in filteredPaths" :key="path.course_id" variant="outline"
            class="group relative overflow-hidden hover:shadow-2xl transition-all duration-500 hover:-translate-y-3 hover:border-primary/50 cursor-pointer bg-linear-to-br from-default to-elevated">
            <!-- Hover Glow Effect -->
            <div
              class="absolute inset-0 bg-linear-to-br from-primary/0 via-primary/0 to-primary/0 group-hover:from-primary/5 group-hover:via-purple-500/5 group-hover:to-blue-500/5 transition-all duration-500" />

            <!-- Popular Badge for Top Paths -->
            <div v-if="index < 3" class="absolute top-4 left-4 z-10">
              <div
                class="flex items-center gap-1 px-3 py-1 rounded-full bg-linear-to-r from-warning/90 to-orange-500/90 text-white text-xs font-bold shadow-lg">
                <UIcon name="i-lucide-crown" class="text-sm" />
                <span>#{{ index + 1 }} Popular</span>
              </div>
            </div>

            <template #header>
              <div class="relative space-y-4">
                <!-- Course Header with Image/Icon -->
                <div class="flex items-start justify-between gap-3">
                  <div class="flex items-center gap-4 flex-1">
                    <!-- Enhanced Image/Icon Container -->
                    <div class="relative shrink-0">
                      <div
                        class="absolute inset-0 bg-primary/20 rounded-lg blur-xl group-hover:blur-2xl transition-all" />
                      <div
                        class="relative w-16 h-16 rounded-lg overflow-hidden bg-linear-to-br from-primary/20 to-purple-500/20 flex items-center justify-center ring-2 ring-primary/20 group-hover:ring-primary/40 transition-all">
                        <img v-if="path.image_url" :src="path.image_url" alt="Course image"
                          class="w-full h-full object-cover" />
                        <UIcon v-else name="i-lucide-code-2"
                          class="text-4xl text-primary group-hover:scale-110 transition-transform" />
                      </div>
                    </div>

                    <!-- Title and Level -->
                    <div class="flex-1 min-w-0">
                      <h3
                        class="text-xl font-bold text-highlighted group-hover:text-primary transition-colors line-clamp-2 mb-1">
                        {{ path.title }}
                      </h3>
                      <div class="flex items-center gap-2">
                        <UBadge
                          :color="path.level === 'beginner' ? 'success' : path.level === 'intermediate' ? 'warning' : 'error'"
                          variant="soft" size="sm" class="capitalize">
                          <UIcon
                            :name="path.level === 'beginner' ? 'i-lucide-signal-low' : path.level === 'intermediate' ? 'i-lucide-signal-medium' : 'i-lucide-signal-high'"
                            class="mr-1" />
                          {{ path.level }}
                        </UBadge>
                      </div>
                    </div>
                  </div>

                  <!-- Lessons Count Badge -->
                  <UBadge color="primary" variant="outline" size="lg" class="shrink-0">
                    <UIcon name="i-lucide-book-open" class="mr-1" />
                    {{ path.total_lessons }}
                  </UBadge>
                </div>
              </div>
            </template>

            <!-- Card Body -->
            <div class="relative space-y-5">
              <!-- Description -->
              <p class="text-muted line-clamp-3 leading-relaxed">
                {{ path.description }}
              </p>

              <!-- Topics with Enhanced Design -->
              <div class="flex flex-wrap gap-2">
                <UBadge v-for="(topic, i) in path.topics.slice(0, 4)" :key="i" color="neutral" variant="soft" size="sm"
                  class="hover:bg-primary/10 hover:text-primary transition-colors">
                  {{ topic }}
                </UBadge>
                <UBadge v-if="path.topics.length > 4" color="neutral" variant="outline" size="sm">
                  +{{ path.topics.length - 4 }}
                </UBadge>
              </div>

              <!-- Stats Section with Icons -->
              <div class="pt-5 border-t border-default/50">
                <div class="grid grid-cols-3 gap-4">
                  <div class="flex flex-col items-center text-center">
                    <div class="flex items-center justify-center w-10 h-10 rounded-full bg-primary/10 mb-2">
                      <UIcon name="i-lucide-users" class="text-lg text-primary" />
                    </div>
                    <span class="text-sm font-semibold text-highlighted">{{ path.enrollments_count }}</span>
                    <span class="text-xs text-muted">Students</span>
                  </div>

                  <div class="flex flex-col items-center text-center">
                    <div class="flex items-center justify-center w-10 h-10 rounded-full bg-purple-500/10 mb-2">
                      <UIcon name="i-lucide-clock" class="text-lg text-purple-500" />
                    </div>
                    <span class="text-sm font-semibold text-highlighted">{{ path.total_duration }}</span>
                    <span class="text-xs text-muted">Minutes</span>
                  </div>

                  <div class="flex flex-col items-center text-center">
                    <div class="flex items-center justify-center w-10 h-10 rounded-full bg-warning/10 mb-2">
                      <UIcon name="i-lucide-star" class="text-lg text-warning" />
                    </div>
                    <span class="text-sm font-semibold text-highlighted">{{ path.average_rating }}</span>
                    <span class="text-xs text-muted">Rating</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Enhanced Footer -->
            <template #footer>
              <div class="flex gap-3">
                <UButton color="primary" variant="solid" block size="lg" trailing-icon="i-lucide-play"
                  class="group-hover:scale-105 transition-transform shadow-lg shadow-primary/20">
                  Start Learning
                </UButton>
                <UButton color="neutral" variant="ghost" square size="lg" icon="i-lucide-bookmark"
                  class="group-hover:text-primary transition-colors" />
              </div>
            </template>
          </UCard>
        </UPageGrid>

        <!-- Call to Action at Bottom -->
        <div v-if="!loadingPaths && !pathsError && learningPaths.length > 0" class="text-center mt-16">
          <p class="text-muted mb-6">Can't find what you're looking for?</p>
          <UButton to="/courses" color="primary" variant="outline" size="xl" trailing-icon="i-lucide-compass">
            Explore All Courses
          </UButton>
        </div>
      </UContainer>
    </div>

    <!-- Latest Courses Section -->
    <UContainer class="py-12 sm:py-16 md:py-20 lg:py-24">
      <!-- Header Section -->
      <div class="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6 mb-8 sm:mb-10 lg:mb-12">
        <div class="flex-1">
          <UBadge color="primary" variant="soft" size="lg" class="mb-3 sm:mb-4">
            <UIcon name="i-lucide-sparkles" class="mr-1" />
            Fresh Content
          </UBadge>
          <h2 class="text-3xl sm:text-4xl lg:text-5xl font-bold text-highlighted mb-2">
            Latest Courses
          </h2>
          <p class="text-base sm:text-lg text-muted max-w-2xl">
            Stay up-to-date with the newest technologies and programming trends
          </p>
        </div>
        <UButton color="primary" variant="ghost" trailing-icon="i-lucide-arrow-right" size="lg"
          class="w-full sm:w-auto shrink-0">
          View All Courses
        </UButton>
      </div>

      <!-- Loading State -->
      <div v-if="loadingLatestCourses" class="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        <SkeletonLoaderLatestCoursesSkeleton v-for="i in 1" :key="i" />
      </div>

      <!-- Error State -->
      <div v-else-if="latestCoursesError" class="text-center py-12 sm:py-16">
        <UIcon name="i-lucide-alert-circle" class="text-4xl sm:text-5xl text-error mb-4" />
        <p class="text-sm sm:text-base text-error">Failed to load courses. Please try again later.</p>
      </div>

      <!-- Courses Grid -->
      <div v-else-if="latestCourses.length > 0" class="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        <!-- Featured Large Card (First Course) -->
        <UCard v-if="LargeCardCourse" variant="outline"
          class="lg:row-span-2 hover:shadow-2xl transition-all duration-300 group overflow-hidden cursor-pointer">
          <!-- Course Image -->
          <div
            class="relative h-40 sm:h-48 md:h-56 -mt-4 sm:-mt-6 -mx-4 sm:-mx-6 mb-4 sm:mb-6 overflow-hidden bg-linear-to-br from-primary/20 to-purple-500/20">
            <img v-if="LargeCardCourse.image_url" :src="LargeCardCourse.image_url" :alt="LargeCardCourse.title"
              class="absolute inset-0 w-full h-full object-cover" />
            <div v-else class="absolute inset-0 flex items-center justify-center">
              <UIcon name="i-lucide-code-2" class="text-6xl sm:text-8xl text-primary/30" />
            </div>
            <UBadge color="success" variant="solid" class="absolute top-3 right-3 sm:top-4 sm:right-4">
              <UIcon name="i-lucide-sparkles" class="mr-1" />
              New
            </UBadge>
          </div>

          <div class="space-y-3 sm:space-y-4">
            <!-- Topics & Level Badges -->
            <div class="flex items-center gap-2 text-sm flex-wrap">
              <UBadge v-for="(topic, index) in LargeCardCourse.topics.slice(0, 2)" :key="index" color="primary"
                variant="soft" size="sm">
                {{ topic }}
              </UBadge>
              <UBadge v-if="LargeCardCourse.topics.length > 2" color="neutral" variant="soft" size="sm">
                +{{ LargeCardCourse.topics.length - 2 }}
              </UBadge>
              <UBadge :color="getLevelColor(LargeCardCourse.level) as any" variant="soft" size="sm">
                {{ capitalizeFirst(LargeCardCourse.level) }}
              </UBadge>
            </div>

            <!-- Title -->
            <h3
              class="text-xl sm:text-2xl font-bold text-highlighted group-hover:text-primary transition-colors line-clamp-2">
              {{ LargeCardCourse.title }}
            </h3>

            <!-- Description -->
            <p class="text-sm sm:text-base text-muted line-clamp-2 sm:line-clamp-3">
              {{ LargeCardCourse.description }}
            </p>

            <!-- Stats Grid -->
            <div class="grid grid-cols-2 sm:flex sm:flex-wrap gap-2 sm:gap-3 pt-2">
              <div class="flex items-center gap-2 text-xs sm:text-sm text-muted">
                <UIcon name="i-lucide-book-open" class="text-primary shrink-0" />
                <span class="font-medium truncate">{{ LargeCardCourse.total_lessons }} lessons</span>
              </div>
              <div class="flex items-center gap-2 text-xs sm:text-sm text-muted">
                <UIcon name="i-lucide-clock" class="text-primary shrink-0" />
                <span class="font-medium truncate">{{ formatDuration(LargeCardCourse.total_duration) }}</span>
              </div>
              <div class="flex items-center gap-2 text-xs sm:text-sm text-muted">
                <UIcon name="i-lucide-users" class="text-primary shrink-0" />
                <span class="font-medium truncate">{{ formatEnrollments(LargeCardCourse.enrollments_count) }}</span>
              </div>
              <div class="flex items-center gap-2 text-xs sm:text-sm text-muted">
                <UIcon name="i-lucide-globe" class="text-primary shrink-0" />
                <span class="font-medium truncate">{{ LargeCardCourse.language }}</span>
              </div>
              <div class="flex items-center gap-2 text-xs sm:text-sm text-muted col-span-2 sm:col-span-1">
                <UIcon name="i-mdi-star-outline" class="text-primary shrink-0" />
                <span class="font-medium">{{ LargeCardCourse.average_rating }}</span>
              </div>
            </div>

            <!-- Students Learning -->
            <div class="flex items-center gap-3 pt-3 sm:pt-4 border-t border-default">
              <div class="flex -space-x-2 shrink-0">
                <div
                  class="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-primary/20 border-2 border-default flex items-center justify-center">
                  <UIcon name="i-lucide-user" class="text-xs sm:text-sm text-primary" />
                </div>
                <div
                  class="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-purple-500/20 border-2 border-default flex items-center justify-center">
                  <UIcon name="i-lucide-user" class="text-xs sm:text-sm text-purple-500" />
                </div>
                <div
                  class="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-blue-500/20 border-2 border-default flex items-center justify-center">
                  <UIcon name="i-lucide-user" class="text-xs sm:text-sm text-blue-500" />
                </div>
              </div>
              <span class="text-xs sm:text-sm text-muted">
                +{{ formatEnrollments(LargeCardCourse.enrollments_count) }} students learning now
              </span>
            </div>

            <!-- CTA Button -->
            <UButton color="primary" size="lg" block class="mt-3 sm:mt-4" trailing-icon="i-lucide-arrow-right"
              :to="`/courses/${LargeCardCourse.course_id}`">
              Start Learning
            </UButton>
          </div>
        </UCard>

        <!-- Smaller Cards Grid -->
        <div class="space-y-4 sm:space-y-6">
          <UCard v-for="course in SmallCardCourses" :key="course.course_id" variant="subtle"
            class="hover:shadow-xl transition-all duration-300 hover:border-primary/50 cursor-pointer group">
            <NuxtLink :to="`/courses/${course.course_id}`" class="block">
              <div class="flex gap-3 sm:gap-4">
                <!-- Course Thumbnail -->
                <div class="shrink-0">
                  <div v-if="course.image_url"
                    class="w-14 h-14 sm:w-16 sm:h-16 rounded-lg overflow-hidden group-hover:scale-110 transition-transform">
                    <img :src="course.image_url" :alt="course.title" class="w-full h-full object-cover" />
                  </div>
                  <div v-else
                    class="w-14 h-14 sm:w-16 sm:h-16 rounded-lg bg-linear-to-br from-blue-500/20 to-cyan-500/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <UIcon name="i-lucide-book-open" class="text-2xl sm:text-3xl text-blue-500" />
                  </div>
                </div>

                <!-- Course Info -->
                <div class="flex-1 min-w-0 space-y-2 sm:space-y-3">
                  <div class="flex items-start justify-between gap-2">
                    <div class="flex-1 min-w-0">
                      <h3
                        class="text-base sm:text-lg font-bold text-highlighted group-hover:text-primary transition-colors line-clamp-1">
                        {{ course.title }}
                      </h3>
                      <p class="text-xs sm:text-sm text-muted capitalize">{{ course.level }}</p>
                    </div>
                    <UBadge color="primary" variant="outline" size="sm" class="shrink-0 hidden sm:inline-flex">
                      {{ course.total_lessons }} lessons
                    </UBadge>
                  </div>

                  <p class="text-xs sm:text-sm text-muted line-clamp-2">
                    {{ course.description }}
                  </p>

                  <!-- Stats -->
                  <div class="flex items-center justify-between pt-1 sm:pt-2 gap-2">
                    <div class="flex items-center gap-2 sm:gap-3 text-xs text-muted flex-wrap">
                      <div class="flex items-center gap-1">
                        <UIcon name="i-lucide-users" class="shrink-0" />
                        <span>{{ formatEnrollments(course.enrollments_count) }}</span>
                      </div>
                      <div class="flex items-center gap-1">
                        <UIcon name="i-lucide-clock" class="shrink-0" />
                        <span>{{ formatDuration(course.total_duration) }}</span>
                      </div>
                      <div class="flex items-center gap-1 hidden sm:flex">
                        <UIcon name="i-lucide-globe" class="shrink-0" />
                        <span class="uppercase text-xs">{{ course.language }}</span>
                      </div>
                      <div class="flex items-center gap-1">
                        <UIcon name="i-mdi-star-outline" class="shrink-0" />
                        <span>{{ course.average_rating }}</span>
                      </div>
                    </div>
                    <UButton color="primary" variant="ghost" size="xs" trailing-icon="i-lucide-arrow-right"
                      class="shrink-0">
                      View
                    </UButton>
                  </div>
                </div>
              </div>
            </NuxtLink>
          </UCard>
        </div>
      </div>

      <!-- Empty State -->
      <div v-else class="text-center py-12 sm:py-16">
        <UIcon name="i-lucide-inbox" class="text-4xl sm:text-5xl text-muted mb-4" />
        <p class="text-sm sm:text-base text-muted">No courses available at the moment.</p>
      </div>

      <!-- Quick Stats Banner -->
      <div v-if="latestCourses.length > 0"
        class="mt-8 sm:mt-10 lg:mt-12 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
        <div
          class="flex items-center gap-3 sm:gap-4 p-4 sm:p-6 rounded-lg bg-linear-to-br from-primary/10 to-primary/5 border border-primary/20">
          <div class="shrink-0">
            <div class="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-primary/20 flex items-center justify-center">
              <UIcon name="i-lucide-trending-up" class="text-xl sm:text-2xl text-primary" />
            </div>
          </div>
          <div class="min-w-0">
            <div class="text-xl sm:text-2xl font-bold text-highlighted truncate">{{ latestCourses.length }}+</div>
            <div class="text-xs sm:text-sm text-muted">New courses this month</div>
          </div>
        </div>

        <div
          class="flex items-center gap-3 sm:gap-4 p-4 sm:p-6 rounded-lg bg-linear-to-br from-success/10 to-success/5 border border-success/20">
          <div class="shrink-0">
            <div class="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-success/20 flex items-center justify-center">
              <UIcon name="i-lucide-video" class="text-xl sm:text-2xl text-success" />
            </div>
          </div>
          <div class="min-w-0">
            <div class="text-xl sm:text-2xl font-bold text-highlighted truncate">{{ totalHours }}+</div>
            <div class="text-xs sm:text-sm text-muted">Hours of video content</div>
          </div>
        </div>

        <div
          class="flex items-center gap-3 sm:gap-4 p-4 sm:p-6 rounded-lg bg-linear-to-br from-warning/10 to-warning/5 border border-warning/20 sm:col-span-2 md:col-span-1">
          <div class="shrink-0">
            <div class="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-warning/20 flex items-center justify-center">
              <UIcon name="i-lucide-award" class="text-xl sm:text-2xl text-warning" />
            </div>
          </div>
          <div class="min-w-0">
            <div class="text-xl sm:text-2xl font-bold text-highlighted truncate">{{ totalEnrollments }}</div>
            <div class="text-xs sm:text-sm text-muted">Total enrollments</div>
          </div>
        </div>
      </div>
    </UContainer>

    <!-- Stats Section -->
    <div class="relative py-24 overflow-hidden">
      <!-- Decorative Background Elements -->

      <UContainer class="relative z-10">
        <!-- Header with Enhanced Design -->
        <div class="text-center mb-16">
          <div
            class="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-6">
            <UIcon name="i-lucide-trending-up" class="text-primary animate-pulse" />
            <span class="text-sm font-medium text-primary">Our Impact</span>
          </div>

          <h2
            class="text-4xl font-bold text-highlighted mb-4 bg-linear-to-r from-primary via-purple-500 to-blue-500 bg-clip-text">
            TrioLingo by the Numbers
          </h2>
          <p class="text-xl text-muted max-w-2xl mx-auto">
            See how we're making a difference in the world of coding education
          </p>
        </div>

        <!-- Loading State -->
        <div v-if="loadingStats" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          <SkeletonLoaderStatsSkeleton v-for="i in 4" :key="i" />
        </div>


        <!-- Enhanced Error State -->
        <div v-else-if="statsError" class="text-center py-20">
          <div
            class="inline-flex items-center justify-center w-24 h-24 rounded-full bg-error/10 border-4 border-error/20 mb-6">
            <UIcon name="i-lucide-alert-circle" class="text-5xl text-error animate-pulse" />
          </div>
          <h3 class="text-2xl font-bold text-highlighted mb-3">Unable to Load Statistics</h3>
          <p class="text-muted mb-8 max-w-md mx-auto">
            Don't worry, we're still making a big impact! Try refreshing the page.
          </p>
          <div class="flex gap-4 justify-center">
            <UButton color="primary" size="lg" icon="i-lucide-refresh-cw" @click="$emit('retry')">
              Try Again
            </UButton>
            <UButton color="neutral" variant="outline" size="lg" icon="i-lucide-home">
              Go Home
            </UButton>
          </div>
        </div>

        <!-- Stats Grid -->
        <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          <UCard v-for="(stat, index) in stats" :key="index"
            class="relative overflow-hidden group cursor-default hover:shadow-2xl transition-all duration-500 hover:-translate-y-3 hover:border-primary/50 bg-linear-to-br from-default to-elevated"
            :ui="{
              body: 'p-8 text-center'
            }">
            <!-- Hover Glow Effect -->
            <div
              class="absolute inset-0 bg-linear-to-br from-primary/0 via-primary/0 to-primary/0 group-hover:from-primary/5 group-hover:via-purple-500/5 group-hover:to-blue-500/5 transition-all duration-500" />

            <!-- Content -->
            <div class="relative z-10">
              <!-- Icon -->
              <div class="relative shrink-0 mb-6">
                <div class="absolute inset-0 bg-primary/20 rounded-2xl blur-xl group-hover:blur-2xl transition-all" />
                <div
                  class="relative inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-primary/10 group-hover:scale-110 group-hover:rotate-6 transition-all duration-500 ring-2 ring-primary/20 group-hover:ring-primary/40">
                  <UIcon :name="stat.icon"
                    class="text-4xl text-primary group-hover:scale-110 transition-transform duration-300" />
                </div>
              </div>

              <!-- Value with animated counter effect -->
              <p
                class="text-5xl lg:text-6xl font-extrabold text-highlighted mb-3 group-hover:text-primary transition-colors duration-300">
                {{ stat.value }}
              </p>

              <!-- Label -->
              <p
                class="text-base lg:text-lg font-medium text-muted group-hover:text-gray-900 dark:group-hover:text-gray-100 transition-colors duration-300">
                {{ stat.label }}
              </p>
            </div>

            <!-- Bottom accent line -->
            <div
              class="absolute bottom-0 left-0 right-0 h-1 bg-linear-to-r from-primary/0 via-primary to-primary/0 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-500" />
          </UCard>
        </div>
      </UContainer>
    </div>


    <!-- CTA Section -->
    <div class="bg-linear-to-br from-primary/10 via-purple-500/10 to-blue-500/10 py-24">
      <UContainer>
        <div class="text-center max-w-3xl mx-auto">
          <UBadge color="primary" variant="solid" size="lg" class="mb-6">
            <UIcon name="i-lucide-zap" class="mr-2" />
            Get Started Today
          </UBadge>
          <h2 class="text-5xl font-bold text-highlighted mb-6">
            Ready to Transform Your Coding Skills?
          </h2>
          <p class="text-xl text-muted mb-10">
            Join thousands of developers who are advancing their careers through interactive learning
          </p>
          <div class="flex flex-wrap gap-4 justify-center">
            <UButton size="xl" color="primary" icon="i-lucide-play" trailing-icon="i-lucide-arrow-right">
              Start Your First Lesson
            </UButton>
            <UButton size="xl" color="neutral" variant="outline" icon="i-lucide-calendar">
              View All Courses
            </UButton>
          </div>
        </div>
      </UContainer>
    </div>
  </div>
</template>

<style scoped>
@keyframes slideIn {
  from {
    transform: scaleX(0);
    transform-origin: left;
  }

  to {
    transform: scaleX(1);
    transform-origin: left;
  }
}

@keyframes trailFade {
  0% {
    opacity: 0;
    transform: translate(-50%, -50%) scale(0.5) rotate(0deg);
  }
  10% {
    opacity: 1;
    transform: translate(-50%, -50%) scale(1) rotate(0deg);
  }
  100% {
    opacity: 0;
    transform: translate(-50%, -50%) scale(1.5) rotate(360deg);
  }
}

/* Cursor trail elements */
.cursor-trail-element {
  position: absolute;
  font-family: 'Courier New', monospace;
  font-size: 1.25rem;
  font-weight: bold;
  pointer-events: none;
  user-select: none;
  animation: trailFade 1s ease-out forwards;
  text-shadow: 0 0 10px currentColor;
  z-index: 50;
}
</style>
