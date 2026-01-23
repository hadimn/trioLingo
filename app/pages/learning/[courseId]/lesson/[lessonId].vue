<script setup lang="ts">
import { useLearning } from "~/composables/learning/useLearning";
import type { Badge, Question } from "~~/types/learning/learning";

import "ckeditor5/ckeditor5-content.css";

const route = useRoute();
const toast = useToast();

const courseId = computed(() => parseInt(route.params.courseId as string));
const lessonId = computed(() => parseInt(route.params.lessonId as string));

definePageMeta({
  title: "Lesson",
});

const {
  currentLesson,
  isLoading,
  isSubmitting,
  error,
  getLesson,
  submitLessonAnswers,
  getNextLesson,
} = useLearning();

// State
const selectedTab = ref("0");
const userAnswers = ref<Record<number, string | string[]>>({});
const lessonResult = ref<any>(null);
const showResult = ref(false);
const timeSpent = ref(0);
let timerInterval: NodeJS.Timeout | null = null;

// Badge celebration
const awardedBadges = ref<Badge[]>([]);
const showBadgeCelebration = ref(false);

// Tab items
const tabItems = computed(() => [
  {
    label: "Content",
    icon: "i-lucide-book-open",
    slot: "content",
    value: "0",
  },
  {
    label: `Questions (${currentLesson.value?.questions?.length || 0})`,
    icon: "i-lucide-help-circle",
    slot: "questions",
    value: "1",
    disabled: !currentLesson.value?.questions?.length,
  },
]);

// Parse question options safely
const getQuestionOptions = (question: Question): string[] => {
  if (question.question_type === "fill") return [];

  try {
    // Handle if options is already an array
    if (Array.isArray(question.options)) {
      return question.options.map((opt) =>
        typeof opt === "string" ? opt : opt.text || String(opt),
      );
    }

    // Handle if options is a JSON string
    if (typeof question.options === "string") {
      const parsed = JSON.parse(question.options);
      if (Array.isArray(parsed)) {
        return parsed.map((opt) =>
          typeof opt === "string" ? opt : opt.text || String(opt),
        );
      }
    }

    return [];
  } catch (e) {
    console.error("Failed to parse options:", e);
    return [];
  }
};

// Timer functions
const startTimer = () => {
  stopTimer();
  timerInterval = setInterval(() => {
    timeSpent.value++;
  }, 1000);
};

const stopTimer = () => {
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
};

const formatTime = (seconds: number): string => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
};

// Load lesson
const loadLesson = async () => {
  showResult.value = false;
  lessonResult.value = null;
  userAnswers.value = {};
  timeSpent.value = 0;
  selectedTab.value = "0";
  stopTimer();

  const lesson = await getLesson(lessonId.value);

  if (lesson) {
    startTimer();
  }
};

// Answer selection
const selectAnswer = (
  questionId: number,
  answer: string,
  questionType: string,
) => {
  if (questionType === "checkbox") {
    // Multiple choice - toggle answer in array
    const currentAnswers = userAnswers.value[questionId];
    if (Array.isArray(currentAnswers)) {
      const index = currentAnswers.indexOf(answer);
      if (index > -1) {
        // Remove answer if already selected
        userAnswers.value[questionId] = currentAnswers.filter(
          (a) => a !== answer,
        );
      } else {
        // Add answer if not selected
        userAnswers.value[questionId] = [...currentAnswers, answer];
      }
    } else {
      // Initialize as array with first answer
      userAnswers.value[questionId] = [answer];
    }
  } else {
    // Single choice - replace answer
    userAnswers.value[questionId] = answer;
  }
};

// Check if answer is selected
const isAnswerSelected = (questionId: number, answer: string): boolean => {
  const userAnswer = userAnswers.value[questionId];
  if (Array.isArray(userAnswer)) {
    return userAnswer.includes(answer);
  }
  return userAnswer === answer;
};

// Progress calculation
const answeredCount = computed(() => {
  return Object.entries(userAnswers.value).filter(([_, answer]) => {
    // For arrays (checkbox questions), ensure at least one answer is selected
    if (Array.isArray(answer)) {
      return answer.length > 0;
    }
    // For strings (single choice/fill), ensure answer is not empty
    return answer && answer.trim().length > 0;
  }).length;
});
const totalQuestions = computed(
  () => currentLesson.value?.questions?.length || 0,
);
const progressPercentage = computed(() =>
  totalQuestions.value > 0
    ? (answeredCount.value / totalQuestions.value) * 100
    : 0,
);
const allAnswered = computed(
  () => answeredCount.value === totalQuestions.value,
);

// Submit answers
const submitAnswers = async () => {
  if (!allAnswered.value || !currentLesson.value) {
    toast.add({
      title: "Incomplete",
      description: "Please answer all questions before submitting",
      color: "error",
    });
    return;
  }

  stopTimer();

  // Convert answers: arrays (checkbox) to comma-separated strings
  const formattedAnswers: Record<number, string> = {};
  for (const [questionId, answer] of Object.entries(userAnswers.value)) {
    if (Array.isArray(answer)) {
      // Join array answers with comma
      formattedAnswers[parseInt(questionId)] = answer.join(",");
    } else {
      formattedAnswers[parseInt(questionId)] = answer;
    }
  }

  const result = await submitLessonAnswers(
    lessonId.value,
    formattedAnswers,
    timeSpent.value,
  );

  if (result) {
    lessonResult.value = result;
    showResult.value = true;

    // Show badge celebration if badges were earned
    if (result.newly_awarded_badges && result.newly_awarded_badges.length > 0) {
      awardedBadges.value = result.newly_awarded_badges;
      setTimeout(() => {
        showBadgeCelebration.value = true;
      }, 800);
    }
  } else {
    startTimer();
  }
};

// Reset lesson
const resetLesson = () => {
  showResult.value = false;
  lessonResult.value = null;
  userAnswers.value = {};
  timeSpent.value = 0;
  selectedTab.value = "1";
  startTimer();
};

// Continue to next lesson
// Continue to next lesson
const continueToNext = async () => {
  // Check if course was JUST completed (not reviewing)
  if (
    lessonResult.value?.course_completed &&
    !lessonResult.value?.next_lesson
  ) {
    await navigateTo(`/learning/${courseId.value}`);
    toast.add({
      title: "Congratulations! 🎉",
      description: "You have completed this course!",
      color: "success",
    });
    return;
  }

  // If lesson has no questions, get next lesson
  if (!currentLesson.value?.questions?.length) {
    const nextLessonData = await getNextLesson(lessonId.value);

    if (nextLessonData?.lesson_id) {
      await navigateTo(
        `/learning/${courseId.value}/lesson/${nextLessonData.lesson_id}`,
      );
    } else if (nextLessonData?.is_course_completed) {
      // Course is completed, show completion message
      await navigateTo(`/learning/${courseId.value}`);
      toast.add({
        title: "Course Completed! 🎉",
        description: "You have reached the end of this course!",
        color: "success",
      });
    } else {
      // No next lesson but course not completed
      await navigateTo(`/learning/${courseId.value}`);
      toast.add({
        title: "Well Done!",
        description: "You have completed all available lessons!",
        color: "success",
      });
    }
    return;
  }

  // Prioritize next_lesson from result if it exists
  if (lessonResult.value?.next_lesson?.lesson_id) {
    await navigateTo(
      `/learning/${courseId.value}/lesson/${lessonResult.value.next_lesson.lesson_id}`,
    );
  } else {
    // Fallback: call getNextLesson API
    const nextLessonData = await getNextLesson(lessonId.value);

    if (nextLessonData?.lesson_id) {
      await navigateTo(
        `/learning/${courseId.value}/lesson/${nextLessonData.lesson_id}`,
      );
    } else if (nextLessonData?.is_course_completed) {
      // Course is completed
      await navigateTo(`/learning/${courseId.value}`);
      toast.add({
        title: "Course Completed! 🎉",
        description: "You have reached the end of this course!",
        color: "success",
      });
    } else {
      // No next lesson available
      await navigateTo(`/learning/${courseId.value}`);
      toast.add({
        title: "Well Done!",
        description: "You have completed all available lessons!",
        color: "success",
      });
    }
  }
};

// Go back to course
const goBackToCourse = () => {
  stopTimer();
  navigateTo(`/learning/${courseId.value}`);
};

// Get continue button label - FIXED LOGIC
// Get continue button label
const getContinueButtonLabel = computed(() => {
  // Show "View Course" only if course JUST completed AND no next lesson
  if (
    lessonResult.value?.course_completed &&
    !lessonResult.value?.next_lesson
  ) {
    return "View Course";
  }

  // Check navigation info from backend
  const nav = currentLesson.value?.navigation;

  if (!nav?.next_lesson) {
    // No next lesson available
    const hierarchyInfo = nav?.hierarchy_info;

    // Check if current lesson is the last in its unit AND unit is last in section AND section is last in course
    if (
      hierarchyInfo?.is_last_lesson_in_unit &&
      hierarchyInfo?.is_last_unit_in_section &&
      hierarchyInfo?.is_last_section_in_course
    ) {
      return "Complete Course";
    }

    // Check if current lesson is the last in its unit AND unit is last in section (but not last section)
    if (
      hierarchyInfo?.is_last_lesson_in_unit &&
      hierarchyInfo?.is_last_unit_in_section
    ) {
      return "Complete Section";
    }

    // Check if current lesson is the last in its unit (but not last unit)
    if (hierarchyInfo?.is_last_lesson_in_unit) {
      return "Complete Unit";
    }
  }

  return "Next Lesson";
});

// Get continue button icon
// Get continue button icon
const getContinueButtonIcon = computed(() => {
  // Show trophy only if course JUST completed AND no next lesson
  if (
    lessonResult.value?.course_completed &&
    !lessonResult.value?.next_lesson
  ) {
    return "i-lucide-trophy";
  }

  const label = getContinueButtonLabel.value;
  if (label === "Complete Course") return "i-lucide-trophy";
  if (label === "Complete Section") return "i-lucide-check-check";
  if (label === "Complete Unit") return "i-lucide-check";

  return "i-lucide-arrow-right";
});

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

// Watch for lesson ID changes
watch(
  lessonId,
  async (newId, oldId) => {
    if (newId && newId !== oldId) {
      await loadLesson();
    }
  },
  { immediate: true },
);

// Cleanup on unmount
onUnmounted(() => {
  stopTimer();
});
</script>

<template>
  <div class="min-h-screen bg-default">
    <!-- Badge Celebration Component -->
    <BadgeCelebration
      v-model:show="showBadgeCelebration"
      :badges="awardedBadges"
    />

    <!-- Header -->
    <div
      v-if="!isLoading && currentLesson"
      class="sticky top-0 z-40 bg-gradient-to-r from-primary/10 via-secondary/5 to-background border-b border-default backdrop-blur-sm"
    >
      <UContainer class="py-4">
        <div class="flex items-center justify-between gap-4">
          <!-- Left: Back button and title -->
          <div class="flex items-center gap-3 min-w-0 flex-1">
            <UButton
              icon="i-lucide-arrow-left"
              variant="ghost"
              color="neutral"
              size="sm"
              square
              @click="goBackToCourse"
            />
            <div class="min-w-0 flex-1">
              <p class="text-xs text-muted">
                {{ currentLesson.navigation?.current_position?.section_title }}
                • {{ currentLesson.navigation?.current_position?.unit_title }}
              </p>
              <h1 class="text-base font-semibold text-highlighted truncate">
                {{ currentLesson.title }}
              </h1>
            </div>
          </div>

          <!-- Right: Timer -->
          <div v-if="!showResult" class="flex items-center gap-2">
            <UIcon name="i-lucide-timer" class="size-4 text-muted" />
            <span
              class="font-mono text-sm font-medium text-highlighted tabular-nums"
            >
              {{ formatTime(timeSpent) }}
            </span>
          </div>
        </div>
      </UContainer>
    </div>

    <!-- Loading State -->
    <SkeletonLoaderLessonSkeleton v-if="isLoading || !currentLesson" />

    <!-- Main Content -->
    <UContainer v-else class="py-6 sm:py-8">
      <!-- Result Screen -->
      <UCard v-if="showResult && lessonResult" class="max-w-2xl mx-auto">
        <div class="text-center py-8">
          <!-- Result Icon -->
          <div class="mb-6 flex justify-center">
            <div class="relative">
              <div
                :class="[
                  'absolute inset-0 rounded-full blur-xl',
                  lessonResult.is_passed ? 'bg-success/30' : 'bg-error/30',
                ]"
              />
              <div
                :class="[
                  'relative w-20 h-20 rounded-full flex items-center justify-center',
                  lessonResult.is_passed ? 'bg-success/20' : 'bg-error/20',
                ]"
              >
                <UIcon
                  :name="
                    lessonResult.is_passed
                      ? 'i-lucide-check-circle-2'
                      : 'i-lucide-x-circle'
                  "
                  :class="[
                    'size-12',
                    lessonResult.is_passed ? 'text-success' : 'text-error',
                  ]"
                />
              </div>
            </div>
          </div>

          <!-- Message -->
          <h2 class="text-2xl sm:text-3xl font-bold text-highlighted mb-3">
            {{ lessonResult.message }}
          </h2>

          <!-- Course Completion Message -->
          <p
            v-if="lessonResult.course_completed && !lessonResult.next_lesson"
            class="text-success font-semibold mb-2"
          >
            🎉 Course Completed! 🎉
          </p>

          <p v-else-if="lessonResult.is_passed" class="text-muted mb-8">
            Great job! You're ready to move forward.
          </p>
          <p v-else class="text-muted mb-8">
            Don't worry, you can try again to improve your score.
          </p>

          <!-- Stats Grid -->
          <div class="grid grid-cols-2 gap-3 sm:gap-4 mb-8">
            <div class="p-4 bg-elevated rounded-lg border border-default">
              <p class="text-xs text-muted mb-1">Score</p>
              <p class="text-2xl sm:text-3xl font-bold text-highlighted">
                {{ lessonResult.score }}%
              </p>
            </div>

            <div class="p-4 bg-elevated rounded-lg border border-default">
              <p class="text-xs text-muted mb-1">Correct</p>
              <p class="text-2xl sm:text-3xl font-bold text-primary">
                {{ lessonResult.correct_answers }}/{{
                  lessonResult.total_questions
                }}
              </p>
            </div>

            <div
              v-if="lessonResult.points_earned > 0"
              class="p-4 bg-elevated rounded-lg border border-default"
            >
              <p class="text-xs text-muted mb-1">Points</p>
              <p class="text-2xl sm:text-3xl font-bold text-warning">
                +{{ lessonResult.points_earned }}
              </p>
            </div>

            <div class="p-4 bg-elevated rounded-lg border border-default">
              <p class="text-xs text-muted mb-1">Time</p>
              <p class="text-2xl sm:text-3xl font-bold text-info">
                {{ formatTime(timeSpent) }}
              </p>
            </div>
          </div>

          <!-- Actions -->
          <div class="flex flex-col sm:flex-row gap-3 justify-center">
            <UButton
              v-if="!lessonResult.is_passed"
              label="Try Again"
              icon="i-lucide-rotate-ccw"
              variant="outline"
              color="neutral"
              size="lg"
              @click="resetLesson"
            />
            <UButton
              :label="getContinueButtonLabel"
              :icon="getContinueButtonIcon"
              trailing
              size="lg"
              @click="continueToNext"
            />
          </div>
        </div>
      </UCard>

      <!-- Lesson Content with Tabs -->
      <div v-else class="max-w-4xl mx-auto">
        <UTabs v-model="selectedTab" :items="tabItems" class="w-full">
          <!-- Content Tab -->
          <template #content>
            <div class="space-y-6 pt-6">
              <!-- Media -->
              <div
                v-if="currentLesson.video_url"
                class="rounded-lg overflow-hidden bg-elevated aspect-video"
              >
                <iframe
                  :src="currentLesson.video_url"
                  class="w-full h-full"
                  frameborder="0"
                  allowfullscreen
                  title="Lesson Video"
                />
              </div>

              <div
                v-else-if="currentLesson.image_url"
                class="rounded-lg overflow-hidden bg-elevated"
              >
                <img
                  :src="currentLesson.image_url"
                  :alt="currentLesson.title"
                  class="w-full object-cover"
                />
              </div>

              <!-- Content -->
              <UCard>
                <div class="space-y-4 bg-white">
                  <div>
                    <h1
                      class="text-2xl sm:text-3xl font-bold text-highlighted mb-2"
                    >
                      {{ currentLesson.title }}
                    </h1>
                    <p class="text-base text-muted">
                      {{ currentLesson.description }}
                    </p>
                  </div>

                  <div
                    v-if="currentLesson.content"
                    class="ck-content prose prose-invert max-w-none prose-p:text-muted prose-headings:text-highlighted prose-a:text-primary"
                    v-html="currentLesson.content"
                  />

                  <!-- Meta Info -->
                  <div
                    class="flex flex-wrap gap-4 pt-4 border-t border-default"
                  >
                    <div
                      v-if="currentLesson.duration"
                      class="flex items-center gap-2"
                    >
                      <UIcon name="i-lucide-clock" class="size-4 text-muted" />
                      <span class="text-sm text-muted"
                        >{{ currentLesson.duration }} min</span
                      >
                    </div>
                    <div class="flex items-center gap-2">
                      <UIcon name="i-lucide-layers" class="size-4 text-muted" />
                      <span class="text-sm text-muted capitalize">{{
                        currentLesson.lesson_type
                      }}</span>
                    </div>
                    <div
                      v-if="currentLesson.chest_after"
                      class="flex items-center gap-2"
                    >
                      <UIcon name="i-lucide-gift" class="size-4 text-warning" />
                      <span class="text-sm text-warning font-medium"
                        >Reward available</span
                      >
                    </div>
                    <div
                      v-if="currentLesson.is_completed"
                      class="flex items-center gap-2"
                    >
                      <UIcon
                        name="i-lucide-check-circle"
                        class="size-4 text-success"
                      />
                      <span class="text-sm text-success font-medium"
                        >Completed</span
                      >
                    </div>
                  </div>
                </div>
              </UCard>

              <!-- Next Action Button -->
              <UButton
                v-if="
                  currentLesson.questions?.length &&
                  currentLesson.questions.length > 0
                "
                label="Continue to Questions"
                icon="i-lucide-arrow-right"
                trailing
                block
                size="lg"
                @click="selectedTab = '1'"
              />
              <UButton
                v-else
                label="Complete Lesson"
                icon="i-lucide-check"
                trailing
                block
                size="lg"
                @click="continueToNext"
              />
            </div>
          </template>

          <!-- Questions Tab -->
          <template #questions>
            <div class="space-y-6 pt-6">
              <!-- Empty State -->
              <UCard v-if="currentLesson.questions.length === 0">
                <div class="text-center py-12">
                  <UIcon
                    name="i-lucide-inbox"
                    class="size-12 text-muted mx-auto mb-4"
                  />
                  <h3 class="text-lg font-semibold text-highlighted mb-2">
                    No Questions
                  </h3>
                  <p class="text-muted mb-6">
                    This lesson doesn't have any questions.
                  </p>
                  <UButton
                    label="Back to Lesson"
                    variant="outline"
                    @click="selectedTab = '0'"
                  />
                </div>
              </UCard>

              <!-- Questions List -->
              <template v-else>
                <div
                  v-for="(question, idx) in currentLesson.questions || []"
                  :key="question.questions_id"
                  class="space-y-3"
                >
                  <UCard>
                    <!-- Question Header -->
                    <div class="flex items-start gap-3 mb-4">
                      <div
                        class="flex-shrink-0 w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center"
                      >
                        <span class="text-sm font-bold text-primary">{{
                          idx + 1
                        }}</span>
                      </div>
                      <div class="flex-1 min-w-0">
                        <h3 class="font-semibold text-highlighted mb-1">
                          {{ question.title }}
                        </h3>
                        <p
                          v-if="question.description"
                          class="text-sm text-muted mb-2"
                        >
                          {{ question.description }}
                        </p>
                        <div class="flex items-center gap-2">
                          <UBadge
                            :label="question.question_type.toUpperCase()"
                            color="neutral"
                            variant="subtle"
                            size="xs"
                          />
                          <UBadge
                            :label="`${question.points} pts`"
                            color="warning"
                            variant="subtle"
                            size="xs"
                          />
                        </div>
                      </div>
                    </div>

                    <!-- Question Media -->
                    <div
                      v-if="question.video_url || question.image_url"
                      class="mb-4"
                    >
                      <div
                        v-if="question.video_url"
                        class="rounded-lg overflow-hidden bg-elevated aspect-video"
                      >
                        <iframe
                          :src="question.video_url"
                          class="w-full h-full"
                          frameborder="0"
                          allowfullscreen
                        />
                      </div>
                      <img
                        v-else-if="question.image_url"
                        :src="question.image_url"
                        :alt="question.title"
                        class="w-full rounded-lg"
                      />
                    </div>

                    <!-- Options -->
                    <div
                      v-if="question.question_type !== 'fill'"
                      class="space-y-2"
                    >
                      <button
                        v-for="(option, optIdx) in getQuestionOptions(question)"
                        :key="optIdx"
                        type="button"
                        class="w-full p-3 sm:p-4 rounded-lg border-2 transition-all text-left group hover:border-primary/50"
                        :class="[
                          isAnswerSelected(question.questions_id, option)
                            ? 'border-primary bg-primary/10'
                            : 'border-default hover:bg-elevated',
                        ]"
                        @click="
                          selectAnswer(
                            question.questions_id,
                            option,
                            question.question_type,
                          )
                        "
                      >
                        <div class="flex items-center gap-3">
                          <!-- Checkbox for multiple choice -->
                          <div
                            v-if="question.question_type === 'checkbox'"
                            class="flex-shrink-0 w-5 h-5 rounded border-2 transition-all flex items-center justify-center"
                            :class="[
                              isAnswerSelected(question.questions_id, option)
                                ? 'border-primary bg-primary'
                                : 'border-muted group-hover:border-highlighted',
                            ]"
                          >
                            <UIcon
                              v-if="
                                isAnswerSelected(question.questions_id, option)
                              "
                              name="i-lucide-check"
                              class="size-3 text-white"
                            />
                          </div>
                          <!-- Radio button for single choice -->
                          <div
                            v-else
                            class="flex-shrink-0 w-5 h-5 rounded-full border-2 transition-all flex items-center justify-center"
                            :class="[
                              isAnswerSelected(question.questions_id, option)
                                ? 'border-primary bg-primary'
                                : 'border-muted group-hover:border-highlighted',
                            ]"
                          >
                            <div
                              v-if="
                                isAnswerSelected(question.questions_id, option)
                              "
                              class="w-2 h-2 rounded-full bg-white"
                            />
                          </div>
                          <span class="text-sm sm:text-base text-highlighted">{{
                            option
                          }}</span>
                        </div>
                      </button>
                    </div>

                    <!-- Text input for fill-in-the-blank questions -->
                    <div v-else class="space-y-2">
                      <UInput
                        :model-value="
                          Array.isArray(userAnswers[question.questions_id])
                            ? ''
                            : (userAnswers[question.questions_id] as string) ||
                              ''
                        "
                        :placeholder="'Type your answer here...'"
                        size="lg"
                        autocomplete="off"
                        @update:model-value="
                          (value) =>
                            selectAnswer(
                              question.questions_id,
                              value as string,
                              'fill',
                            )
                        "
                      />
                    </div>

                    <!-- Explanation Preview (if provided) -->
                    <div
                      v-if="
                        question.explanation &&
                        userAnswers[question.questions_id]
                      "
                      class="mt-4 p-3 bg-info/10 border border-info/20 rounded-lg"
                    >
                      <div class="flex gap-2">
                        <UIcon
                          name="i-lucide-lightbulb"
                          class="size-4 text-info flex-shrink-0 mt-0.5"
                        />
                        <p class="text-sm text-muted">
                          {{ question.explanation }}
                        </p>
                      </div>
                    </div>
                  </UCard>
                </div>

                <!-- Progress Section -->
                <UCard>
                  <div class="space-y-3">
                    <div class="flex items-center justify-between text-sm">
                      <span class="font-medium text-muted">Your Progress</span>
                      <span class="font-semibold text-highlighted">
                        {{ answeredCount }}/{{ totalQuestions }} answered
                      </span>
                    </div>
                    <UProgress
                      :model-value="progressPercentage"
                      :color="allAnswered ? 'success' : 'primary'"
                      size="lg"
                    />
                  </div>
                </UCard>

                <!-- Submit Button -->
                <UButton
                  label="Submit Answers"
                  icon="i-lucide-send"
                  trailing
                  size="lg"
                  block
                  :loading="isSubmitting"
                  :disabled="!allAnswered"
                  @click="submitAnswers"
                />
              </template>
            </div>
          </template>
        </UTabs>
      </div>
    </UContainer>
  </div>
</template>

<style scoped>
.prose pre {
  white-space: pre-wrap;
}

.prose pre code {
  white-space: pre-wrap;
  display: block;
}
</style>
