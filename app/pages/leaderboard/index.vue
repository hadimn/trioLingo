<script setup lang="ts">
import type { TableColumn } from "@nuxt/ui";
import { useLeaderboard } from "~/composables/leaderboard/useLeaderboard";
import type { LeaderboardUser } from "~~/types/Leaderboard/leaderboard";

// Meta tags
definePageMeta({
  title: "Leaderboard",
});

useSeoMeta({
  title: "Leaderboard - TrioLingo",
  description:
    "See how you rank among other learners and compete for the top spot",
});

// Composables
const toast = useToast();
const { allUsers, myRank, stats, isLoading, error, initializeLeaderboard } =
  useLeaderboard();

// State
const searchQuery = ref("");
const selectedPeriod = ref<"all-time" | "monthly" | "weekly">("all-time");

// Periods filter
const periods = [
  { label: "All Time", value: "all-time" as const, icon: "i-lucide-trophy" },
  { label: "This Month", value: "monthly" as const, icon: "i-lucide-calendar" },
  {
    label: "This Week",
    value: "weekly" as const,
    icon: "i-lucide-calendar-days",
  },
];

// Table columns
const columns: TableColumn<LeaderboardUser>[] = [
  {
    accessorKey: "rank",
    header: "Rank",
    cell: ({ row }) => {
      const rank = row.getValue("rank") as number;
      return `#${rank}`;
    },
  },
  {
    accessorKey: "username",
    header: "User",
  },
  {
    accessorKey: "current_streak",
    header: "Streak",
    meta: {
      class: {
        td: "text-center",
        th: "text-center",
      },
    },
  },
  {
    accessorKey: "total_points",
    header: "Points",
    cell: ({ row }) => {
      const points = row.getValue("total_points") as number;
      return new Intl.NumberFormat("en-US").format(points);
    },
    meta: {
      class: {
        td: "text-right font-semibold",
        th: "text-right",
      },
    },
  },
];

// Filtered data based on search
const filteredData = computed(() => {
  if (!searchQuery.value) return allUsers.value;
  return allUsers.value.filter((user) =>
    user.username.toLowerCase().includes(searchQuery.value.toLowerCase())
  );
});

// Get top 3 users
const topThree = computed(() => allUsers.value.slice(0, 3));

const firstPlace = computed(() => topThree.value[0]!);
const secondPlace = computed(() => topThree.value[1]!);
const thirdPlace = computed(() => topThree.value[2]!);

// Get rank badge color
// const getRankBadgeColor = (rank: number): 'warning' | 'neutral' | 'error' => {
//   if (rank === 1) return 'warning'
//   if (rank === 2) return 'neutral'
//   if (rank === 3) return 'error'
//   return 'neutral'
// }

// Get rank icon
const getRankIcon = (rank: number): string | null => {
  if (rank === 1) return "i-lucide-crown";
  if (rank === 2) return "i-lucide-medal";
  if (rank === 3) return "i-lucide-award";
  return null;
};

// Navigate to user profile
const navigateToProfile = (username: string) => {
  navigateTo(`/users/${username}`);
};

// Watch period changes
watch(selectedPeriod, () => {
  // TODO: Implement period filtering when backend supports it
  initializeLeaderboard();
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

// Initialize
onMounted(() => {
  initializeLeaderboard();
});
</script>

<template>
  <div class="min-h-screen bg-default">
    <!-- Loading State -->
    <SkeletonLoaderLeaderBoardSkeleton v-if="isLoading" />
    <div v-else class="min-h-screen bg-default">
      <!-- Hero Section -->
      <div
        class="bg-linear-to-br from-primary/10 via-secondary/5 to-background border-b border-default"
      >
        <UContainer class="py-12 lg:py-16">
          <div class="flex flex-col gap-6">
            <div class="space-y-4">
              <div class="flex items-center gap-3">
                <UIcon name="i-lucide-trophy" class="size-12 text-primary" />
                <h1 class="text-4xl lg:text-5xl font-bold text-highlighted">
                  Leaderboard
                </h1>
              </div>
              <p class="text-lg text-muted max-w-2xl">
                See how you rank among other learners and compete for the top
                spot. Keep learning to climb higher!
              </p>
            </div>

            <!-- Period Filter -->
            <div class="flex flex-wrap gap-2">
              <UButton
                v-for="period in periods"
                :key="period.value"
                :label="period.label"
                :icon="period.icon"
                :variant="selectedPeriod === period.value ? 'solid' : 'outline'"
                :color="selectedPeriod === period.value ? 'primary' : 'neutral'"
                @click="selectedPeriod = period.value"
              />
            </div>
          </div>
        </UContainer>
      </div>

      <!-- Main Content -->
      <UContainer class="py-8">
        <!-- My Rank Card (if user is logged in) -->
        <div v-if="myRank" class="mb-8">
          <UCard>
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-4">
                <div class="flex items-center gap-2">
                  <UIcon
                    v-if="getRankIcon(myRank.rank)"
                    :name="getRankIcon(myRank.rank)!"
                    :class="[
                      'size-8',
                      myRank.rank === 1
                        ? 'text-warning'
                        : myRank.rank === 2
                        ? 'text-neutral'
                        : 'text-error',
                    ]"
                  />
                  <span class="text-3xl font-bold text-highlighted"
                    >#{{ myRank.rank }}</span
                  >
                </div>
                <div>
                  <p class="text-sm text-muted">Your Rank</p>
                  <p class="font-semibold text-highlighted">
                    @{{ myRank.username }}
                  </p>
                </div>
              </div>
              <div class="flex items-center gap-6">
                <div class="text-right">
                  <p class="text-sm text-muted">Streak</p>
                  <div class="flex items-center gap-2 justify-end">
                    <UIcon name="i-lucide-flame" class="size-5 text-warning" />
                    <span class="text-xl font-bold text-highlighted">{{
                      myRank.current_streak
                    }}</span>
                  </div>
                </div>
                <div class="text-right">
                  <p class="text-sm text-muted">Total Points</p>
                  <span class="text-xl font-bold text-primary">
                    {{
                      new Intl.NumberFormat("en-US").format(myRank.total_points)
                    }}
                  </span>
                </div>
              </div>
            </div>
          </UCard>
        </div>

        <!-- Top 3 Podium -->
        <div v-if="topThree.length >= 3" class="mb-12">
          <h2 class="text-2xl font-bold text-highlighted mb-6 text-center">
            Top Performers
          </h2>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-4xl mx-auto">
            <!-- 2nd Place -->
            <div class="md:order-1 order-2">
              <UCard
                class="text-center hover:ring-2 hover:ring-gray-500 transition-all cursor-pointer"
                @click="
                  secondPlace.is_me
                    ? navigateTo('/profile')
                    : navigateToProfile(secondPlace.username)
                "
              >
                <div class="space-y-4">
                  <div class="relative inline-block">
                    <UAvatar
                      :src="secondPlace.profile_image || undefined"
                      :alt="secondPlace.username"
                      size="2xl"
                      class="ring-4 ring-neutral"
                    />
                    <UBadge
                      label="#2"
                      color="neutral"
                      class="absolute -bottom-2 left-1/2 -translate-x-1/2"
                    />
                  </div>
                  <div>
                    <p class="font-semibold text-highlighted">
                      @{{ secondPlace.username }}
                    </p>
                    <p class="text-2xl font-bold text-primary mt-2">
                      {{
                        new Intl.NumberFormat("en-US").format(
                          secondPlace.total_points
                        )
                      }}
                    </p>
                    <p class="text-sm text-muted">points</p>
                  </div>
                  <div
                    class="flex items-center justify-center gap-2 text-sm text-muted"
                  >
                    <UIcon name="i-lucide-flame" class="size-4 text-warning" />
                    <span>{{ secondPlace.current_streak }} day streak</span>
                  </div>
                </div>
              </UCard>
            </div>

            <!-- 1st Place -->
            <div class="md:order-2 order-1">
              <UCard
                class="text-center hover:ring-2 hover:ring-warning transition-all cursor-pointer md:scale-110"
                @click="
                  firstPlace.is_me
                    ? navigateTo('/profile')
                    : navigateToProfile(firstPlace.username)
                "
              >
                <div class="space-y-4">
                  <div class="relative inline-block">
                    <UAvatar
                      :src="firstPlace.profile_image || undefined"
                      :alt="firstPlace.username"
                      size="3xl"
                      class="ring-4 ring-warning"
                    />
                    <UIcon
                      name="i-lucide-crown"
                      class="absolute -top-6 left-1/2 -translate-x-1/2 size-8 text-warning"
                    />
                    <UBadge
                      label="#1"
                      color="warning"
                      class="absolute -bottom-2 left-1/2 -translate-x-1/2"
                    />
                  </div>
                  <div>
                    <p class="font-semibold text-highlighted">
                      @{{ firstPlace.username }}
                    </p>
                    <p class="text-3xl font-bold text-primary mt-2">
                      {{
                        new Intl.NumberFormat("en-US").format(
                          firstPlace.total_points
                        )
                      }}
                    </p>
                    <p class="text-sm text-muted">points</p>
                  </div>
                  <div
                    class="flex items-center justify-center gap-2 text-sm text-muted"
                  >
                    <UIcon name="i-lucide-flame" class="size-4 text-warning" />
                    <span>{{ firstPlace.current_streak }} day streak</span>
                  </div>
                </div>
              </UCard>
            </div>

            <!-- 3rd Place -->
            <div class="md:order-3 order-3">
              <UCard
                class="text-center hover:ring-2 hover:ring-error transition-all cursor-pointer"
                @click="
                  thirdPlace.is_me
                    ? navigateTo('/profile')
                    : navigateToProfile(thirdPlace.username)
                "
              >
                <div class="space-y-4">
                  <div class="relative inline-block">
                    <UAvatar
                      :src="thirdPlace.profile_image || undefined"
                      :alt="thirdPlace.username"
                      size="2xl"
                      class="ring-4 ring-error"
                    />
                    <UBadge
                      label="#3"
                      color="error"
                      class="absolute -bottom-2 left-1/2 -translate-x-1/2"
                    />
                  </div>
                  <div>
                    <p class="font-semibold text-highlighted">
                      @{{ thirdPlace.username }}
                    </p>
                    <p class="text-2xl font-bold text-primary mt-2">
                      {{
                        new Intl.NumberFormat("en-US").format(
                          thirdPlace.total_points
                        )
                      }}
                    </p>
                    <p class="text-sm text-muted">points</p>
                  </div>
                  <div
                    class="flex items-center justify-center gap-2 text-sm text-muted"
                  >
                    <UIcon name="i-lucide-flame" class="size-4 text-warning" />
                    <span>{{ thirdPlace.current_streak }} day streak</span>
                  </div>
                </div>
              </UCard>
            </div>
          </div>
        </div>

        <!-- All Users Table -->
        <div class="space-y-4">
          <div class="flex items-center justify-between">
            <h2 class="text-2xl font-bold text-highlighted">All Rankings</h2>
            <UInput
              v-model="searchQuery"
              icon="i-lucide-search"
              placeholder="Search users..."
              class="max-w-xs"
            />
          </div>

          <!-- Empty State -->
          <UEmpty
            v-if="filteredData.length === 0"
            icon="i-lucide-users"
            title="No users found"
            description="Try adjusting your search query"
          />

          <!-- Leaderboard Table -->
          <UCard v-else>
            <UTable :data="filteredData" :columns="columns">
              <!-- Rank Cell -->
              <template #rank-cell="{ row }">
                <div class="flex items-center gap-2">
                  <UIcon
                    v-if="getRankIcon(row.original.rank)"
                    :name="getRankIcon(row.original.rank)!"
                    :class="[
                      'size-5',
                      row.original.rank === 1
                        ? 'text-warning'
                        : row.original.rank === 2
                        ? 'text-neutral'
                        : 'text-error',
                    ]"
                  />
                  <span
                    :class="[
                      'font-semibold',
                      row.original.rank <= 3
                        ? 'text-highlighted'
                        : 'text-muted',
                    ]"
                  >
                    #{{ row.original.rank }}
                  </span>
                </div>
              </template>

              <!-- User Cell -->
              <template #username-cell="{ row }">
                <div
                  class="flex items-center gap-3 cursor-pointer hover:opacity-80 transition-opacity"
                  @click="
                    row.original.is_me
                      ? navigateTo('/profile')
                      : navigateToProfile(row.original.username)
                  "
                >
                  <UAvatar
                    :src="row.original.profile_image || undefined"
                    :alt="row.original.username"
                    size="md"
                  />
                  <div>
                    <div class="flex items-center gap-2">
                      <p class="font-medium text-highlighted">
                        @{{ row.original.username }}
                      </p>
                      <UBadge
                        v-if="row.original.is_me"
                        label="You"
                        color="primary"
                        variant="soft"
                        size="sm"
                      />
                    </div>
                  </div>
                </div>
              </template>

              <!-- Streak Cell -->
              <template #current_streak-cell="{ row }">
                <div class="flex items-center justify-center gap-2">
                  <UIcon name="i-lucide-flame" class="size-4 text-warning" />
                  <span class="font-medium text-highlighted">{{
                    row.original.current_streak
                  }}</span>
                </div>
              </template>

              <!-- Points Cell -->
              <template #total_points-cell="{ row }">
                <span class="font-semibold text-primary">
                  {{
                    new Intl.NumberFormat("en-US").format(
                      row.original.total_points
                    )
                  }}
                </span>
              </template>
            </UTable>
          </UCard>
        </div>

        <!-- Statistics Section -->
        <div class="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
          <UCard>
            <div class="flex items-center gap-4">
              <div class="p-3 rounded-full bg-primary/10">
                <UIcon name="i-lucide-users" class="size-6 text-primary" />
              </div>
              <div>
                <p class="text-2xl font-bold text-highlighted">
                  {{ stats?.total_learners ?? 0 }}
                </p>
                <p class="text-sm text-muted">Total Learners</p>
              </div>
            </div>
          </UCard>

          <UCard>
            <div class="flex items-center gap-4">
              <div class="p-3 rounded-full bg-warning/10">
                <UIcon name="i-lucide-flame" class="size-6 text-warning" />
              </div>
              <div>
                <p class="text-2xl font-bold text-highlighted">
                  {{ stats?.top_current_streak_days ?? 0 }}
                </p>
                <p class="text-sm text-muted">Top Current Streak</p>
              </div>
            </div>
          </UCard>

          <UCard>
            <div class="flex items-center gap-4">
              <div class="p-3 rounded-full bg-success/10">
                <UIcon name="i-lucide-trophy" class="size-6 text-success" />
              </div>
              <div>
                <p class="text-2xl font-bold text-highlighted">
                  {{
                    new Intl.NumberFormat("en-US", {
                      notation: "compact",
                    }).format(stats?.top_total_points_earned ?? 0)
                  }}
                </p>
                <p class="text-sm text-muted">Top Points Earned</p>
              </div>
            </div>
          </UCard>
        </div>
      </UContainer>
    </div>
  </div>
</template>
