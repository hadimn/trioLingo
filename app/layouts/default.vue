<template>
  <div class="min-h-screen flex flex-col">
    <DefaultNavbar />

    <main class="flex-1">
      <slot />
    </main>

    <DefaultFooter />
  </div>
</template>

<style scoped></style>