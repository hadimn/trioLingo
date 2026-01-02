<script setup lang="ts">
import type { NavigationMenuItem } from "@nuxt/ui";
import { useAuth } from "~/composables/auth/useAuth";

const { isAuthenticated, logout } = useAuth();

const toast = useToast();

const route = useRoute();

// Define your navigation items
const Navigationitems = computed<NavigationMenuItem[]>(() => [
  {
    label: "Learn",
    icon: "i-lucide-graduation-cap",
    to: "/learn",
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
              title: 'Logged Out',
              description: 'You have been successfully logged out.',
              color: 'info'
            })
            navigateTo("/auth/login");
          } else {
            toast.add({
              title: 'Logout Failed',
              description: response.message || 'An unexpected error occurred.',
              color: 'error'
            })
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

    <!-- Center navigation -->
    <UNavigationMenu :items="Navigationitems" color="primary" variant="pill" highlight highlight-color="primary"
      class="hidden lg:flex" />

    <!-- Right side actions -->
    <template #right>
      <UColorModeButton />

      <template v-if="!isAuthenticated">
        <UButton label="Log in" variant="ghost" color="neutral" to="/auth/login" class="hidden sm:flex" />
        <UButton label="Sign up" color="primary" to="/auth/signup" class="hidden sm:flex" />
      </template>

      <template v-else>
        <!-- Streak badge -->
        <UButton color="neutral" variant="ghost" icon="i-lucide-flame" class="hidden sm:flex">
          <template #trailing>
            <UBadge color="warning" variant="solid">7</UBadge>
          </template>
        </UButton>

        <!-- Lingots -->
        <UButton variant="ghost" color="neutral" icon="i-lucide-gem" class="hidden sm:flex">
          <template #trailing>
            <span class="font-semibold text-default">500</span>
          </template>
        </UButton>

        <!-- User avatar -->
        <UDropdownMenu :items="userMenuItems">
          <UAvatar src="https://avatars.githubusercontent.com/u/739984?v=4" alt="User" size="sm"
            class="cursor-pointer" />
        </UDropdownMenu>
      </template>
    </template>

    <!-- Mobile menu content -->
    <template #body>
      <!-- Mobile navigation -->
      <UNavigationMenu :items="Navigationitems" orientation="vertical" class="-mx-2.5" />

      <!-- Mobile stats -->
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
            <UBadge color="warning" variant="solid">7</UBadge>
          </div>
          <div class="flex items-center justify-between px-2.5">
            <div class="flex items-center gap-2">
              <UIcon name="i-lucide-gem" class="text-primary" />
              <span class="text-sm text-default">Lingots</span>
            </div>
            <span class="font-semibold text-sm text-default">500</span>
          </div>
        </div>
      </template>

      <!-- Mobile user menu -->
      <template v-if="!isAuthenticated">
        <div class="mt-4 pt-4 border-t border-default space-y-2">
          <UButton label="Log in" variant="ghost" color="neutral" to="/auth/login" block />
          <UButton label="Sign up" color="primary" to="/auth/signup" block />
        </div>
      </template>
      <template v-else>
        <div class="mt-4 pt-4 border-t border-default">
          <UNavigationMenu :items="userMenuItems" orientation="vertical" class="-mx-2.5" />
        </div>
      </template>
    </template>
  </UHeader>
</template>
