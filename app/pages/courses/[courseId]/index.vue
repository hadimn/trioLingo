<!-- pages/courses/[courseId]/index.vue -->
<script setup lang="ts">
import { useCourseDetails } from "~/composables/course/useCourseDetails";
import { useAuth } from "~/composables/auth/useAuth";
import { useAuthUser } from "~/composables/global/useAuthUser";
import { UseEnrollCourse } from "~/composables/shop/useEnrollCourse";
import { useUnEnrollCourse } from "~/composables/shop/useUnEnrollCourse";
import Gpay from "~/components/payments/Gpay.vue";

const route = useRoute();
const courseId = computed(() => parseInt(route.params.courseId as string));

definePageMeta({
  title: "Course Details",
  layout: "default",
});

// Composables
const { getCourseDetails } = useCourseDetails(courseId);
const {
  data: courseResponse,
  pending: isLoading,
  error,
  refresh: fetchCourseDetails,
} = getCourseDetails();
const { isAuthenticated } = useAuth(); // Use isAuthenticated from useAuth
const { user } = useAuthUser();
const { enrollCourse, loading: enrolling } = UseEnrollCourse();
const {
  unenrollCourse,
  loading: unenrolling,
  error: unenrollError,
} = useUnEnrollCourse();
const toast = useToast();

// State
const activeTab = ref("0");

// Computed
const course = computed(() => courseResponse.value?.data);

// Parse topics from JSON string safely
const courseTopics = computed(() => {
  if (!course.value?.topics) return [];
  try {
    const parsed = JSON.parse(course.value.topics);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
});

// Course statistics
const courseStats = computed(() => {
  if (!course.value) return [];

  const stats = [];

  if (course.value.sections && course.value.sections.length > 0) {
    const totalUnits = course.value.sections.reduce(
      (sum, section) => sum + (section.units?.length || 0),
      0,
    );
    const totalLessons = course.value.sections.reduce(
      (sum, section) =>
        sum +
        (section.units?.reduce(
          (unitSum, unit) => unitSum + (unit.lessons?.length || 0),
          0,
        ) || 0),
      0,
    );

    stats.push(
      {
        icon: "i-lucide-layers",
        label: "Sections",
        value: course.value.sections.length,
        colorClass:
          "bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400",
      },
      {
        icon: "i-lucide-book-open",
        label: "Units",
        value: totalUnits,
        colorClass:
          "bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400",
      },
      {
        icon: "i-lucide-file-text",
        label: "Lessons",
        value: totalLessons,
        colorClass:
          "bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400",
      },
    );
  }

  if (course.value.total_duration) {
    const hours = Math.floor(course.value.total_duration / 60);
    const minutes = course.value.total_duration % 60;
    stats.push({
      icon: "i-lucide-clock",
      label: "Duration",
      value: hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`,
      colorClass:
        "bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400",
    });
  }

  if (course.value.enrollment_count) {
    stats.push({
      icon: "i-lucide-users",
      label: "Students",
      value: course.value.enrollment_count,
      colorClass:
        "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400",
    });
  }

  if (course.value.average_rating) {
    stats.push({
      icon: "i-lucide-star",
      label: "Rating",
      value: course.value.average_rating.toFixed(1),
      colorClass:
        "bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400",
    });
  }

  return stats;
});

// Tabs configuration
const tabs = computed(() => {
  const allTabs = [
    {
      label: "Overview",
      icon: "i-lucide-info",
      value: "0",
      slot: "overview",
    },
    {
      label: "Curriculum",
      icon: "i-lucide-book-open",
      value: "1",
      slot: "curriculum",
      badge: course.value?.sections?.length || 0,
    },
    {
      label: "Instructor",
      icon: "i-lucide-user",
      value: "2",
      slot: "instructor",
    },
    {
      label: "Settings",
      icon: "i-lucide-settings",
      value: "3",
      slot: "settings",
    },
  ];

  // Only show Settings tab if user is enrolled
  return course.value?.is_enrolled
    ? allTabs
    : allTabs.filter((tab) => tab.slot !== "settings");
});

// SEO
useSeoMeta({
  title: () =>
    course.value?.title
      ? `${course.value.title} - TrioLingo`
      : "Course Details - TrioLingo",
  description: () =>
    course.value?.description || "Learn more about this course",
  ogTitle: () => course.value?.title || "Course Details",
  ogDescription: () =>
    course.value?.description || "Learn more about this course",
  ogImage: () => course.value?.image_url || "/og-image.png",
  twitterCard: "summary_large_image",
});

// Helpers
const getLevelColor = (level: string) => {
  const colors = {
    beginner: "success",
    intermediate: "warning",
    advanced: "error",
  } as const;

  return colors[level as keyof typeof colors] || "neutral";
};

const getLevelIcon = (level: string) => {
  const icons = {
    beginner: "i-lucide-sprout",
    intermediate: "i-lucide-zap",
    advanced: "i-lucide-rocket",
  };

  return icons[level as keyof typeof icons] || "i-lucide-info";
};

const formatPrice = (price: number) => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(price);
};

// Actions
const enrollInCourse = async () => {
  if (!isAuthenticated.value) {
    toast.add({
      title: "Authentication Required",
      description: "Please login to enroll in this course",
      icon: "i-lucide-lock",
      color: "error",
    });
    navigateTo("/auth/login");
    return;
  }

  if (!course.value) return;

  try {
    const response = await enrollCourse(course.value.course_id);

    if (response.status) {
      toast.add({
        title: "Enrolled Successfully! 🎉",
        description:
          response.message || "You can now start learning this course",
        icon: "i-lucide-check-circle-2",
        color: "success",
      });

      // Refresh course details to update enrollment status
      await fetchCourseDetails();

      // Optionally redirect to learning page
      // setTimeout(() => {
      //   navigateTo(`/learning/${course.value.course_id}`);
      // }, 1500);
    } else {
      // Handle specific error cases
      toast.add({
        title: "Enrollment Failed",
        description: response.message || "Unable to enroll in this course",
        icon: "i-lucide-alert-circle",
        color: "error",
      });
    }
  } catch (error: any) {
    // Handle network or unexpected errors
    const errorMessage =
      error?.data?.message ||
      error?.message ||
      "Something went wrong. Please try again.";

    toast.add({
      title: "Enrollment Error",
      description: errorMessage,
      icon: "i-lucide-x-circle",
      color: "error",
      duration: 5000,
    });
  }
};

// unerollcourse
const unenrollInCourse = async (courseId: number) => {
  try {
    const response = await unenrollCourse(courseId);

    if (response.status) {
      toast.add({
        title: "Unenrolled Successfully!",
        description: "You have successfully unenrolled from this course.",
        icon: "i-lucide-check-circle-2",
        color: "success",
        duration: 3000,
      });

      await fetchCourseDetails();
    }
  } catch (error: any) {
    toast.add({
      title: "Unenrollment Failed",
      description: error.message || "Something went wrong. Please try again.",
      icon: "i-lucide-alert-circle",
      color: "error",
      duration: 5000,
    });
  }
};

const shareCourse = async () => {
  try {
    if (navigator.share && course.value) {
      await navigator.share({
        title: course.value.title,
        text: course.value.description,
        url: window.location.href,
      });
    } else {
      await navigator.clipboard.writeText(window.location.href);
      toast.add({
        title: "Link Copied!",
        description: "Course link copied to clipboard",
        icon: "i-lucide-copy",
        color: "success",
      });
    }
  } catch (error) {
    console.error("Error sharing:", error);
  }
};

// Handle successful payment from Google Pay
const handlePaymentSuccess = async (paymentData: any) => {
  console.log("Payment successful:", paymentData);

  // Refresh course details to update enrollment status
  await fetchCourseDetails();

  // Show success message
  toast.add({
    title: "Welcome to the Course! 🎉",
    description: "Payment successful! Redirecting to course...",
    icon: "i-lucide-party-popper",
    color: "success",
    duration: 3000,
  });

  // Redirect to learning page after a short delay
  // setTimeout(() => {
  //   navigateTo(`/learning/${course.value?.course_id}`);
  // }, 2000);
};

// Handle payment failure
const handlePaymentFailed = (errorData: any) => {
  console.error("Payment failed:", errorData);

  toast.add({
    title: "Payment Failed",
    description:
      errorData.message || "Unable to process payment. Please try again.",
    icon: "i-lucide-x-circle",
    color: "error",
    duration: 5000,
  });
};

// Watchers
watch(error, (newError) => {
  if (newError) {
    toast.add({
      title: "Error Loading Course",
      description: String(newError),
      icon: "i-lucide-alert-triangle",
      color: "error",
      duration: 5000,
    });
  }
});

// Lifecycle
onMounted(() => {
  if (!courseResponse.value) {
    fetchCourseDetails();
  }
});
</script>

<template>
  <div class="min-h-screen bg-default">
    <!-- Loading State -->
    <SkeletonLoaderCourseDetailsSkeleton v-if="isLoading" />

    <!-- Error State -->
    <div v-else-if="error && !course" class="py-16">
      <UContainer>
        <UCard class="max-w-lg mx-auto">
          <UEmpty
            icon="i-lucide-alert-circle"
            title="Course Not Found"
            :description="String(error)"
          >
            <template #actions>
              <div class="flex gap-3">
                <UButton
                  label="Browse Courses"
                  icon="i-lucide-library"
                  to="/courses"
                  color="primary"
                />
                <UButton
                  label="Go Home"
                  icon="i-lucide-home"
                  to="/"
                  variant="outline"
                  color="neutral"
                />
              </div>
            </template>
          </UEmpty>
        </UCard>
      </UContainer>
    </div>

    <!-- Course Details -->
    <div v-else-if="course">
      <!-- Hero Header -->
      <div
        class="bg-gradient-to-br from-primary/10 via-secondary/5 to-background border-b border-default"
      >
        <UContainer class="py-12 lg:py-16">
          <div class="grid lg:grid-cols-3 gap-8 items-start">
            <!-- Course Image -->
            <div class="lg:col-span-1">
              <div class="sticky top-4">
                <div
                  class="relative aspect-video rounded-xl overflow-hidden bg-elevated shadow-xl border border-default group"
                >
                  <img
                    v-if="course.image_url"
                    :src="course.image_url"
                    :alt="course.title"
                    class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div
                    v-else
                    class="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/20 to-secondary/20"
                  >
                    <UIcon
                      name="i-lucide-graduation-cap"
                      class="size-24 text-primary opacity-50"
                    />
                  </div>

                  <!-- Level Badge -->
                  <div class="absolute top-4 left-4">
                    <UBadge
                      :label="course.level"
                      :color="getLevelColor(course.level)"
                      :icon="getLevelIcon(course.level)"
                      variant="solid"
                      size="lg"
                      class="capitalize shadow-lg backdrop-blur-sm"
                    />
                  </div>

                  <!-- Price Badge -->
                  <div v-if="course.pricing" class="absolute bottom-4 right-4">
                    <UBadge
                      v-if="course.pricing.is_free"
                      label="Free"
                      color="success"
                      variant="solid"
                      size="lg"
                      icon="i-lucide-gift"
                      class="shadow-lg backdrop-blur-sm"
                    />
                    <UBadge
                      v-else
                      :label="
                        formatPrice(
                          course.pricing.discount_price || course.pricing.price,
                        )
                      "
                      color="primary"
                      variant="solid"
                      size="lg"
                      icon="i-lucide-tag"
                      class="shadow-lg backdrop-blur-sm"
                    />
                  </div>
                </div>

                <!-- Action Buttons -->
                <div class="mt-6 space-y-3">
                  <UButton
                    v-if="isAuthenticated && course.is_enrolled"
                    label="Continue Learning"
                    icon="i-lucide-play-circle"
                    size="xl"
                    color="primary"
                    block
                    @click="navigateTo(`/learning/${course.course_id}`)"
                  />
                  <!-- Not Enrolled - Show appropriate enrollment method -->
                  <template v-else-if="isAuthenticated">
                    <!-- Free Course - Traditional Enroll Button -->
                    <UButton
                      v-if="course.pricing?.is_free"
                      label="Enroll for Free"
                      icon="i-lucide-graduation-cap"
                      size="xl"
                      color="primary"
                      block
                      :loading="enrolling"
                      @click="enrollInCourse"
                    />

                    <!-- Paid Course - Google Pay Button -->
                    <div v-else class="space-y-2">
                      <div
                        class="p-4 bg-primary/10 border border-primary/20 rounded-lg"
                      >
                        <div class="flex items-center gap-2 mb-2">
                          <UIcon
                            name="i-lucide-credit-card"
                            class="size-5 text-primary"
                          />
                          <span class="font-semibold text-highlighted">
                            Pay to Enroll
                          </span>
                        </div>
                        <p class="text-sm text-muted mb-3">
                          Complete payment to enroll in this course and start
                          learning immediately.
                        </p>
                        <!-- Only show Google Pay if price is valid and positive -->
                        <Gpay
                          v-if="
                            (course.pricing?.discount_price ||
                              course.pricing?.price ||
                              0) > 0
                          "
                          :amount="
                            course.pricing?.discount_price ||
                            course.pricing?.price ||
                            0
                          "
                          :course-id="course.course_id"
                          currency="usd"
                          :order-label="`Enroll in ${course.title}`"
                          @payment-success="handlePaymentSuccess"
                          @payment-failed="handlePaymentFailed"
                        />
                        <!-- Show error message if price is invalid -->
                        <UAlert
                          v-else
                          icon="i-lucide-alert-triangle"
                          color="warning"
                          title="Price Not Available"
                          description="This course pricing is not configured correctly. Please contact support."
                        />
                      </div>
                    </div>
                  </template>
                  <UButton
                    v-else
                    label="Login to Enroll"
                    icon="i-lucide-log-in"
                    size="xl"
                    color="primary"
                    block
                    :to="`/auth/login?redirect=/courses/${course.course_id}`"
                  />

                  <UButton
                    label="Share Course"
                    icon="i-lucide-share-2"
                    variant="outline"
                    color="neutral"
                    size="lg"
                    block
                    @click="shareCourse"
                  />
                </div>

                <!-- Quick Info Card -->
                <UCard class="mt-6">
                  <template #header>
                    <div class="flex items-center gap-2">
                      <UIcon
                        name="i-lucide-sparkles"
                        class="size-5 text-primary"
                      />
                      <h3 class="font-semibold text-highlighted">Quick Info</h3>
                    </div>
                  </template>

                  <div class="space-y-3">
                    <div
                      class="flex items-center justify-between py-2 border-b border-default"
                    >
                      <span class="text-sm text-muted">Level</span>
                      <UBadge
                        :label="course.level"
                        :color="getLevelColor(course.level)"
                        variant="soft"
                        size="sm"
                        class="capitalize"
                      />
                    </div>

                    <div
                      class="flex items-center justify-between py-2 border-b border-default"
                    >
                      <span class="text-sm text-muted">Language</span>
                      <span
                        class="text-sm font-semibold text-highlighted capitalize"
                      >
                        {{ course.language }}
                      </span>
                    </div>

                    <div
                      class="flex items-center justify-between py-2 border-b border-default"
                    >
                      <span class="text-sm text-muted">Topic</span>
                      <span class="flex justify-between flex-column gap-2">
                        <span
                          v-for="topic in course.topics"
                          style="font-size: 10px"
                          class="p-1 border bg-gold-500 rounded-lg capitalize"
                        >
                          {{ topic }}
                        </span>
                      </span>
                    </div>

                    <div class="flex items-center justify-between py-2">
                      <span class="text-sm text-muted">Created</span>
                      <span class="text-sm font-semibold text-highlighted">
                        {{
                          new Date(course.created_at).toLocaleDateString(
                            "en-US",
                            { month: "short", year: "numeric" },
                          )
                        }}
                      </span>
                    </div>
                  </div>
                </UCard>
              </div>
            </div>

            <!-- Course Info -->
            <div class="lg:col-span-2 space-y-6">
              <!-- Topics Pills -->
              <div v-if="courseTopics.length" class="flex flex-wrap gap-2">
                <UBadge
                  v-for="(topic, index) in courseTopics.slice(0, 5)"
                  :key="index"
                  :label="topic"
                  color="primary"
                  variant="soft"
                  size="sm"
                />
                <UBadge
                  v-if="courseTopics.length > 5"
                  :label="`+${courseTopics.length - 5}`"
                  color="neutral"
                  variant="soft"
                  size="sm"
                />
              </div>

              <!-- Title -->
              <div>
                <h1
                  class="text-4xl lg:text-5xl font-bold text-highlighted leading-tight mb-3"
                >
                  {{ course.title }}
                </h1>

                <p class="text-lg text-muted leading-relaxed">
                  {{ course.description }}
                </p>
              </div>

              <!-- Stats Grid -->
              <div
                v-if="courseStats.length > 0"
                class="grid grid-cols-2 md:grid-cols-3 gap-4"
              >
                <UCard
                  v-for="stat in courseStats"
                  :key="stat.label"
                  class="text-center"
                >
                  <div class="space-y-2">
                    <div class="flex justify-center">
                      <div :class="['p-3 rounded-lg', stat.colorClass]">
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

      <!-- Main Content with Tabs -->
      <UContainer class="py-8">
        <UTabs v-model="activeTab" :items="tabs" class="w-full">
          <!-- Overview Tab -->
          <template #overview>
            <div class="space-y-6">
              <!-- Description -->
              <UCard>
                <template #header>
                  <div class="flex items-center gap-2">
                    <UIcon name="i-lucide-align-left" class="size-5" />
                    <h2 class="text-xl font-bold text-highlighted">
                      About This Course
                    </h2>
                  </div>
                </template>

                <div class="prose dark:prose-invert max-w-none">
                  <p class="text-muted leading-relaxed">
                    {{ course.description }}
                  </p>
                </div>
              </UCard>

              <!-- Topics -->
              <UCard v-if="courseTopics.length">
                <template #header>
                  <div class="flex items-center gap-2">
                    <UIcon name="i-lucide-tags" class="size-5" />
                    <h2 class="text-xl font-bold text-highlighted">
                      What You'll Learn
                    </h2>
                  </div>
                </template>

                <div class="flex flex-wrap gap-2">
                  <UBadge
                    v-for="(topic, index) in courseTopics"
                    :key="index"
                    :label="topic"
                    variant="soft"
                    color="neutral"
                  />
                </div>
              </UCard>

              <!-- Course Details Grid -->
              <div class="grid md:grid-cols-2 gap-4">
                <UCard>
                  <div class="flex items-start gap-3">
                    <div class="p-2 rounded-lg bg-primary/10">
                      <UIcon
                        name="i-lucide-signal"
                        class="size-5 text-primary"
                      />
                    </div>
                    <div>
                      <div class="text-sm font-medium text-muted">
                        Difficulty Level
                      </div>
                      <div
                        class="text-base font-semibold text-highlighted capitalize"
                      >
                        {{ course.level }}
                      </div>
                    </div>
                  </div>
                </UCard>

                <UCard>
                  <div class="flex items-start gap-3">
                    <div class="p-2 rounded-lg bg-primary/10">
                      <UIcon
                        name="i-lucide-globe"
                        class="size-5 text-primary"
                      />
                    </div>
                    <div>
                      <div class="text-sm font-medium text-muted">Language</div>
                      <div
                        class="text-base font-semibold text-highlighted capitalize"
                      >
                        {{ course.language }}
                      </div>
                    </div>
                  </div>
                </UCard>
              </div>
            </div>
          </template>

          <!-- Curriculum Tab -->
          <template #curriculum>
            <div
              v-if="course.sections && course.sections.length > 0"
              class="space-y-4"
            >
              <UAccordion
                :items="
                  course.sections.map((section, index) => ({
                    label: section.title,
                    icon: 'i-lucide-folder',
                    slot: `section-${index}`,
                    value: String(index),
                  }))
                "
                multiple
              >
                <template
                  v-for="(section, sectionIndex) in course.sections"
                  :key="sectionIndex"
                  #[`section-${sectionIndex}`]
                >
                  <div class="space-y-3">
                    <p class="text-sm text-muted mb-4">
                      {{ section.description }}
                    </p>

                    <div
                      v-if="section.units && section.units.length > 0"
                      class="space-y-2"
                    >
                      <div
                        v-for="(unit, unitIndex) in section.units"
                        :key="unitIndex"
                        class="p-3 rounded-lg bg-elevated border border-default hover:border-primary/50 transition-colors"
                      >
                        <div class="flex items-start gap-3">
                          <div class="p-2 rounded-lg bg-primary/10 shrink-0">
                            <UIcon
                              name="i-lucide-book-open"
                              class="size-4 text-primary"
                            />
                          </div>
                          <div class="flex-1 min-w-0">
                            <h4 class="font-semibold text-highlighted mb-1">
                              {{ unit.title }}
                            </h4>
                            <div
                              v-if="unit.lessons && unit.lessons.length > 0"
                              class="space-y-1"
                            >
                              <div
                                v-for="(lesson, lessonIndex) in unit.lessons"
                                :key="lessonIndex"
                                class="flex items-center gap-2 text-sm text-muted"
                              >
                                <UIcon
                                  name="i-lucide-play-circle"
                                  class="size-3"
                                />
                                <span>{{ lesson.title }}</span>
                              </div>
                            </div>
                          </div>
                          <UBadge
                            v-if="unit.lessons"
                            :label="`${unit.lessons.length} lessons`"
                            variant="soft"
                            size="sm"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </template>
              </UAccordion>
            </div>
            <UEmpty
              v-else
              icon="i-lucide-book-open"
              title="Curriculum Coming Soon"
              description="The course curriculum is being prepared and will be available soon."
            />
          </template>

          <!-- Instructor Tab -->
          <template #instructor>
            <UCard>
              <UEmpty
                icon="i-lucide-user"
                title="Instructor Information"
                description="Instructor details will be available soon."
              />
            </UCard>
          </template>

          <!-- settings and hid it if hid = true -->

          <template #settings>
            <UCard>
              <template #header>
                <div class="flex items-center gap-2">
                  <UIcon name="i-lucide-settings" class="size-5" />
                  <h2 class="text-xl font-bold text-highlighted">
                    Course Settings
                  </h2>
                </div>
              </template>
              <div class="space-y-4">
                <p class="text-muted">
                  Here you can manage your enrollment for this course.
                </p>
                <UButton
                  label="Unenroll from Course"
                  icon="i-lucide-log-out"
                  color="error"
                  variant="outline"
                  :loading="unenrolling"
                  @click="unenrollInCourse(course.course_id)"
                />
              </div>
            </UCard>
          </template>
        </UTabs>
      </UContainer>
    </div>
  </div>
</template>
