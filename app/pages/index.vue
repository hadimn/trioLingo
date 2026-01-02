<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import Typed from 'typed.js'
import { useAuth } from '~/composables/auth/useAuth'
import { usePopularPaths } from '~/composables/Home/usePopularPaths'
import { UseStats } from '~/composables/Home/useStats'
import { useAnimatedBackground } from '~/composables/useHeroBackgroundGsap'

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

// Initialize the composable
const { initAnimations, destroyAnimations } = useAnimatedBackground(backgroundRef, {
  particleCount: 200,
  lineCount: 45,
  orbCount: 20,
  shapeCount: 15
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

onMounted(() => {
  initAnimations()
})

onBeforeUnmount(() => {
  destroyAnimations()
})
</script>

<template>
  <div class="relative">
    <!-- Animated Background with GSAP -->
    <div ref="backgroundRef" class="absolute inset-0 -z-50 overflow-hidden pointer-events-none" />
    <!-- Hero Section -->
    <UPageHero
      description="Learn coding languages, frameworks, and computer science fundamentals through interactive lessons and real-world challenges. Build your skills one lesson at a time."
      orientation="vertical" :links="[
        { label: 'Start Learning', size: 'xl', color: 'primary', to: '/courses', icon: 'i-lucide-rocket' },
        { label: 'Browse Courses', size: 'xl', color: 'neutral', variant: 'outline', to: '/explore', icon: 'i-lucide-book-open' }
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
            class="text-5xl font-bold text-highlighted mb-4 bg-linear-to-r from-primary via-purple-500 to-blue-500 bg-clip-text">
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
                    <span class="text-sm font-semibold text-highlighted">4.8</span>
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
            class="text-5xl font-bold text-highlighted mb-4 bg-linear-to-r from-primary via-purple-500 to-blue-500 bg-clip-text">
            TrioLingo by the Numbers
          </h2>
          <p class="text-xl text-muted max-w-2xl mx-auto">
            See how we're making a difference in the world of coding education
          </p>
        </div>

        <!-- Loading State -->
        <div v-if="loadingStats" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          <div v-for="i in 4" :key="i"
            class="relative overflow-hidden rounded-xl border border-gray-200 dark:border-gray-800 p-8 bg-white dark:bg-gray-900">
            <div class="flex flex-col items-center space-y-4">
              <USkeleton class="h-16 w-16 rounded-full" />
              <USkeleton class="h-12 w-32" />
              <USkeleton class="h-6 w-24" />
            </div>
          </div>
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



    <!-- Latest Courses Section -->
    <UContainer class="py-24">
      <div class="flex items-center justify-between mb-12">
        <div>
          <UBadge color="primary" variant="soft" size="lg" class="mb-4">
            <UIcon name="i-lucide-sparkles" class="mr-1" />
            Fresh Content
          </UBadge>
          <h2 class="text-4xl font-bold text-highlighted mb-2">
            Latest Courses
          </h2>
          <p class="text-lg text-muted">
            Stay up-to-date with the newest technologies and programming trends
          </p>
        </div>
        <UButton color="primary" variant="ghost" trailing-icon="i-lucide-arrow-right" size="lg">
          View All Courses
        </UButton>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <!-- Featured Large Card (First Course) -->
        <UCard variant="outline"
          class="lg:row-span-2 hover:shadow-2xl transition-all duration-300 group overflow-hidden">
          <div class="relative h-48 -mt-6 -mx-6 mb-6 overflow-hidden bg-linear-to-br from-primary/20 to-purple-500/20">
            <div class="absolute inset-0 flex items-center justify-center">
              <UIcon name="i-lucide-code-2" class="text-8xl text-primary/30" />
            </div>
            <UBadge color="success" variant="solid" class="absolute top-4 right-4">
              <UIcon name="i-lucide-sparkles" class="mr-1" />
              New
            </UBadge>
          </div>

          <div class="space-y-4">
            <div class="flex items-center gap-2 text-sm">
              <UBadge color="primary" variant="soft" size="sm">Web Development</UBadge>
              <UBadge color="warning" variant="soft" size="sm">Intermediate</UBadge>
            </div>

            <h3 class="text-2xl font-bold text-highlighted group-hover:text-primary transition-colors">
              Advanced React Patterns & Performance
            </h3>

            <p class="text-muted">
              Master advanced React concepts including custom hooks, context optimization, performance tuning, and
              modern
              state management patterns. Build scalable applications with confidence.
            </p>

            <div class="flex flex-wrap gap-3 pt-2">
              <div class="flex items-center gap-2 text-sm text-muted">
                <UIcon name="i-lucide-book-open" class="text-primary" />
                <span class="font-medium">24 lessons</span>
              </div>
              <div class="flex items-center gap-2 text-sm text-muted">
                <UIcon name="i-lucide-clock" class="text-primary" />
                <span class="font-medium">8 hours</span>
              </div>
              <div class="flex items-center gap-2 text-sm text-muted">
                <UIcon name="i-lucide-users" class="text-primary" />
                <span class="font-medium">1.2K enrolled</span>
              </div>
            </div>

            <div class="flex items-center gap-3 pt-4 border-t border-default">
              <div class="flex -space-x-2">
                <div
                  class="w-8 h-8 rounded-full bg-primary/20 border-2 border-default flex items-center justify-center">
                  <UIcon name="i-lucide-user" class="text-sm text-primary" />
                </div>
                <div
                  class="w-8 h-8 rounded-full bg-purple-500/20 border-2 border-default flex items-center justify-center">
                  <UIcon name="i-lucide-user" class="text-sm text-purple-500" />
                </div>
                <div
                  class="w-8 h-8 rounded-full bg-blue-500/20 border-2 border-default flex items-center justify-center">
                  <UIcon name="i-lucide-user" class="text-sm text-blue-500" />
                </div>
              </div>
              <span class="text-sm text-muted">+1.2K students learning now</span>
            </div>

            <UButton color="primary" size="lg" block class="mt-4" trailing-icon="i-lucide-arrow-right">
              Start Learning
            </UButton>
          </div>
        </UCard>

        <!-- Smaller Cards Grid -->
        <div class="space-y-6">
          <UCard v-for="i in 2" :key="i" variant="subtle"
            class="hover:shadow-xl transition-all duration-300 hover:border-primary/50 cursor-pointer group">
            <div class="flex gap-4">
              <div class="shrink-0">
                <div
                  class="w-16 h-16 rounded-lg bg-linear-to-br from-blue-500/20 to-cyan-500/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <UIcon :name="i === 1 ? 'i-lucide-brain' : 'i-lucide-database'" class="text-3xl text-blue-500" />
                </div>
              </div>

              <div class="flex-1 space-y-3">
                <div class="flex items-start justify-between">
                  <div>
                    <h3
                      class="text-lg font-bold text-highlighted group-hover:text-primary transition-colors line-clamp-1">
                      {{ i === 1 ? 'Machine Learning Fundamentals' : 'PostgreSQL Mastery' }}
                    </h3>
                    <p class="text-sm text-muted">{{ i === 1 ? 'Advanced' : 'Beginner' }}</p>
                  </div>
                  <UBadge color="primary" variant="outline" size="sm">
                    {{ i === 1 ? '18' : '15' }} lessons
                  </UBadge>
                </div>

                <p class="text-sm text-muted line-clamp-2">
                  {{ i === 1
                    ? 'Learn the core concepts of ML, neural networks, and build your first AI models from scratch.'
                    : 'Master database design, queries, indexing, and optimization for production applications.'
                  }}
                </p>

                <div class="flex items-center justify-between pt-2">
                  <div class="flex items-center gap-4 text-xs text-muted">
                    <div class="flex items-center gap-1">
                      <UIcon name="i-lucide-users" />
                      <span>{{ i === 1 ? '856' : '2.1K' }}</span>
                    </div>
                    <div class="flex items-center gap-1">
                      <UIcon name="i-lucide-clock" />
                      <span>{{ i === 1 ? '6h' : '4h' }}</span>
                    </div>
                    <div class="flex items-center gap-1">
                      <UIcon name="i-lucide-star" class="text-warning" />
                      <span class="font-medium">4.8</span>
                    </div>
                  </div>
                  <UButton color="primary" variant="ghost" size="xs" trailing-icon="i-lucide-arrow-right">
                    View
                  </UButton>
                </div>
              </div>
            </div>
          </UCard>
        </div>
      </div>

      <!-- Quick Stats Banner -->
      <div class="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div
          class="flex items-center gap-4 p-6 rounded-lg bg-linear-to-br from-primary/10 to-primary/5 border border-primary/20">
          <div class="shrink-0">
            <div class="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center">
              <UIcon name="i-lucide-trending-up" class="text-2xl text-primary" />
            </div>
          </div>
          <div>
            <div class="text-2xl font-bold text-highlighted">12+</div>
            <div class="text-sm text-muted">New courses this month</div>
          </div>
        </div>

        <div
          class="flex items-center gap-4 p-6 rounded-lg bg-linear-to-br from-success/10 to-success/5 border border-success/20">
          <div class="shrink-0">
            <div class="w-12 h-12 rounded-full bg-success/20 flex items-center justify-center">
              <UIcon name="i-lucide-video" class="text-2xl text-success" />
            </div>
          </div>
          <div>
            <div class="text-2xl font-bold text-highlighted">500+</div>
            <div class="text-sm text-muted">Hours of video content</div>
          </div>
        </div>

        <div
          class="flex items-center gap-4 p-6 rounded-lg bg-linear-to-br from-warning/10 to-warning/5 border border-warning/20">
          <div class="shrink-0">
            <div class="w-12 h-12 rounded-full bg-warning/20 flex items-center justify-center">
              <UIcon name="i-lucide-award" class="text-2xl text-warning" />
            </div>
          </div>
          <div>
            <div class="text-2xl font-bold text-highlighted">98%</div>
            <div class="text-sm text-muted">Student satisfaction</div>
          </div>
        </div>
      </div>
    </UContainer>



    <!-- suggest courses section -->
    <UContainer class="py-21" v-if="isAuthenticated">
      <div class="text-center mb-16">
        <h2 class="text-4xl font-bold text-highlighted mb-4">
          Suggested Courses for You
        </h2>
        <p class="text-lg text-muted max-w-2xl mx-auto">
          Based on your interests and learning goals
        </p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        <UCard>
          <template #header>
            <div class="flex items-center gap-3">
              <UIcon name="i-lucide-terminal" class="text-3xl text-green-500" />
              <h3 class="text-xl font-bold text-highlighted">
                Introduction to JavaScript
              </h3>
            </div>
          </template>
          <p class="text-muted mb-4">
            Learn the fundamentals of JavaScript, the language of the web.
          </p>
          <div class="flex items-center gap-2 text-sm text-muted mb-4">
            <UIcon name="i-lucide-signal" class="text-lg" />
            <span>Beginner</span>
            <UIcon name="i-lucide-clock" class="text-lg ml-4" />
            <span>4 weeks</span>
          </div>
          <UProgress :value="75" class="mb-4" :ui="{ indicator: 'bg-green-500' }" />
          <UButton class="bg-green-500 hover:bg-green-300" variant="solid" block>
            Continue Course
          </UButton>
        </UCard>

        <UCard>
          <template #header>
            <div class="flex items-center gap-3">
              <UIcon name="i-lucide-figma" class="text-3xl text-purple-500" />
              <h3 class="text-xl font-bold text-highlighted">
                UI/UX Design Principles
              </h3>
            </div>
          </template>
          <p class="text-muted mb-4">
            Explore the core principles of user interface and user experience design.
          </p>
          <div class="flex items-center gap-2 text-sm text-muted mb-4">
            <UIcon name="i-lucide-signal" class="text-lg" />
            <span>Intermediate</span>
            <UIcon name="i-lucide-clock" class="text-lg ml-4" />
            <span>6 weeks</span>
          </div>
          <UProgress :value="50" class="mb-4" :ui="{ indicator: 'bg-purple-500' }" />
          <UButton class="bg-purple-500 hove:bg-purple-300" variant="solid" block>
            View Course
          </UButton>
        </UCard>

        <UCard>
          <template #header>
            <div class="flex items-center gap-3">
              <UIcon name="i-lucide-database" class="text-3xl text-blue-500" />
              <h3 class="text-xl font-bold text-highlighted">
                SQL for Data Analysis
              </h3>
            </div>
          </template>
          <p class="text-muted mb-4">
            Learn to query and manipulate data using SQL for effective data analysis.
          </p>
          <div class="flex items-center gap-2 text-sm text-muted mb-4">
            <UIcon name="i-lucide-signal" class="text-lg" />
            <span>Beginner</span>
            <UIcon name="i-lucide-clock" class="text-lg ml-4" />
            <span>3 weeks</span>
          </div>
          <UProgress :value="90" class="mb-4" :ui="{ indicator: 'bg-blue-500' }" />
          <UButton class="bg-blue-500 hover:bg-blue-300" variant="solid" block>
            Course Completed
          </UButton>
        </UCard>
      </div>
    </UContainer>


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
</style>
