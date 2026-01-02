// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },

  modules: [
    '@nuxt/image',
    '@nuxt/scripts',
    '@nuxt/test-utils',
    '@nuxt/ui'
  ],

  runtimeConfig:{
    public:{
      // to be able to access the process we should install a package.
      apiBaseUrl: process.env.API_BASE_URL
    }
  },

  css:["~/assets/css/main.css"],
})