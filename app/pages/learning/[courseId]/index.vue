<script setup lang="ts">
import { useLearning } from "~/composables/learning/useLearning";
import type {
  CourseStructure,
  Section,
  Unit,
  LessonItem,
} from "~~/types/learning/learning";

const route = useRoute();
const courseId = computed(() => parseInt(route.params.courseId as string));

definePageMeta({
  title: "Course Learning",
});

const toast = useToast();
const router = useRouter();
const {
  currentCourse,
  courseProgress,
  isLoading,
  error,
  getCourseStructure,
  getCourseProgress,
} = useLearning();

// UI State
const expandedSections = ref<Set<number>>(new Set());
const selectedLesson = ref<LessonItem | null>(null);
const isVideoModalOpen = ref(false);

// Video Player State
const videoElement = ref<HTMLVideoElement | null>(null);
const isPlaying = ref(false);
const currentTime = ref(0);
const duration = ref(0);
const volume = ref(1);
const isMuted = ref(false);
const showControls = ref(false);
const isFullscreen = ref(false);
const playbackRate = ref(1);
const controlsTimeout = ref<NodeJS.Timeout | null>(null);

// Load course structure
const loadCourse = async () => {
  const structure = await getCourseStructure(courseId.value);
  if (structure && structure.sections.length > 0) {
    // Auto-expand first section
    expandedSections.value.add(structure.sections[0]!.section_id);
  }
};

// Load progress
const loadProgress = async () => {
  await getCourseProgress(courseId.value);
};

// Toggle section expansion
const toggleSection = (sectionId: number) => {
  if (expandedSections.value.has(sectionId)) {
    expandedSections.value.delete(sectionId);
  } else {
    expandedSections.value.add(sectionId);
  }
};

// Select lesson
const selectLesson = (lesson: LessonItem) => {
  selectedLesson.value = lesson;
  navigateTo(`/learning/${courseId.value}/lesson/${lesson.lesson_id}`);
};

// Get progress color
const getProgressColor = (percentage: number) => {
  if (percentage === 100) return "success";
  if (percentage >= 70) return "warning";
  return "primary";
};

// Video Controls
const togglePlay = () => {
  if (!videoElement.value) return;

  if (isPlaying.value) {
    videoElement.value.pause();
  } else {
    videoElement.value.play();
  }
};

const toggleMute = () => {
  if (!videoElement.value) return;
  videoElement.value.muted = !videoElement.value.muted;
  isMuted.value = videoElement.value.muted;
};

const changeVolume = (value: number) => {
  if (!videoElement.value) return;
  volume.value = value;
  videoElement.value.volume = value;
  isMuted.value = value === 0;
};

const seek = (value: number) => {
  if (!videoElement.value) return;
  videoElement.value.currentTime = value;
};

const changePlaybackRate = (rate: number) => {
  if (!videoElement.value) return;
  playbackRate.value = rate;
  videoElement.value.playbackRate = rate;
};

const toggleFullscreen = async () => {
  const container = videoElement.value?.parentElement;
  if (!container) return;

  try {
    if (!document.fullscreenElement) {
      await container.requestFullscreen();
    } else {
      await document.exitFullscreen();
    }
  } catch (error) {
    console.error("Fullscreen error:", error);
  }
};

const formatTime = (seconds: number) => {
  if (!isFinite(seconds)) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
};

// Show controls temporarily
const showControlsTemporarily = () => {
  showControls.value = true;
  if (controlsTimeout.value) {
    clearTimeout(controlsTimeout.value);
  }
  controlsTimeout.value = setTimeout(() => {
    if (isPlaying.value) {
      showControls.value = false;
    }
  }, 3000);
};

// Video Event Handlers
const handleVideoPlay = () => {
  isPlaying.value = true;
};

const handleVideoPause = () => {
  isPlaying.value = false;
};

const handleTimeUpdate = () => {
  if (!videoElement.value) return;
  currentTime.value = videoElement.value.currentTime;
};

const handleLoadedMetadata = () => {
  if (!videoElement.value) return;
  duration.value = videoElement.value.duration;
};

const handleVolumeChange = () => {
  if (!videoElement.value) return;
  volume.value = videoElement.value.volume;
  isMuted.value = videoElement.value.muted;
};

const handleFullscreenChange = () => {
  isFullscreen.value = !!document.fullscreenElement;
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

// Reset video state when modal closes
watch(isVideoModalOpen, (isOpen) => {
  if (!isOpen && videoElement.value) {
    videoElement.value.pause();
    videoElement.value.currentTime = 0;
  }
});

// Initialize
onMounted(() => {
  loadCourse();
  loadProgress();

  // Fullscreen change listener
  document.addEventListener("fullscreenchange", handleFullscreenChange);
});

// Cleanup
onUnmounted(() => {
  document.removeEventListener("fullscreenchange", handleFullscreenChange);
  if (controlsTimeout.value) {
    clearTimeout(controlsTimeout.value);
  }
});
</script>

<template>
  <div class="min-h-screen bg-default">
    <SkeletonLoaderCourseStructureSkeleton v-if="isLoading" />

    <template v-else>
      <!-- Header with Progress -->
      <div
        class="bg-gradient-to-br from-primary/10 via-secondary/5 to-background border-b border-default"
      >
        <UContainer class="py-8 lg:py-12">
          <div class="space-y-6">
            <!-- Back Button and Title -->
            <div class="space-y-4">
              <UButton
                icon="i-lucide-arrow-left"
                variant="ghost"
                color="neutral"
                to="/learning"
              />
              <div v-if="currentCourse" class="space-y-2">
                <h1 class="text-4xl lg:text-5xl font-bold text-highlighted">
                  {{ currentCourse.title }}
                </h1>
                <p class="text-lg text-muted">
                  {{ currentCourse.description }}
                </p>
                <div class="flex gap-2">
                  <UBadge
                    :label="currentCourse.level"
                    :color="
                      currentCourse.level === 'beginner'
                        ? 'success'
                        : currentCourse.level === 'intermediate'
                        ? 'warning'
                        : 'error'
                    "
                  />
                  <!-- Video Preview Button -->
                  <UButton
                    v-if="currentCourse.video_url"
                    icon="i-lucide-play-circle"
                    label="Watch Introduction"
                    color="primary"
                    variant="soft"
                    @click="isVideoModalOpen = true"
                  />
                </div>
              </div>
            </div>

            <!-- Progress Stats -->
            <div v-if="courseProgress" class="space-y-4">
              <div class="space-y-2">
                <div class="flex items-center justify-between">
                  <span class="text-muted">Course Progress</span>
                  <span class="font-semibold text-highlighted">
                    {{ courseProgress.progress_percentage }}%
                  </span>
                </div>
                <UProgress
                  :model-value="courseProgress.progress_percentage"
                  :color="getProgressColor(courseProgress.progress_percentage)"
                />
              </div>

              <!-- Stats Cards -->
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <UCard>
                  <div class="space-y-1 text-center">
                    <p class="text-2xl font-bold text-highlighted">
                      {{ courseProgress.completed_lessons }}/{{
                        courseProgress.total_lessons
                      }}
                    </p>
                    <p class="text-sm text-muted">Lessons Completed</p>
                  </div>
                </UCard>

                <UCard>
                  <div class="space-y-1 text-center">
                    <p class="text-2xl font-bold text-primary">
                      {{ courseProgress.total_points }}
                    </p>
                    <p class="text-sm text-muted">Points Earned</p>
                  </div>
                </UCard>

                <UCard>
                  <div class="space-y-1 text-center">
                    <p
                      :class="[
                        'text-2xl font-bold',
                        courseProgress.is_completed
                          ? 'text-success'
                          : 'text-highlighted',
                      ]"
                    >
                      {{
                        courseProgress.is_completed
                          ? "✓ Completed"
                          : "In Progress"
                      }}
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
              <h2 class="font-semibold text-highlighted px-2">
                Course Content
              </h2>

              <!-- Course Sections -->
              <div v-if="currentCourse" class="space-y-2">
                <div
                  v-for="(section, sectionIdx) in currentCourse.sections"
                  :key="section.section_id"
                >
                  <!-- Section Header -->
                  <button
                    type="button"
                    class="w-full flex items-center justify-between p-3 rounded-lg hover:bg-elevated transition-colors text-left"
                    @click="toggleSection(section.section_id)"
                  >
                    <div class="flex items-center gap-2 flex-1 min-w-0">
                      <UIcon
                        :name="
                          expandedSections.has(section.section_id)
                            ? 'i-lucide-chevron-down'
                            : 'i-lucide-chevron-right'
                        "
                        class="size-4 flex-shrink-0"
                      />
                      <span class="font-medium text-highlighted truncate">
                        {{ sectionIdx + 1 }}. {{ section.title }}
                      </span>
                    </div>
                  </button>

                  <!-- Units and Lessons -->
                  <div
                    v-if="expandedSections.has(section.section_id)"
                    class="space-y-1 pl-2 border-l border-default"
                  >
                    <div
                      v-for="unit in section.units"
                      :key="unit.unit_id"
                      class="space-y-1"
                    >
                      <!-- Unit -->
                      <div
                        class="text-xs font-medium text-muted px-3 py-1 rounded"
                        :style="{
                          backgroundColor: `${unit.color}20`,
                          color: unit.color,
                        }"
                      >
                        {{ unit.title }}
                      </div>

                      <!-- Lessons -->
                      <div
                        v-for="lesson in unit.lessons"
                        :key="lesson.lesson_id"
                        class="space-y-1"
                      >
                        <button
                          type="button"
                          class="w-full flex items-center gap-2 p-2 px-3 rounded-lg hover:bg-elevated transition-colors text-left text-sm group"
                          :class="{
                            'bg-primary/10':
                              selectedLesson?.lesson_id === lesson.lesson_id,
                          }"
                          @click="selectLesson(lesson)"
                        >
                          <!-- Completion Icon -->
                          <div class="flex-shrink-0">
                            <UIcon
                              v-if="lesson.is_completed"
                              name="i-lucide-check-circle"
                              class="size-4 text-success"
                            />
                            <div
                              v-else
                              class="size-4 rounded-full border-2 border-muted group-hover:border-highlighted"
                            />
                          </div>

                          <!-- Lesson Title -->
                          <span
                            class="flex-1 min-w-0 text-muted group-hover:text-highlighted truncate"
                          >
                            {{ lesson.title }}
                          </span>

                          <!-- Chest Icon -->
                          <UIcon
                            v-if="lesson.chest_after"
                            name="i-lucide-gift"
                            class="size-4 text-warning flex-shrink-0"
                          />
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
              <UIcon
                name="i-lucide-book"
                class="size-16 text-muted mx-auto mb-4"
              />
              <h2 class="text-xl font-semibold text-highlighted mb-2">
                Select a Lesson
              </h2>
              <p class="text-muted">
                Choose a lesson from the sidebar to start learning
              </p>
            </div>

            <div v-else class="text-center py-12">
              <UIcon
                name="i-lucide-arrow-right"
                class="size-16 text-muted mx-auto mb-4 animate-bounce"
              />
              <h2 class="text-xl font-semibold text-highlighted mb-2">
                Loading Lesson...
              </h2>
              <p class="text-muted">{{ selectedLesson.title }}</p>
            </div>
          </div>
        </div>
      </UContainer>
    </template>

    <!-- Video Modal -->
    <UModal v-model:open="isVideoModalOpen" :ui="{ body: 'p-0' }">
      <template #header>
        <div class="flex items-center justify-between">
          <h2 class="text-2xl font-bold text-highlighted">
            Course Introduction
          </h2>
        </div>
      </template>

      <template #body>
        <!-- Professional Video Player -->
        <div
          v-if="currentCourse?.video_url"
          class="video-container relative bg-black rounded-lg overflow-hidden group"
          @mouseenter="showControlsTemporarily"
          @mousemove="showControlsTemporarily"
          @mouseleave="showControls = false"
        >
          <video
            ref="videoElement"
            :src="currentCourse.video_url"
            class="w-full aspect-video object-contain"
            @play="handleVideoPlay"
            @pause="handleVideoPause"
            @timeupdate="handleTimeUpdate"
            @loadedmetadata="handleLoadedMetadata"
            @volumechange="handleVolumeChange"
            @click="togglePlay"
          />

          <!-- Video Overlay Controls -->
          <div
            class="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20 opacity-0 transition-opacity duration-300 pointer-events-none"
            :class="{ '!opacity-100': !isPlaying || showControls }"
          />

          <!-- Center Play Button -->
          <transition
            enter-active-class="transition-opacity duration-200"
            leave-active-class="transition-opacity duration-200"
            enter-from-class="opacity-0"
            leave-to-class="opacity-0"
          >
            <div
              v-if="!isPlaying"
              class="absolute inset-0 flex items-center justify-center pointer-events-none"
            >
              <button
                type="button"
                class="w-20 h-20 flex items-center justify-center rounded-full bg-primary/90 hover:bg-primary transition-all duration-300 hover:scale-110 shadow-2xl pointer-events-auto"
                @click.stop="togglePlay"
              >
                <UIcon name="i-lucide-play" class="size-10 text-white ml-1" />
              </button>
            </div>
          </transition>

          <!-- Bottom Controls Bar -->
          <div
            class="absolute bottom-0 left-0 right-0 p-4 space-y-3 pointer-events-auto transition-opacity duration-300"
            :class="{
              'opacity-0': !showControls && isPlaying,
              'opacity-100': showControls || !isPlaying,
            }"
          >
            <!-- Progress Bar -->
            <div class="space-y-1">
              <input
                type="range"
                :value="currentTime"
                :max="duration || 0"
                class="w-full h-1.5 bg-white/20 rounded-full appearance-none cursor-pointer hover:h-2 transition-all [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-primary [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:hover:scale-125 [&::-webkit-slider-thumb]:transition-transform [&::-moz-range-thumb]:w-3 [&::-moz-range-thumb]:h-3 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:bg-primary [&::-moz-range-thumb]:cursor-pointer [&::-moz-range-thumb]:border-0"
                @input="seek(Number(($event.target as HTMLInputElement).value))"
              />
              <div
                class="flex items-center justify-between text-xs text-white/80"
              >
                <span>{{ formatTime(currentTime) }}</span>
                <span>{{ formatTime(duration) }}</span>
              </div>
            </div>

            <!-- Control Buttons -->
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-3">
                <!-- Play/Pause -->
                <button
                  type="button"
                  class="w-10 h-10 flex items-center justify-center rounded-full hover:bg-white/10 transition-colors"
                  @click="togglePlay"
                >
                  <UIcon
                    :name="isPlaying ? 'i-lucide-pause' : 'i-lucide-play'"
                    class="size-5 text-white"
                  />
                </button>

                <!-- Volume Control -->
                <div class="flex items-center gap-2 group/volume">
                  <button
                    type="button"
                    class="w-10 h-10 flex items-center justify-center rounded-full hover:bg-white/10 transition-colors"
                    @click="toggleMute"
                  >
                    <UIcon
                      :name="
                        isMuted || volume === 0
                          ? 'i-lucide-volume-x'
                          : volume < 0.5
                          ? 'i-lucide-volume-1'
                          : 'i-lucide-volume-2'
                      "
                      class="size-5 text-white"
                    />
                  </button>
                  <div
                    class="w-0 group-hover/volume:w-24 overflow-hidden transition-all duration-300"
                  >
                    <input
                      type="range"
                      :value="volume"
                      min="0"
                      max="1"
                      step="0.01"
                      class="w-24 h-1 bg-white/20 rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:cursor-pointer [&::-moz-range-thumb]:w-3 [&::-moz-range-thumb]:h-3 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:bg-white [&::-moz-range-thumb]:cursor-pointer [&::-moz-range-thumb]:border-0"
                      @input="
                        changeVolume(
                          Number(($event.target as HTMLInputElement).value)
                        )
                      "
                    />
                  </div>
                </div>

                <!-- Playback Speed -->
                <div class="relative group/speed">
                  <button
                    type="button"
                    class="px-3 h-10 flex items-center justify-center rounded-full hover:bg-white/10 transition-colors text-sm font-medium text-white"
                  >
                    {{ playbackRate }}x
                  </button>
                  <div
                    class="absolute bottom-full left-0 mb-2 hidden group-hover/speed:block z-10"
                  >
                    <div
                      class="bg-black/90 backdrop-blur rounded-lg p-2 space-y-1 shadow-xl"
                    >
                      <button
                        v-for="rate in [0.5, 0.75, 1, 1.25, 1.5, 2]"
                        :key="rate"
                        type="button"
                        class="w-full px-4 py-2 text-sm text-white hover:bg-white/10 rounded transition-colors text-left"
                        :class="{ 'bg-primary': playbackRate === rate }"
                        @click="changePlaybackRate(rate)"
                      >
                        {{ rate }}x
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Fullscreen -->
              <button
                type="button"
                class="w-10 h-10 flex items-center justify-center rounded-full hover:bg-white/10 transition-colors"
                @click="toggleFullscreen"
              >
                <UIcon
                  :name="
                    isFullscreen ? 'i-lucide-minimize' : 'i-lucide-maximize'
                  "
                  class="size-5 text-white"
                />
              </button>
            </div>
          </div>
        </div>
      </template>
    </UModal>
  </div>
</template>

<style scoped>
/* Smooth video container transitions */
.video-container {
  transition: all 0.3s ease;
}

.video-container:hover {
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
}
</style>
