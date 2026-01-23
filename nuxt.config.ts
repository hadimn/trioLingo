// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: "2025-07-15",
  devtools: { enabled: true },

  modules: ["@nuxt/image", "@nuxt/scripts", "@nuxt/test-utils", "@nuxt/ui"],

  // App configuration for SEO and metadata
  app: {
    head: {
      charset: "utf-8",
      viewport: "width=device-width, initial-scale=1",
      title: "TrioLingo - Learn Programming Languages",
      meta: [
        {
          name: "description",
          content:
            "Master programming languages with interactive lessons and coding challenges",
        },
        { name: "theme-color", content: "#000000" },
      ],
      link: [{ rel: "icon", type: "image/x-icon", href: "/favicon.ico" }],
      script: [
        {
          src: "https://pay.google.com/gp/p/js/pay.js",
          async: true,
          defer: true,
        },
      ],
    },
    pageTransition: { name: "page", mode: "out-in" },
    layoutTransition: { name: "layout", mode: "out-in" },
  },

  // Runtime configuration
  runtimeConfig: {
    public: {
      apiBaseUrl: process.env.API_BASE_URL || "http://127.0.0.1:8000/api/user",
      gpayPkTest: process.env.GPAY_PUBLISHABLE_KEY,
      isDev: process.env.NODE_ENV === "development",
    },
    // Cookie configuration
    cookieOptions: {
      sameSite: 'none',
      secure: true,
      httpOnly: true, // Recommended for security 
    },
  },

  // CSS configuration
  css: ["~/assets/css/main.css"],

  // Image optimization
  image: {
    quality: 80,
    format: ["webp", "avif"],
    screens: {
      xs: 320,
      sm: 640,
      md: 768,
      lg: 1024,
      xl: 1280,
      xxl: 1536,
    },
  },

  // Performance optimizations
  routeRules: {
    // Cache static pages
    "/": { prerender: true },
    "/about": { prerender: true },
    // API routes with caching
    "/api/**": { cors: true, headers: { "cache-control": "s-maxage=60" } },
    // Dynamic course pages with SWR (stale-while-revalidate)
    "/courses/**": { swr: 3600 },
  },

  // Build optimizations
  build: {
    transpile: ["gsap"],
  },

  // Vite configuration
  vite: {
    server: {
      allowedHosts: ["penny-networking-generation-mph.trycloudflare.com"],
    },
    build: {
      cssCodeSplit: true, 
      rollupOptions: {
        output: {
          manualChunks: {
            gsap: ["gsap"],
          },
        },
      },
    },
    optimizeDeps: {
      include: ["gsap"],
    },
  },

  imports: {
    dirs: ["composables", "composables/**", "utils/**"],
  },

  // Development configuration
  sourcemap: {
    server: true,
    client: true,
  },

  // Experimental features
  experimental: {
    payloadExtraction: false,
    viewTransition: true,
  },

  // Nitro configuration for better server performance
  nitro: {
    compressPublicAssets: true,
    minify: true,
  },
});
