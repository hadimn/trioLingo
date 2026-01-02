<script setup lang="ts">
const footerLinks = {
  company: [
    { label: 'About Us', to: '/about' },
    { label: 'Careers', to: '/careers' },
    { label: 'Press', to: '/press' },
    { label: 'Research', to: '/research' }
  ],
  products: [
    { label: 'TrioLingo for Schools', to: '/schools' },
    { label: 'TrioLingo English Test', to: '/english-test' },
    { label: 'TrioLingo ABC', to: '/abc' },
    { label: 'TrioLingo Math', to: '/math' }
  ],
  legal: [
    { label: 'Terms', to: '/terms' },
    { label: 'Privacy', to: '/privacy' }
  ]
}

const socialLinks = [
  { icon: 'i-simple-icons-facebook', to: 'https://facebook.com', label: 'Facebook' },
  { icon: 'i-simple-icons-twitter', to: 'https://twitter.com', label: 'Twitter' },
  { icon: 'i-simple-icons-instagram', to: 'https://instagram.com', label: 'Instagram' },
  { icon: 'i-simple-icons-youtube', to: 'https://youtube.com', label: 'YouTube' }
]
</script>

<template>
  <UFooter>
    <template #top>
      <UContainer>
        <div class="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <!-- Brand Section -->
          <div class="flex flex-col items-start">
            <NuxtLink to="/" class="inline-flex items-center gap-3 mb-4 group">
              <UIcon name="i-bytesize-code" class="h-8 w-8 text-primary transition-transform group-hover:scale-110" />
              <span class="font-bold text-2xl text-primary">TrioLingo</span>
            </NuxtLink>
            <p class="text-muted mb-6 max-w-xs">
              The fun and effective way to learn programming languages and computer science!
            </p>
            <div class="flex flex-wrap gap-3">
              <UButton 
                icon="i-simple-icons-apple" 
                variant="solid" 
                color="neutral"
                label="App Store"
                size="sm"
                class="hover:scale-105 transition-transform"
              />
              <UButton 
                icon="i-simple-icons-googleplay" 
                variant="solid" 
                color="neutral"
                label="Google Play"
                size="sm"
                class="hover:scale-105 transition-transform"
              />
            </div>
          </div>

          <!-- Quick Links Section -->
          <div class="grid grid-cols-2 gap-8">
            <div>
              <h3 class="text-lg font-semibold text-highlighted mb-4">
                Company
              </h3>
              <ul class="space-y-3">
                <li v-for="link in footerLinks.company" :key="link.to">
                  <ULink 
                    :to="link.to" 
                    class="text-default hover:text-primary transition-colors"
                  >
                    {{ link.label }}
                  </ULink>
                </li>
              </ul>
            </div>
            <div>
              <h3 class="text-lg font-semibold text-highlighted mb-4">
                Products
              </h3>
              <ul class="space-y-3">
                <li v-for="link in footerLinks.products" :key="link.to">
                  <ULink 
                    :to="link.to" 
                    class="text-default hover:text-primary transition-colors"
                  >
                    {{ link.label }}
                  </ULink>
                </li>
              </ul>
            </div>
          </div>

          <!-- Social Media and Legal -->
          <div>
            <h3 class="text-lg font-semibold text-highlighted mb-4">
              Connect With Us
            </h3>
            <div class="flex flex-wrap gap-2 mb-8">
              <UButton 
                v-for="social in socialLinks" 
                :key="social.to"
                :icon="social.icon" 
                variant="ghost" 
                color="neutral"
                size="sm"
                :to="social.to"
                target="_blank"
                :aria-label="social.label"
                class="hover:bg-primary/10 hover:text-primary transition-colors"
              />
            </div>

            <h3 class="text-lg font-semibold text-highlighted mb-4">
              Legal
            </h3>
            <ul class="space-y-3">
              <li v-for="link in footerLinks.legal" :key="link.to">
                <ULink 
                  :to="link.to" 
                  class="text-default hover:text-primary transition-colors"
                >
                  {{ link.label }}
                </ULink>
              </li>
            </ul>
          </div>
        </div>
      </UContainer>
    </template>

    <template #bottom>
      <UContainer>
        <div class="flex flex-col md:flex-row items-center justify-between gap-4 py-4">
          <p class="text-sm text-muted">
            © {{ new Date().getFullYear() }} TrioLingo, Inc. All rights reserved.
          </p>
          <div class="flex items-center gap-4">
            <UColorModeButton size="sm" />
            <UBadge color="primary" variant="soft" size="sm">
              Made with ❤️ for developers
            </UBadge>
          </div>
        </div>
      </UContainer>
    </template>
  </UFooter>
</template>

<style scoped></style>
