<script setup lang="ts">
import type { Badge } from '~~/types/learning/learning'

const props = defineProps<{
  badges: Badge[]
}>()

const show = defineModel<boolean>('show', { default: false })

const currentIndex = ref(0)
const isTransitioning = ref(false)

const currentBadge = computed(() => props.badges[currentIndex.value])
const hasMore = computed(() => currentIndex.value < props.badges.length - 1)

const showNext = () => {
  if (!hasMore.value) {
    close()
    return
  }

  isTransitioning.value = true
  setTimeout(() => {
    currentIndex.value++
    isTransitioning.value = false
  }, 400)
}

const close = () => {
  show.value = false
  setTimeout(() => {
    currentIndex.value = 0
    isTransitioning.value = false
  }, 400)
}

// Auto-close after 8 seconds if user doesn't interact
let autoCloseTimer: NodeJS.Timeout | null = null

const resetAutoClose = () => {
  if (autoCloseTimer) clearTimeout(autoCloseTimer)
  autoCloseTimer = setTimeout(() => {
    if (show.value) showNext()
  }, 8000)
}

watch(show, (newVal) => {
  if (newVal) {
    currentIndex.value = 0
    resetAutoClose()
  } else {
    if (autoCloseTimer) clearTimeout(autoCloseTimer)
  }
})

watch(currentIndex, () => {
  if (show.value) resetAutoClose()
})

onUnmounted(() => {
  if (autoCloseTimer) clearTimeout(autoCloseTimer)
})
</script>

<template>
  <Teleport to="body">
    <Transition name="badge-container">
      <div
        v-if="show && currentBadge"
        class="fixed top-4 right-4 z-[9999] w-full max-w-md px-4 sm:px-0"
      >
        <Transition name="badge-card" mode="out-in">
          <div
            :key="currentBadge.badge_id"
            class="relative bg-gradient-to-br from-primary-500 to-primary-700 rounded-2xl shadow-2xl overflow-hidden"
            :class="{ 'opacity-0 scale-95': isTransitioning }"
          >
            <!-- Animated background effects -->
            <div class="absolute inset-0 overflow-hidden">
              <!-- Sparkles -->
              <div class="absolute top-4 left-4 animate-float-1">
                <UIcon name="i-lucide-sparkles" class="size-6 text-yellow-300 opacity-60" />
              </div>
              <div class="absolute top-12 right-8 animate-float-2">
                <UIcon name="i-lucide-sparkles" class="size-4 text-yellow-400 opacity-50" />
              </div>
              <div class="absolute bottom-8 left-8 animate-float-3">
                <UIcon name="i-lucide-sparkles" class="size-5 text-yellow-200 opacity-70" />
              </div>
              
              <!-- Gradient overlay -->
              <div class="absolute inset-0 bg-gradient-to-t from-primary-900/20 to-transparent" />
            </div>

            <!-- Content -->
            <div class="relative p-6">
              <!-- Header with close button -->
              <div class="flex items-start justify-between mb-4">
                <div class="flex items-center gap-3">
                  <div class="relative">
                    <!-- Pulsing ring -->
                    <div class="absolute inset-0 bg-yellow-300 rounded-full animate-ping opacity-20" />
                    
                    <!-- Icon container -->
                    <div class="relative w-14 h-14 rounded-full bg-white/20 backdrop-blur-sm border-2 border-white/40 flex items-center justify-center">
                      <UIcon 
                        :name="currentBadge.icon || 'i-lucide-award'" 
                        class="size-8 text-white animate-bounce-subtle"
                      />
                    </div>
                  </div>

                  <div>
                    <div class="flex items-center gap-2 mb-1">
                      <UIcon name="i-lucide-trophy" class="size-4 text-yellow-300" />
                      <span class="text-xs font-bold text-yellow-300 uppercase tracking-wider">
                        Badge Unlocked!
                      </span>
                    </div>
                    <h3 class="text-xl font-bold text-white">
                      {{ currentBadge.name }}
                    </h3>
                  </div>
                </div>

                <button
                  @click="close"
                  class="flex-shrink-0 p-1.5 rounded-lg hover:bg-white/10 transition-colors"
                >
                  <UIcon name="i-lucide-x" class="size-5 text-white/80" />
                </button>
              </div>

              <!-- Description -->
              <p class="text-white/90 text-sm leading-relaxed mb-4">
                {{ currentBadge.description }}
              </p>

              <!-- Badge details -->
              <div class="flex items-center gap-3 mb-4">
                <div class="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/15 backdrop-blur-sm">
                  <UIcon name="i-lucide-tag" class="size-4 text-white/80" />
                  <span class="text-xs font-medium text-white capitalize">
                    {{ currentBadge.type }}
                  </span>
                </div>

                <div class="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-yellow-400/20 backdrop-blur-sm border border-yellow-300/30">
                  <UIcon name="i-lucide-star" class="size-4 text-yellow-300" />
                  <span class="text-xs font-bold text-yellow-100">
                    +{{ currentBadge.points }} pts
                  </span>
                </div>
              </div>

              <!-- Progress indicator (if multiple badges) -->
              <div v-if="badges.length > 1" class="mb-4">
                <div class="flex items-center justify-between mb-2">
                  <span class="text-xs text-white/70">
                    {{ currentIndex + 1 }} of {{ badges.length }}
                  </span>
                  <span class="text-xs text-white/70">
                    {{ badges.length - currentIndex - 1 }} more
                  </span>
                </div>
                <div class="w-full h-1.5 bg-white/20 rounded-full overflow-hidden">
                  <div
                    class="h-full bg-gradient-to-r from-yellow-300 to-yellow-400 rounded-full transition-all duration-500"
                    :style="{ width: `${((currentIndex + 1) / badges.length) * 100}%` }"
                  />
                </div>
              </div>

              <!-- Action button -->
              <button
                @click="showNext"
                class="w-full py-3 px-4 rounded-xl bg-white/95 hover:bg-white text-primary-700 font-semibold transition-all hover:shadow-lg active:scale-[0.98] flex items-center justify-center gap-2"
              >
                <span>{{ hasMore ? 'Next Badge' : 'Awesome!' }}</span>
                <UIcon 
                  :name="hasMore ? 'i-lucide-arrow-right' : 'i-lucide-check'" 
                  class="size-4"
                />
              </button>
            </div>

            <!-- Confetti effect (decorative) -->
            <div class="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-yellow-300/20 to-transparent rounded-full blur-2xl animate-pulse-slow" />
          </div>
        </Transition>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
/* Container transitions */
.badge-container-enter-active {
  animation: slideInRight 0.5s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.badge-container-leave-active {
  animation: slideOutRight 0.4s cubic-bezier(0.4, 0, 1, 1);
}

@keyframes slideInRight {
  from {
    transform: translateX(100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}

@keyframes slideOutRight {
  from {
    transform: translateX(0) scale(1);
    opacity: 1;
  }
  to {
    transform: translateX(100%) scale(0.9);
    opacity: 0;
  }
}

/* Card transitions */
.badge-card-enter-active,
.badge-card-leave-active {
  transition: all 0.3s ease;
}

.badge-card-enter-from {
  opacity: 0;
  transform: scale(0.9) translateY(-20px);
}

.badge-card-leave-to {
  opacity: 0;
  transform: scale(0.9) translateY(20px);
}

/* Custom animations */
@keyframes float-1 {
  0%, 100% {
    transform: translateY(0) rotate(0deg);
  }
  50% {
    transform: translateY(-10px) rotate(5deg);
  }
}

@keyframes float-2 {
  0%, 100% {
    transform: translateY(0) rotate(0deg);
  }
  50% {
    transform: translateY(-15px) rotate(-5deg);
  }
}

@keyframes float-3 {
  0%, 100% {
    transform: translateY(0) rotate(0deg);
  }
  50% {
    transform: translateY(-12px) rotate(3deg);
  }
}

@keyframes bounce-subtle {
  0%, 100% {
    transform: translateY(0) scale(1);
  }
  50% {
    transform: translateY(-4px) scale(1.05);
  }
}

@keyframes pulse-slow {
  0%, 100% {
    opacity: 0.2;
  }
  50% {
    opacity: 0.4;
  }
}

.animate-float-1 {
  animation: float-1 3s ease-in-out infinite;
}

.animate-float-2 {
  animation: float-2 4s ease-in-out infinite 0.5s;
}

.animate-float-3 {
  animation: float-3 3.5s ease-in-out infinite 1s;
}

.animate-bounce-subtle {
  animation: bounce-subtle 2s ease-in-out infinite;
}

.animate-pulse-slow {
  animation: pulse-slow 3s ease-in-out infinite;
}
</style>