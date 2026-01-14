<script setup lang="ts">
const toaster = {position:'top-right' as const}

useHead({
  titleTemplate: (titleChunk) => {
    return titleChunk ? `TrioLingo | ${titleChunk}` : "TrioLingo";
  },
})
</script>

<template>
  <UApp :toaster="toaster">
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </UApp>
</template>
