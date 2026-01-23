<script setup lang="ts">
import type { NavigationMenuItem } from "@nuxt/ui";
import type { Course } from "~~/types/course";
import { useAuth } from "~/composables/auth/useAuth";
import { useCourseSearch } from "~/composables/useCourseSearch";
import { UseDetails } from "~/composables/profile/useDetails"; // Add this import

const { isAuthenticated, logout } = useAuth();
const { searchCourses } = useCourseSearch();
const { getUserDetails } = UseDetails(); // Initialize the composable

const toast = useToast();
const route = useRoute();

// Fetch user details
const {
  data: userResponse,
  pending: loadingUser,
  error: userError,
} = getUserDetails();

// Computed property to get user data
const userData = computed(() => userResponse.value?.data);

// Search functionality
const searchTerm = ref("");
const courses = ref<Course[]>([]);
const isSearching = ref(false);

function useDebounceFn(fn: Function, delay: number) {
  let timeoutId: NodeJS.Timeout;
  return (...args: any[]) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn(...args), delay);
  };
}

// Debounce search to avoid too many API calls
const debouncedSearch = useDebounceFn(async (term: string) => {
  if (!term || term.length < 2) {
    courses.value = [];
    return;
  }

  isSearching.value = true;
  const response = await searchCourses();

  if (response.status && response.data) {
    courses.value = response.data;
  } else {
    courses.value = [];
    toast.add({
      title: "Search Error",
      description: "Failed to search courses.",
      color: "error",
    });
  }
  isSearching.value = false;
}, 300);

watch(searchTerm, (newValue) => {
  debouncedSearch(newValue);
});

// Transform courses for InputMenu
const courseItems = computed(() => {
  return courses.value.map((course) => ({
    label: course.title,
    description: course.description,
    value: course.course_id,
    icon: "i-lucide-graduation-cap",
    course: course,
  }));
});

// Handle course selection
function onCourseSelect(item: any) {
  if (item?.value) {
    navigateTo(`/courses/${item.value}`);
  }
}

// Define your navigation items
const Navigationitems = computed<NavigationMenuItem[]>(() => [
  {
    label: "Learn",
    icon: "i-lucide-graduation-cap",
    to: "/learning",
    active: route.path === "/learn",
  },
  {
    label: "Practice",
    icon: "i-lucide-dumbbell",
    to: "/practice",
    active: route.path === "/practice",
  },
  {
    label: "Leaderboard",
    icon: "i-lucide-trophy",
    to: "/leaderboard",
    active: route.path === "/leaderboard",
  },
  {
    label: "Shop",
    icon: "i-lucide-shopping-bag",
    to: "/shop",
    active: route.path === "/shop",
  },
]);

// User dropdown menu items
const userMenuItems = computed(() => {
  const items = [
    [
      {
        label: "Profile",
        icon: "i-lucide-user",
        to: "/profile",
      },
      {
        label: "Settings",
        icon: "i-lucide-settings",
        to: "/settings",
      },
      {
        label: "Progress",
        icon: "i-lucide-trending-up",
        to: "/progress",
      },
    ],
    [
      {
        label: "Help",
        icon: "i-lucide-help-circle",
        to: "/help",
      },
    ],
    [
      {
        label: "Sign out",
        icon: "i-lucide-log-out",
        onSelect: async () => {
          console.log("Logging out...");
          const response = await logout();
          if (response.status) {
            toast.add({
              title: "Logged Out",
              description: "You have been successfully logged out.",
              color: "info",
            });
            navigateTo("/auth/login");
          } else {
            toast.add({
              title: "Logout Failed",
              description: response.message || "An unexpected error occurred.",
              color: "error",
            });
          }
        },
      },
    ],
  ];
  return items;
});
</script>

<template>
  <UHeader>
    <!-- Logo section -->
    <template #title>
      <div class="flex items-center gap-2">
        <UIcon name="i-bytesize-code" class="h-8 w-8 text-primary" />
        <span class="font-bold text-xl text-primary">TrioLingo</span>
      </div>
    </template>

    <!-- Center navigation & Search -->
    <div class="hidden lg:flex items-center gap-3 flex-1 max-w-2xl mx-4">
      <UNavigationMenu
        :items="Navigationitems"
        color="primary"
        variant="pill"
        highlight
        highlight-color="primary"
      />

      <!-- Desktop Search -->
      <UInputMenu
        v-if="isAuthenticated"
        v-model:search-term="searchTerm"
        :items="courseItems"
        :loading="isSearching"
        icon="i-lucide-search"
        placeholder="Search courses..."
        size="sm"
        class="flex-1 max-w-sm"
        ignore-filter
        @update:model-value="onCourseSelect"
      >
        <template #empty>
          <div class="text-center text-sm text-muted py-2">
            {{
              searchTerm.length < 2
                ? "Type to search courses..."
                : "No courses found"
            }}
          </div>
        </template>
      </UInputMenu>
    </div>

    <!-- Right side actions -->
    <template #right>
      <UColorModeButton />

      <template v-if="!isAuthenticated">
        <UButton
          label="Log in"
          variant="ghost"
          color="neutral"
          to="/auth/login"
          class="hidden sm:flex"
        />
        <UButton
          label="Sign up"
          color="primary"
          to="/auth/signup"
          class="hidden sm:flex"
        />
      </template>

      <template v-else>
        <!-- Streak badge with REAL DATA -->
        <!-- <UButton color="neutral" variant="ghost" icon="i-lucide-flame" class="hidden sm:flex">
          <template #trailing>
            <UBadge color="warning" variant="solid">
              {{ userData?.current_streak || 0 }}
            </UBadge>
          </template>
        </UButton> -->

        <UTooltip :text="`Longest streak: ${userData?.longest_streak || 0}`">
          <UButton
            color="neutral"
            variant="ghost"
            icon="i-lucide-flame"
            class="hidden sm:flex"
          >
            <template #trailing>
              <UBadge color="warning" variant="solid">
                {{ userData?.current_streak || 0 }}
              </UBadge>
            </template>
          </UButton>
        </UTooltip>

        <!-- User avatar with REAL DATA -->
        <UDropdownMenu :items="userMenuItems">
          <UAvatar
            :src="userData?.profile_image || undefined"
            :alt="userData?.name || 'User'"
            size="sm"
            class="cursor-pointer ring-4 ring-elevated flex justify-center items-center"
          />
        </UDropdownMenu>
      </template>
    </template>

    <!-- Mobile menu content -->
    <template #body>
      <!-- Mobile Search -->
      <div v-if="isAuthenticated" class="mb-4">
        <UInputMenu
          v-model:search-term="searchTerm"
          :items="courseItems"
          :loading="isSearching"
          icon="i-lucide-search"
          placeholder="Search courses..."
          size="md"
          ignore-filter
          class="w-full"
          @update:model-value="onCourseSelect"
        >
          <template #empty>
            <div class="text-center text-sm text-muted py-2">
              {{
                searchTerm.length < 2
                  ? "Type to search courses..."
                  : "No courses found"
              }}
            </div>
          </template>
        </UInputMenu>
      </div>

      <!-- Mobile navigation -->
      <UNavigationMenu
        :items="Navigationitems"
        orientation="vertical"
        class="-mx-2.5"
      />

      <!-- Mobile stats with REAL DATA -->
      <template v-if="!isAuthenticated">
        <!-- Empty state for non-authenticated users -->
      </template>
      <template v-else>
        <div class="mt-4 pt-4 border-t border-default space-y-2">
          <div class="flex items-center justify-between px-2.5">
            <div class="flex items-center gap-2">
              <UIcon name="i-lucide-flame" class="text-warning" />
              <span class="text-sm text-default">Day Streak</span>
            </div>
            <UBadge color="warning" variant="solid">
              {{ userData?.current_streak || 0 }}
            </UBadge>
          </div>
        </div>
      </template>

      <!-- Mobile user menu -->
      <template v-if="!isAuthenticated">
        <div class="mt-4 pt-4 border-t border-default space-y-2">
          <UButton
            label="Log in"
            variant="ghost"
            color="neutral"
            to="/auth/login"
            block
          />
          <UButton label="Sign up" color="primary" to="/auth/signup" block />
        </div>
      </template>
      <template v-else>
        <div class="mt-4 pt-4 border-t border-default">
          <UNavigationMenu
            :items="userMenuItems"
            orientation="vertical"
            class="-mx-2.5"
          />
        </div>
      </template>
    </template>
  </UHeader>
</template>
