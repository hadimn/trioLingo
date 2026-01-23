<!-- pages/profile.vue -->
<script setup lang="ts">
import type { FormSubmitEvent } from "@nuxt/ui";
import { UseDetails } from "~/composables/profile/useDetails";
import type { User, Stats } from "~~/types/User";

// Meta tags
definePageMeta({
  title: "Profile",
});

useSeoMeta({
  title: "Profile",
  description: "Manage your profile and account settings",
});

// Composables
const toast = useToast();

// Fetch user data
const { getUserDetails, updateUserDetails } = UseDetails();
const {
  data: userDetailsData,
  pending: loadingUser,
  error: userDetailsError,
  refresh,
} = getUserDetails();

const userData = computed(() => {
  if (userDetailsData.value?.status) {
    return userDetailsData.value.data;
  }
  return null;
});

// Tabs configuration - IMPORTANT: value should match what v-model uses
const tabs = [
  {
    label: "Overview",
    icon: "i-lucide-user",
    value: "0", // Changed to string index
    slot: "overview",
  },
  {
    label: "Earned Badges",
    icon: "i-simple-line-icons-badge",
    value: "1",
    slot: "Badges",
  },
  {
    label: "Edit Profile",
    icon: "i-lucide-edit",
    value: "2",
    slot: "edit",
  },
  {
    label: "Statistics",
    icon: "i-lucide-bar-chart-3",
    value: "3",
    slot: "stats",
  },
  {
    label: "Activity",
    icon: "i-lucide-activity",
    value: "4",
    slot: "activity",
  },
];

const activeTab = ref("0"); // Default to first tab

// Edit form state
const editState = reactive({
  name: "",
  phone: null as string | null,
  bio: null as string | null,
  profile_image: null as string | null,
});

// badges part
const { getUserAchievements } = useUserProfile(userData.value?.username || "");
const badges = ref<Achievement[]>([]);
const loadingBadges = ref(false);

// Watch for userData changes and populate editState when switching to edit tab
watch(
  [activeTab, userData],
  async ([newTab, newUserData]) => {
    if (newTab === "1" && newUserData) {
      // "1" is the edit tab
      editState.name = newUserData.name;
      editState.bio = newUserData.bio;
      editState.phone = newUserData.phone;
      editState.profile_image = newUserData.profile_image;
    }

    if (newUserData?.username) {
      loadingBadges.value = true;
      badges.value = await getUserAchievements();
      loadingBadges.value = false;
    }
  },
  { immediate: true }
);

// Image upload state
const selectedImage = ref<File | null>(null);
const imagePreview = ref<string | null>(null);
const fileInput = ref<HTMLInputElement | null>(null);

// Handle image selection
const handleImageSelect = (event: Event) => {
  const target = event.target as HTMLInputElement;
  const file = target.files?.[0];

  if (file) {
    if (file.size > 5 * 1024 * 1024) {
      toast.add({
        title: "Error",
        description: "Image size should be less than 5MB",
        color: "error",
      });
      return;
    }

    selectedImage.value = file;
    const reader = new FileReader();
    reader.onload = (e) => {
      imagePreview.value = e.target?.result as string;
    };
    reader.readAsDataURL(file);
  }
};

// Save profile changes
const isSaving = ref(false);

const saveProfile = async (event: FormSubmitEvent<User<Stats>>) => {
  isSaving.value = true;

  try {
    const formData = new FormData();

    formData.append("name", editState.name);

    if (editState.bio) {
      formData.append("bio", editState.bio);
    }

    if (editState.phone) {
      formData.append("phone", editState.phone);
    }

    if (selectedImage.value) {
      formData.append("profile_image", selectedImage.value);
    }

    selectedImage.value = null;
    imagePreview.value = null;

    const response = await updateUserDetails(formData);

    if (response.status) {
      toast.add({
        title: "Success",
        description: "Profile updated successfully",
        color: "success",
      });

      refresh();
    } else {
      throw new Error(response.message);
    }
  } catch (error) {
    toast.add({
      title: "Error",
      description: "Failed to update profile",
      color: "error",
    });
  } finally {
    isSaving.value = false;
  }
};

// Format date helper
const formatDate = (date: string | null) => {
  if (!date) return "N/A";
  return new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

// Mock activity data
const recentActivity = ref([
  {
    id: 1,
    type: "course_completed",
    title: "Completed JavaScript Fundamentals",
    date: "2024-03-15",
    icon: "i-lucide-check-circle",
    color: "success" as const,
  },
  {
    id: 2,
    type: "streak",
    title: `Achieved ${userData.value?.current_streak} day streak!`,
    date: `${userData.value?.last_activity_date}`,
    icon: "i-lucide-flame",
    color: "warning" as const,
  },
  {
    id: 3,
    type: "course_started",
    title: "Started Python for Data Science",
    date: "2024-03-13",
    icon: "i-lucide-play-circle",
    color: "info" as const,
  },
]);

// Statistics
const statistics = computed(() => [
  {
    label: "Courses Completed",
    value: `${userData.value?.stats?.courses_completed}`,
    icon: "i-lucide-graduation-cap",
    color: "primary" as const,
  },
  {
    label: "Current Streak",
    value: userData.value?.current_streak || 0,
    icon: "i-lucide-flame",
    color: "warning" as const,
  },
  {
    label: "Longest Streak",
    value: userData.value?.longest_streak || 0,
    icon: "i-lucide-trophy",
    color: "success" as const,
  },
  {
    label: "Courses In Progress",
    value: `${userData.value?.stats?.courses_in_progress}`,
    icon: "i-lucide-zap",
    color: "info" as const,
  },
]);

onMounted(() => {
  refresh();
});
</script>

<template>
  <div class="min-h-screen bg-default">
    <!-- Loading State -->
    <div v-if="loadingUser">
      <SkeletonLoaderProfileSkeleton />
    </div>

    <!-- Profile Content -->
    <div v-else-if="userData" class="pb-12">
      <!-- Profile Header -->
      <div
        class="bg-linear-to-br from-primary/10 via-secondary/5 to-background border-b border-default"
      >
        <UContainer class="py-12 lg:py-16">
          <div
            class="flex flex-col lg:flex-row gap-8 items-center lg:items-start"
          >
            <!-- Avatar Section -->
            <div class="flex flex-col items-center gap-4">
              <UAvatar
                :src="imagePreview || userData.profile_image || undefined"
                :alt="userData.name"
                size="3xl"
                class="ring-4 ring-elevated"
              />
              <div class="text-center lg:text-left">
                <h1 class="text-3xl font-bold text-highlighted">
                  {{ userData.name }}
                </h1>
                <p
                  v-if="userData.username"
                  class="border border-white/20 rounded-lg p-2 backdrop-blur-lg bg-white/10 dark:bg-white/5 shadow-lg text-lg font-bold mt-1 text-blue-600 dark:text-red-400"
                >
                  @{{ userData.username }}
                </p>
              </div>
            </div>

            <!-- User Info Cards -->
            <div class="flex-1 w-full">
              <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <UCard
                  v-for="stat in statistics"
                  :key="stat.label"
                  class="text-center"
                >
                  <div class="space-y-2">
                    <div class="flex justify-center">
                      <div class="p-3 rounded-full bg-elevated">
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

      <!-- Tabs Section -->
      <UContainer class="py-8">
        <UTabs v-model="activeTab" :items="tabs" class="w-full">
          <!-- Overview Tab -->
          <template #overview="{ item }">
            <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <!-- Account Information -->
              <div class="lg:col-span-2">
                <UCard>
                  <template #header>
                    <div class="flex items-center gap-2">
                      <UIcon name="i-lucide-user-circle" class="size-5" />
                      <h2 class="text-lg font-semibold">Account Information</h2>
                    </div>
                  </template>

                  <div class="space-y-4">
                    <div
                      class="flex items-center justify-between py-3 border-b border-default"
                    >
                      <div class="flex items-center gap-3">
                        <UIcon name="i-lucide-user" class="size-5 text-muted" />
                        <div>
                          <p class="text-sm text-muted">Full Name</p>
                          <p class="font-medium text-highlighted">
                            {{ userData.name }}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div
                      class="flex items-center justify-between py-3 border-b border-default"
                    >
                      <div class="flex items-center gap-3">
                        <UIcon
                          name="i-lucide-align-left"
                          class="size-5 text-muted"
                        />
                        <div>
                          <p class="text-sm text-muted">My Bio</p>
                          <p class="font-medium text-highlighted">
                            {{ userData.bio || "No bio available" }}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div
                      class="flex items-center justify-between py-3 border-b border-default"
                    >
                      <div class="flex items-center gap-3">
                        <UIcon name="i-lucide-mail" class="size-5 text-muted" />
                        <div>
                          <p class="text-sm text-muted">Email</p>
                          <p class="font-medium text-highlighted">
                            {{ userData.email }}
                          </p>
                        </div>
                      </div>
                      <UBadge
                        v-if="userData.email_verified_at"
                        label="Verified"
                        color="success"
                        variant="soft"
                        size="sm"
                      />
                      <UBadge
                        v-else
                        label="Not Verified"
                        color="warning"
                        variant="soft"
                        size="sm"
                      />
                    </div>

                    <div
                      class="flex items-center justify-between py-3 border-b border-default"
                    >
                      <div class="flex items-center gap-3">
                        <UIcon
                          name="i-lucide-calendar"
                          class="size-5 text-muted"
                        />
                        <div>
                          <p class="text-sm text-muted">Member Since</p>
                          <p class="font-medium text-highlighted">
                            {{ formatDate(userData.created_at) }}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div class="flex items-center justify-between py-3">
                      <div class="flex items-center gap-3">
                        <UIcon
                          name="i-lucide-activity"
                          class="size-5 text-muted"
                        />
                        <div>
                          <p class="text-sm text-muted">Last Active</p>
                          <p class="font-medium text-highlighted">
                            {{ formatDate(userData.last_activity_date) }}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </UCard>
              </div>

              <!-- Quick Stats Sidebar -->
              <div class="space-y-6">
                <UCard>
                  <template #header>
                    <div class="flex items-center gap-2">
                      <UIcon
                        name="i-lucide-flame"
                        class="size-5 text-warning"
                      />
                      <h2 class="text-lg font-semibold">Streak Status</h2>
                    </div>
                  </template>

                  <div class="space-y-4">
                    <div class="text-center p-4 bg-warning/10 rounded-lg">
                      <div class="flex items-center justify-center gap-2 mb-2">
                        <UIcon
                          name="i-lucide-flame"
                          class="size-8 text-warning"
                        />
                        <span class="text-4xl font-bold text-highlighted">
                          {{ userData.current_streak }}
                        </span>
                      </div>
                      <p class="text-sm text-muted">Day Streak</p>
                    </div>

                    <div
                      class="flex items-center justify-between p-3 bg-elevated rounded-lg"
                    >
                      <div class="flex items-center gap-2">
                        <UIcon
                          name="i-lucide-trophy"
                          class="size-5 text-success"
                        />
                        <span class="text-sm text-muted">Best Streak</span>
                      </div>
                      <span class="font-semibold text-highlighted">
                        {{ userData.longest_streak }} days
                      </span>
                    </div>
                  </div>
                </UCard>

                <UCard>
                  <template #header>
                    <h2 class="text-lg font-semibold">Quick Actions</h2>
                  </template>

                  <div class="space-y-2">
                    <UButton
                      label="Edit Profile"
                      icon="i-lucide-edit"
                      variant="soft"
                      block
                      @click="activeTab = '1'"
                    />
                    <UButton
                      label="Settings"
                      icon="i-lucide-settings"
                      variant="ghost"
                      color="neutral"
                      block
                      to="/settings"
                    />
                    <UButton
                      label="View Progress"
                      icon="i-lucide-trending-up"
                      variant="ghost"
                      color="neutral"
                      block
                      to="/progress"
                    />
                  </div>
                </UCard>
              </div>
            </div>
          </template>

          <!-- Badges Section -->
          <template #Badges>
            <div class="space-y-6">
              <!-- Loading State -->
              <div
                v-if="loadingBadges"
                class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
              >
                <UCard v-for="n in 6" :key="n">
                  <USkeleton class="h-32" />
                </UCard>
              </div>

              <!-- Badges Grid -->
              <div
                v-else-if="badges.length > 0"
                class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
              >
                <UCard
                  v-for="badge in badges"
                  :key="badge.badge_id"
                  class="hover:ring-2 hover:ring-warning/50 transition-all"
                >
                  <div class="flex flex-col items-center text-center gap-4">
                    <!-- Badge Icon -->
                    <div class="p-4 rounded-full bg-elevated">
                      <UAvatar :src="badge.icon" :alt="badge.name" size="3xl" />
                    </div>

                    <!-- Badge Info -->
                    <div class="space-y-2">
                      <h3 class="font-bold text-lg text-gold-500">
                        {{ badge.name }}
                      </h3>
                      <p :class="`text-sm text-${badge.color}`">
                        {{ badge.description }}
                      </p>

                      <!-- Badge Date with glass effect -->
                      <UBadge
                        :color="badge.color"
                        variant="soft"
                        size="sm"
                        class="backdrop-blur-sm"
                      >
                        <UIcon name="i-lucide-calendar" class="size-3 mr-1" />
                        {{ formatDate(badge.earned_at) }}
                      </UBadge>
                    </div>
                  </div>
                </UCard>
              </div>

              <!-- Empty State -->
              <UCard v-else>
                <UEmpty
                  icon="i-simple-line-icons-badge"
                  title="No Badges Yet"
                  description="Keep learning and completing courses to earn badges and achievements!"
                  :actions="[
                    {
                      label: 'Browse Courses',
                      icon: 'i-lucide-book-open',
                      to: '/courses',
                    },
                  ]"
                />
              </UCard>

              <!-- Badge Stats Card -->
              <UCard v-if="badges.length > 0">
                <template #header>
                  <div class="flex items-center justify-between">
                    <h3 class="text-lg font-semibold">Badge Statistics</h3>
                    <UBadge
                      :label="`${badges.length} Total`"
                      color="primary"
                      variant="soft"
                    />
                  </div>
                </template>

                <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div
                    v-for="color in ['primary', 'success', 'warning', 'info']"
                    :key="color"
                    class="text-center p-4 rounded-lg bg-elevated"
                  >
                    <p class="text-2xl font-bold text-highlighted">
                      {{ badges.filter((b) => b.color === color).length }}
                    </p>
                    <p class="text-sm text-muted capitalize">{{ color }}</p>
                  </div>
                </div>
              </UCard>
            </div>
          </template>

          <!-- Edit Profile Tab -->
          <template #edit>
            <UCard>
              <template #header>
                <h2 class="text-lg font-semibold">Edit Your Profile</h2>
              </template>

              <UForm :state="editState" @submit="saveProfile" class="space-y-6">
                <!-- Profile Image Upload -->
                <div class="flex flex-col items-center gap-4">
                  <UAvatar
                    :src="imagePreview || userData.profile_image || undefined"
                    :alt="editState.name"
                    size="3xl"
                  />
                  <div class="flex gap-2">
                    <UButton
                      label="Upload Photo"
                      icon="i-lucide-upload"
                      variant="soft"
                      size="sm"
                      type="button"
                      @click="fileInput?.click()"
                    />
                    <UButton
                      v-if="imagePreview"
                      label="Remove"
                      icon="i-lucide-x"
                      variant="ghost"
                      color="error"
                      size="sm"
                      type="button"
                      @click="
                        () => {
                          imagePreview = null;
                          selectedImage = null;
                        }
                      "
                    />
                  </div>
                  <input
                    ref="fileInput"
                    type="file"
                    accept="image/*"
                    class="hidden"
                    @change="handleImageSelect"
                  />
                  <p class="text-xs text-muted text-center">
                    JPG, PNG or GIF. Max size 5MB.
                  </p>
                </div>

                <USeparator />

                <!-- Form Fields -->
                <div class="grid grid-cols-1 md:grid-cols-1 gap-4">
                  <UFormField label="Full Name" name="name">
                    <UInput
                      v-model="editState.name"
                      icon="i-lucide-user"
                      placeholder="Enter your name"
                      class="w-full"
                    />
                  </UFormField>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-1 gap-4">
                  <UFormField label="Bio" name="bio" hint="Optional">
                    <UTextarea
                      v-model="editState.bio"
                      placeholder="Tell us about yourself..."
                      :rows="4"
                      class="w-full"
                    />
                  </UFormField>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-1 gap-4">
                  <UFormField label="Phone Number" name="phone" hint="Optional">
                    <UInput
                      v-model="editState.phone"
                      icon="i-lucide-phone"
                      placeholder="Enter your phone number"
                      class="w-full"
                    />
                  </UFormField>
                </div>

                <div class="flex justify-end gap-2 pt-4">
                  <UButton
                    label="Cancel"
                    variant="ghost"
                    color="neutral"
                    type="button"
                    @click="activeTab = '0'"
                  />
                  <UButton
                    type="submit"
                    label="Save Changes"
                    icon="i-lucide-save"
                    :loading="isSaving"
                  />
                </div>
              </UForm>
            </UCard>
          </template>

          <!-- Statistics Tab -->
          <template #stats>
            <div class="space-y-6">
              <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <UCard v-for="stat in statistics" :key="stat.label">
                  <div class="flex items-center gap-4">
                    <div class="p-3 rounded-full bg-elevated">
                      <UIcon :name="stat.icon" class="size-6" />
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

              <!-- Add more detailed statistics here -->
              <UCard>
                <template #header>
                  <h2 class="text-lg font-semibold">Learning Progress</h2>
                </template>
                <UEmpty
                  icon="i-lucide-bar-chart-3"
                  title="Coming Soon"
                  description="Detailed learning statistics will be available here."
                />
              </UCard>
            </div>
          </template>

          <!-- Activity Tab -->
          <template #activity>
            <UCard>
              <template #header>
                <h2 class="text-lg font-semibold">Recent Activity</h2>
              </template>

              <div class="space-y-3">
                <div
                  v-for="activity in recentActivity"
                  :key="activity.id"
                  class="flex items-center gap-4 p-3 rounded-lg hover:bg-elevated transition-colors"
                >
                  <div class="p-2 rounded-full bg-elevated">
                    <UIcon :name="activity.icon" class="size-5" />
                  </div>
                  <div class="flex-1">
                    <p class="font-medium text-highlighted">
                      {{ activity.title }}
                    </p>
                    <p class="text-sm text-muted">
                      {{ formatDate(activity.date) }}
                    </p>
                  </div>
                </div>
              </div>
            </UCard>
          </template>
        </UTabs>
      </UContainer>
    </div>

    <!-- Error State -->
    <UContainer v-else class="py-12">
      <UEmpty
        icon="i-lucide-alert-circle"
        title="Failed to load profile"
        :description="
          userDetailsError
            ? String(userDetailsError)
            : 'There was an error loading your profile data.'
        "
      >
        <template #actions>
          <UButton
            label="Try Again"
            icon="i-lucide-refresh-cw"
            @click="getUserDetails()"
            :loading="loadingUser"
            :disabled="loadingUser"
          />
        </template>
      </UEmpty>
    </UContainer>
  </div>
</template>
