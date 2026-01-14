<script setup lang="ts">
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

if (import.meta.client) {
  gsap.registerPlugin(ScrollTrigger)
}

useSeoMeta({
  title: 'About Us - TrioLingo',
  description: 'Learn how TrioLingo combines cutting-edge technology with innovative teaching methods to revolutionize programming education.',
  ogTitle: 'About Us - TrioLingo',
  ogDescription: 'Discover the technology and passion behind TrioLingo\'s mission to make programming education accessible to everyone.',
  ogImage: '/og-about.png',
  twitterCard: 'summary_large_image'
})

// Refs for animations
const heroRef = ref<HTMLElement>()
const statsRef = ref<HTMLElement>()
const featuresRef = ref<HTMLElement>()
const techStackRef = ref<HTMLElement>()
const timelineRef = ref<HTMLElement>()

// Mouse position for parallax effect
const mouseX = ref(0)
const mouseY = ref(0)

// Cursor trail elements
interface TrailElement {
  id: number
  x: number
  y: number
  symbol: string
  color: string
}

const trailElements = ref<TrailElement[]>([])
let trailId = 0
let lastTrailTime = 0

// Programming symbols and keywords for cursor trail
const programmingSymbols = [
  { symbol: '<>', color: 'text-blue-400' },
  { symbol: '{}', color: 'text-purple-400' },
  { symbol: '[]', color: 'text-green-400' },
  { symbol: '()', color: 'text-yellow-400' },
  { symbol: '=>', color: 'text-pink-400' },
  { symbol: '!=', color: 'text-cyan-400' },
  { symbol: '===', color: 'text-orange-400' },
  { symbol: '&&', color: 'text-red-400' },
  { symbol: '||', color: 'text-indigo-400' },
  { symbol: '++', color: 'text-emerald-400' },
  { symbol: '--', color: 'text-violet-400' },
  { symbol: '...', color: 'text-lime-400' },
  { symbol: '?:', color: 'text-fuchsia-400' },
  { symbol: '//', color: 'text-teal-400' },
  { symbol: '/*', color: 'text-rose-400' },
  { symbol: 'fn', color: 'text-sky-400' },
  { symbol: 'if', color: 'text-amber-400' },
  { symbol: 'for', color: 'text-blue-300' },
  { symbol: 'let', color: 'text-purple-300' },
  { symbol: 'const', color: 'text-green-300' }
]

// Handle mouse move for parallax effect
const handleMouseMove = (event: MouseEvent) => {
  if (!import.meta.client) return
  
  const { clientX, clientY } = event
  const { innerWidth, innerHeight } = window
  
  // Normalize mouse position to -1 to 1 range
  mouseX.value = (clientX / innerWidth) * 2 - 1
  mouseY.value = (clientY / innerHeight) * 2 - 1
  
  // Create cursor trail elements (throttled to every 50ms)
  const now = Date.now()
  if (now - lastTrailTime > 50) {
    lastTrailTime = now
    
    // Random programming symbol
    const randomSymbol = programmingSymbols[Math.floor(Math.random() * programmingSymbols.length)]
    
    // Add new trail element
    const newElement: TrailElement = {
      id: trailId++,
      x: clientX,
      y: clientY,
      symbol: randomSymbol.symbol,
      color: randomSymbol.color
    }
    
    trailElements.value.push(newElement)
    
    // Remove element after animation (1 second)
    setTimeout(() => {
      trailElements.value = trailElements.value.filter(el => el.id !== newElement.id)
    }, 1000)
    
    // Limit total elements to prevent memory issues
    if (trailElements.value.length > 30) {
      trailElements.value.shift()
    }
  }
  
  // Animate floating elements with GSAP
  gsap.to('.parallax-slow', {
    x: mouseX.value * 30,
    y: mouseY.value * 30,
    duration: 1.5,
    ease: 'power2.out'
  })
  
  gsap.to('.parallax-medium', {
    x: mouseX.value * 50,
    y: mouseY.value * 50,
    duration: 1,
    ease: 'power2.out'
  })
  
  gsap.to('.parallax-fast', {
    x: mouseX.value * 70,
    y: mouseY.value * 70,
    duration: 0.8,
    ease: 'power2.out'
  })
  
  // Animate gradient blob
  gsap.to('.gradient-blob', {
    x: mouseX.value * 100,
    y: mouseY.value * 100,
    duration: 2,
    ease: 'power2.out'
  })
}

// Stats with animation
const stats = ref([
  { value: 0, target: 50000, label: 'Active Learners', icon: 'i-lucide-users', suffix: '+', color: 'from-blue-500 to-cyan-500' },
  { value: 0, target: 200, label: 'Courses', icon: 'i-lucide-book-open', suffix: '+', color: 'from-purple-500 to-pink-500' },
  { value: 0, target: 1000000, label: 'Lines of Code Taught', icon: 'i-lucide-code-2', suffix: '+', color: 'from-green-500 to-emerald-500' },
  { value: 0, target: 95, label: 'Success Rate', icon: 'i-lucide-trophy', suffix: '%', color: 'from-orange-500 to-red-500' }
])

// Tech Stack
const techStack = [
  {
    name: 'Vue.js',
    icon: 'i-lucide-component',
    description: 'Progressive JavaScript framework for building user interfaces',
    color: 'emerald',
    gradient: 'from-emerald-400 to-green-600'
  },
  {
    name: 'Nuxt',
    icon: 'i-lucide-layers',
    description: 'The intuitive Vue framework for building web applications',
    color: 'green',
    gradient: 'from-green-400 to-emerald-600'
  },
  {
    name: 'TypeScript',
    icon: 'i-lucide-code',
    description: 'Strongly typed programming language that builds on JavaScript',
    color: 'blue',
    gradient: 'from-blue-400 to-indigo-600'
  },
  {
    name: 'TailwindCSS',
    icon: 'i-lucide-palette',
    description: 'Utility-first CSS framework for rapid UI development',
    color: 'cyan',
    gradient: 'from-cyan-400 to-blue-600'
  },
  {
    name: 'GSAP',
    icon: 'i-lucide-zap',
    description: 'Professional-grade animation library for the modern web',
    color: 'yellow',
    gradient: 'from-yellow-400 to-orange-600'
  },
  {
    name: 'Node.js',
    icon: 'i-lucide-server',
    description: 'JavaScript runtime built on Chrome\'s V8 JavaScript engine',
    color: 'lime',
    gradient: 'from-lime-400 to-green-600'
  }
]

// Features
const features = [
  {
    icon: 'i-lucide-brain',
    title: 'AI-Powered Learning',
    description: 'Adaptive algorithms that personalize your learning path based on your progress and coding style.',
    color: 'purple'
  },
  {
    icon: 'i-lucide-code-2',
    title: 'Interactive Coding',
    description: 'Write, test, and debug code directly in your browser with our integrated development environment.',
    color: 'blue'
  },
  {
    icon: 'i-lucide-users',
    title: 'Community Driven',
    description: 'Join thousands of developers sharing knowledge, solving challenges, and growing together.',
    color: 'green'
  },
  {
    icon: 'i-lucide-rocket',
    title: 'Project-Based',
    description: 'Build real-world applications from day one with our hands-on project curriculum.',
    color: 'orange'
  },
  {
    icon: 'i-lucide-graduation-cap',
    title: 'Expert Instructors',
    description: 'Learn from industry professionals with years of experience in software development.',
    color: 'indigo'
  },
  {
    icon: 'i-lucide-award',
    title: 'Certifications',
    description: 'Earn recognized certificates to showcase your skills to employers and clients.',
    color: 'pink'
  }
]

// Team
const team = [
  {
    name: 'Alex Chen',
    role: 'Full Stack Developer',
    image: 'https://i.pravatar.cc/300?img=12',
    bio: 'Passionate about building scalable web applications',
    github: 'alexchen',
    skills: ['Vue.js', 'Node.js', 'TypeScript']
  },
  {
    name: 'Sarah Martinez',
    role: 'Frontend Architect',
    image: 'https://i.pravatar.cc/300?img=45',
    bio: 'Creating beautiful and performant user experiences',
    github: 'sarahm',
    skills: ['React', 'CSS', 'UX Design']
  },
  {
    name: 'David Kim',
    role: 'DevOps Engineer',
    image: 'https://i.pravatar.cc/300?img=33',
    bio: 'Automating infrastructure and deployment pipelines',
    github: 'davidkim',
    skills: ['Docker', 'Kubernetes', 'AWS']
  },
  {
    name: 'Emma Johnson',
    role: 'Backend Developer',
    image: 'https://i.pravatar.cc/300?img=47',
    bio: 'Building robust APIs and microservices',
    github: 'emmaj',
    skills: ['Python', 'PostgreSQL', 'Redis']
  }
]

// Timeline
const timeline = [
  {
    year: '2020',
    title: 'The Beginning',
    description: 'Started with a simple idea: make programming education accessible and engaging for everyone.',
    icon: 'i-lucide-lightbulb',
    color: 'blue'
  },
  {
    year: '2021',
    title: 'First Launch',
    description: 'Released our beta platform with 20 courses and welcomed our first 1,000 students.',
    icon: 'i-lucide-rocket',
    color: 'purple'
  },
  {
    year: '2022',
    title: 'Rapid Growth',
    description: 'Expanded to 100+ courses and reached 10,000 active learners across 50 countries.',
    icon: 'i-lucide-trending-up',
    color: 'green'
  },
  {
    year: '2023',
    title: 'AI Integration',
    description: 'Introduced AI-powered personalized learning paths and interactive coding challenges.',
    icon: 'i-lucide-sparkles',
    color: 'yellow'
  },
  {
    year: '2024',
    title: 'Today',
    description: 'Over 50,000 developers learning, building, and succeeding with TrioLingo.',
    icon: 'i-lucide-trophy',
    color: 'orange'
  }
]

// Code snippet for hero
const codeSnippet = `const learnProgramming = async () => {
  const skills = await TrioLingo.getCourses()
  const knowledge = skills.map(skill => 
    skill.practice().master()
  )
  return knowledge.build().deploy()
}`

// Animate stats counter
const animateStats = () => {
  stats.value.forEach((stat, index) => {
    gsap.to(stat, {
      value: stat.target,
      duration: 2,
      delay: index * 0.2,
      ease: 'power2.out',
      onUpdate: function() {
        stat.value = Math.floor(stat.value)
      }
    })
  })
}

// Format stat value
const formatStatValue = (stat: typeof stats.value[0]) => {
  if (stat.target >= 1000000) {
    return (stat.value / 1000000).toFixed(1) + 'M' + stat.suffix
  } else if (stat.target >= 1000) {
    return (stat.value / 1000).toFixed(0) + 'K' + stat.suffix
  }
  return stat.value + stat.suffix
}

onMounted(() => {
  // Only run animations on client side
  if (!import.meta.client) return

  // Add mouse move listener for parallax effect
  window.addEventListener('mousemove', handleMouseMove)

  // Wait for next tick to ensure DOM is ready
  nextTick(() => {
    // Hero animation
    if (heroRef.value) {
      const heroItems = heroRef.value.querySelectorAll('.hero-item')
      if (heroItems.length > 0) {
        gsap.from(heroItems, {
          opacity: 0,
          y: 50,
          duration: 1,
          stagger: 0.2,
          ease: 'power3.out'
        })
      }
    }

    // Stats animation with ScrollTrigger
    if (statsRef.value) {
      ScrollTrigger.create({
        trigger: statsRef.value,
        start: 'top 80%',
        once: true,
        onEnter: animateStats
      })
    }

    // Features animation
    if (featuresRef.value) {
      const featureCards = featuresRef.value.querySelectorAll('.feature-card')
      if (featureCards.length > 0) {
        gsap.from(featureCards, {
          scrollTrigger: {
            trigger: featuresRef.value,
            start: 'top 80%'
          },
          opacity: 0,
          y: 50,
          duration: 0.8,
          stagger: 0.15,
          ease: 'power3.out'
        })
      }
    }

    // Tech stack animation
    if (techStackRef.value) {
      const techCards = techStackRef.value.querySelectorAll('.tech-card')
      if (techCards.length > 0) {
        gsap.from(techCards, {
          scrollTrigger: {
            trigger: techStackRef.value,
            start: 'top 80%'
          },
          opacity: 0,
          scale: 0.8,
          rotation: -5,
          duration: 0.6,
          stagger: 0.1,
          ease: 'back.out(1.7)'
        })
      }
    }

    // Timeline animation
    if (timelineRef.value) {
      const timelineItems = timelineRef.value.querySelectorAll('.timeline-item')
      if (timelineItems.length > 0) {
        gsap.from(timelineItems, {
          scrollTrigger: {
            trigger: timelineRef.value,
            start: 'top 80%'
          },
          opacity: 0,
          x: -50,
          duration: 0.8,
          stagger: 0.2,
          ease: 'power3.out'
        })
      }
    }
  })
})

onUnmounted(() => {
  // Cleanup event listener
  if (import.meta.client) {
    window.removeEventListener('mousemove', handleMouseMove)
  }
})
</script>

<template>
  <div class="min-h-screen bg-default">
    <!-- Cursor Trail Overlay -->
    <div class="fixed inset-0 pointer-events-none z-50 overflow-hidden">
      <div
        v-for="element in trailElements"
        :key="element.id"
        :class="['cursor-trail-element', element.color]"
        :style="{
          left: `${element.x}px`,
          top: `${element.y}px`
        }"
      >
        {{ element.symbol }}
      </div>
    </div>

    <!-- Hero Section -->
    <div ref="heroRef" class="relative overflow-hidden bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 dark:from-gray-950 dark:via-gray-900 dark:to-black">
      <!-- Animated background grid -->
      <div class="absolute inset-0 bg-grid-pattern opacity-10"></div>
      <div class="absolute inset-0 bg-gradient-to-b from-transparent via-primary/5 to-transparent gradient-blob"></div>
      
      <!-- Floating code symbols with parallax -->
      <div class="absolute inset-0 overflow-hidden pointer-events-none">
        <div class="parallax-slow absolute top-20 left-10 text-6xl text-primary/20 font-mono animate-float">&lt;/&gt;</div>
        <div class="parallax-fast absolute top-40 right-20 text-4xl text-secondary/20 font-mono animate-float-delayed">{}</div>
        <div class="parallax-medium absolute bottom-40 left-1/4 text-5xl text-primary/20 font-mono animate-float">[]</div>
        <div class="parallax-slow absolute bottom-20 right-1/3 text-3xl text-secondary/20 font-mono animate-float-delayed">=&gt;</div>
      </div>

      <UContainer class="relative py-20 lg:py-32">
        <div class="max-w-5xl mx-auto text-center space-y-8">
          <div class="hero-item">
            <UBadge 
              label="About TrioLingo" 
              color="primary" 
              variant="soft" 
              size="lg"
              class="mb-6"
            />
          </div>
          
          <h1 class="hero-item text-5xl md:text-7xl font-bold text-white leading-tight">
            Empowering Developers
            <span class="block bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              Through Code
            </span>
          </h1>
          
          <p class="hero-item text-xl md:text-2xl text-gray-300 max-w-3xl mx-auto leading-relaxed">
            We're building the future of programming education with cutting-edge technology, 
            interactive learning experiences, and a passionate community of developers.
          </p>

          <!-- Code snippet card -->
          <div class="hero-item max-w-2xl mx-auto">
            <UCard class="bg-gray-950/50 backdrop-blur-xl border border-primary/20 shadow-2xl">
              <div class="flex items-center gap-2 mb-4">
                <div class="flex gap-1.5">
                  <div class="w-3 h-3 rounded-full bg-red-500"></div>
                  <div class="w-3 h-3 rounded-full bg-yellow-500"></div>
                  <div class="w-3 h-3 rounded-full bg-green-500"></div>
                </div>
                <span class="text-xs text-gray-400 ml-2">about.ts</span>
              </div>
              <pre class="text-left text-sm md:text-base text-gray-300 font-mono overflow-x-auto"><code>{{ codeSnippet }}</code></pre>
            </UCard>
          </div>

          <div class="hero-item flex flex-wrap justify-center gap-4">
            <UButton
              label="Start Learning"
              icon="i-lucide-code-2"
              size="xl"
              color="primary"
              to="/courses"
            />
            <UButton
              label="View Courses"
              icon="i-lucide-library"
              size="xl"
              variant="outline"
              color="neutral"
              to="/courses"
              class="border-white/20 text-white hover:bg-white/10"
            />
          </div>
        </div>
      </UContainer>
    </div>

    <!-- Stats Section -->
    <UPageSection ref="statsRef" class="bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-950">
      <div class="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
        <div
          v-for="(stat, index) in stats"
          :key="stat.label"
          class="text-center group"
        >
          <div class="mb-4 flex justify-center">
            <div :class="['p-4 rounded-2xl bg-gradient-to-br', stat.color, 'shadow-lg group-hover:scale-110 transition-transform duration-300']">
              <UIcon :name="stat.icon" class="size-8 text-white" />
            </div>
          </div>
          <div class="text-4xl md:text-5xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-400 bg-clip-text text-transparent mb-2">
            {{ formatStatValue(stat) }}
          </div>
          <div class="text-sm text-muted">
            {{ stat.label }}
          </div>
        </div>
      </div>
    </UPageSection>

    <!-- Mission Section -->
    <UPageSection
      headline="Our Mission"
      title="Building the Next Generation of Developers"
      description="At TrioLingo, we believe that programming is the literacy of the 21st century. Our mission is to make high-quality programming education accessible, engaging, and effective for everyone, regardless of their background or experience level."
      class="bg-default"
    >
      <div class="grid md:grid-cols-2 gap-8 mt-12">
        <UCard class="bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-950/20 dark:to-purple-950/20 border-none">
          <div class="space-y-4">
            <div class="flex items-center gap-3">
              <div class="p-3 rounded-xl bg-gradient-to-br from-blue-500 to-purple-500 text-white">
                <UIcon name="i-lucide-target" class="size-6" />
              </div>
              <h3 class="text-xl font-bold text-highlighted">Our Vision</h3>
            </div>
            <p class="text-muted leading-relaxed">
              To create a world where anyone can learn to code, build amazing projects, 
              and launch successful careers in technology. We're democratizing programming 
              education one lesson at a time.
            </p>
          </div>
        </UCard>

        <UCard class="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950/20 dark:to-emerald-950/20 border-none">
          <div class="space-y-4">
            <div class="flex items-center gap-3">
              <div class="p-3 rounded-xl bg-gradient-to-br from-green-500 to-emerald-500 text-white">
                <UIcon name="i-lucide-heart" class="size-6" />
              </div>
              <h3 class="text-xl font-bold text-highlighted">Our Values</h3>
            </div>
            <p class="text-muted leading-relaxed">
              We're committed to excellence, innovation, and community. Every course is 
              crafted with care, every feature is built with purpose, and every student 
              is supported by our vibrant developer community.
            </p>
          </div>
        </UCard>
      </div>
    </UPageSection>

    <!-- Tech Stack Section -->
    <UPageSection
      ref="techStackRef"
      headline="Built With"
      title="Powered by Modern Technology"
      description="We use the latest and greatest tools to deliver a fast, reliable, and delightful learning experience."
      class="bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-950"
    >
      <div class="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mt-12">
        <UCard
          v-for="tech in techStack"
          :key="tech.name"
          class="tech-card hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 cursor-pointer group"
        >
          <div class="space-y-4">
            <div class="flex items-center gap-4">
              <div :class="['p-3 rounded-xl bg-gradient-to-br', tech.gradient, 'text-white group-hover:scale-110 transition-transform']">
                <UIcon :name="tech.icon" class="size-6" />
              </div>
              <h3 class="text-xl font-bold text-highlighted">{{ tech.name }}</h3>
            </div>
            <p class="text-sm text-muted leading-relaxed">
              {{ tech.description }}
            </p>
          </div>
        </UCard>
      </div>
    </UPageSection>

    <!-- Features Section -->
    <UPageSection
      ref="featuresRef"
      headline="Why Choose Us"
      title="Everything You Need to Master Programming"
      description="Our platform combines cutting-edge technology with proven teaching methods to help you succeed."
      class="bg-default"
    >
      <div class="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mt-12">
        <UCard
          v-for="feature in features"
          :key="feature.title"
          class="feature-card hover:shadow-xl transition-all duration-300 group"
        >
          <div class="space-y-4">
            <div :class="['p-3 rounded-xl inline-flex', `bg-${feature.color}-100 dark:bg-${feature.color}-900/30`]">
              <UIcon :name="feature.icon" :class="['size-6', `text-${feature.color}-600 dark:text-${feature.color}-400`]" />
            </div>
            <h3 class="text-xl font-bold text-highlighted group-hover:text-primary transition-colors">
              {{ feature.title }}
            </h3>
            <p class="text-muted leading-relaxed">
              {{ feature.description }}
            </p>
          </div>
        </UCard>
      </div>
    </UPageSection>

    <!-- Team Section -->
    <UPageSection
      headline="Our Team"
      title="Meet the Developers Behind TrioLingo"
      description="We're a passionate team of developers, educators, and designers committed to revolutionizing programming education."
      class="bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-950"
    >
      <div class="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mt-12">
        <UCard
          v-for="member in team"
          :key="member.name"
          class="text-center hover:shadow-xl transition-all duration-300 hover:-translate-y-2 group"
        >
          <div class="space-y-4">
            <div class="relative inline-block">
              <div class="absolute inset-0 bg-gradient-to-br from-primary to-secondary rounded-full blur-xl opacity-0 group-hover:opacity-50 transition-opacity"></div>
              <UAvatar
                :src="member.image"
                :alt="member.name"
                size="3xl"
                class="ring-4 ring-elevated relative"
              />
            </div>
            <div>
              <h3 class="text-lg font-bold text-highlighted mb-1">
                {{ member.name }}
              </h3>
              <p class="text-sm text-primary font-medium mb-2">
                {{ member.role }}
              </p>
              <p class="text-sm text-muted mb-3">
                {{ member.bio }}
              </p>
              <div class="flex flex-wrap gap-1 justify-center">
                <UBadge
                  v-for="skill in member.skills"
                  :key="skill"
                  :label="skill"
                  variant="soft"
                  size="sm"
                  color="primary"
                />
              </div>
            </div>
          </div>
        </UCard>
      </div>
    </UPageSection>

    <!-- Timeline Section -->
    <UPageSection
      ref="timelineRef"
      headline="Our Journey"
      title="The Story of TrioLingo"
      description="From a simple idea to a thriving platform helping thousands of developers worldwide."
      class="bg-default"
    >
      <div class="mt-12 space-y-8 relative">
        <!-- Timeline line -->
        <div class="absolute left-8 top-0 bottom-0 w-0.5 bg-gradient-to-b from-primary via-secondary to-primary opacity-30"></div>
        
        <div
          v-for="(item, index) in timeline"
          :key="item.year"
          class="timeline-item relative pl-20"
        >
          <!-- Timeline dot -->
          <div :class="[
            'absolute left-0 w-16 h-16 rounded-2xl flex items-center justify-center',
            'bg-gradient-to-br shadow-lg',
            `from-${item.color}-400 to-${item.color}-600`
          ]">
            <UIcon :name="item.icon" class="size-8 text-white" />
          </div>

          <UCard class="hover:shadow-xl transition-shadow">
            <div class="space-y-3">
              <div class="flex items-center gap-3">
                <UBadge :label="item.year" :color="item.color" variant="soft" size="lg" />
                <h3 class="text-2xl font-bold text-highlighted">{{ item.title }}</h3>
              </div>
              <p class="text-muted leading-relaxed">
                {{ item.description }}
              </p>
            </div>
          </UCard>
        </div>
      </div>
    </UPageSection>

    <!-- CTA Section -->
    <UPageSection class="bg-gradient-to-br from-primary via-secondary to-primary text-white">
      <div class="text-center max-w-3xl mx-auto space-y-8">
        <div class="space-y-4">
          <h2 class="text-4xl md:text-5xl font-bold">
            Ready to Start Your Coding Journey?
          </h2>
          <p class="text-xl text-white/90">
            Join thousands of developers learning, building, and succeeding with TrioLingo.
          </p>
        </div>
        <div class="flex flex-wrap justify-center gap-4">
          <UButton
            label="Get Started Free"
            icon="i-lucide-rocket"
            size="xl"
            to="/auth/register"
            color="white"
            class="text-primary"
          />
          <UButton
            label="Browse Courses"
            icon="i-lucide-library"
            variant="outline"
            size="xl"
            to="/courses"
            class="border-white text-white hover:bg-white/10"
          />
        </div>
      </div>
    </UPageSection>
  </div>
</template>

<style scoped>
.bg-grid-pattern {
  background-image: 
    linear-gradient(to right, rgba(255, 255, 255, 0.1) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(255, 255, 255, 0.1) 1px, transparent 1px);
  background-size: 40px 40px;
}

@keyframes float {
  0%, 100% {
    transform: translateY(0) rotate(0deg);
  }
  50% {
    transform: translateY(-20px) rotate(5deg);
  }
}

@keyframes float-delayed {
  0%, 100% {
    transform: translateY(0) rotate(0deg);
  }
  50% {
    transform: translateY(-15px) rotate(-5deg);
  }
}

@keyframes trailFade {
  0% {
    opacity: 0;
    transform: translate(-50%, -50%) scale(0.5) rotate(0deg);
  }
  10% {
    opacity: 1;
    transform: translate(-50%, -50%) scale(1) rotate(0deg);
  }
  100% {
    opacity: 0;
    transform: translate(-50%, -50%) scale(1.5) rotate(360deg);
  }
}

.animate-float {
  animation: float 6s ease-in-out infinite;
}

.animate-float-delayed {
  animation: float-delayed 8s ease-in-out infinite;
}

/* Parallax elements - optimize for performance */
.parallax-slow,
.parallax-medium,
.parallax-fast,
.gradient-blob {
  will-change: transform;
  transition: transform 0.1s ease-out;
}

/* Smooth cursor interaction */
.parallax-slow {
  transform-origin: center center;
}

.parallax-medium {
  transform-origin: center center;
}

.parallax-fast {
  transform-origin: center center;
}

/* Cursor trail elements */
.cursor-trail-element {
  position: absolute;
  font-family: 'Courier New', monospace;
  font-size: 1.25rem;
  font-weight: bold;
  pointer-events: none;
  user-select: none;
  animation: trailFade 1s ease-out forwards;
  text-shadow: 0 0 10px currentColor;
  z-index: 50;
}
</style>
