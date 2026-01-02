// composables/useAnimatedBackground.ts
import gsap from 'gsap'
import type { Ref } from 'vue'

export interface AnimatedBackgroundOptions {
  particleCount?: number
  lineCount?: number
  orbCount?: number
  shapeCount?: number
}

export function useAnimatedBackground(
  containerRef: Ref<HTMLElement | null>,
  options: AnimatedBackgroundOptions = {}
) {
  const animations: gsap.core.Tween[] = []
  const {
    particleCount = 40,
    lineCount = 15,
    orbCount = 8,
    shapeCount = 5
  } = options

  // Symbol definitions
  const symbols = ['<>', '{}', '[]', '()', '/>', '===', '=>', '!=', '++', '--', '&&', '||', 'fn', 'let', 'const', 'if', 'for', 'class', 'import']
  const colors = ['text-blue-500', 'text-purple-500', 'text-cyan-500', 'text-emerald-500', 'text-amber-500']
  const gradientColors = [
    'from-blue-500/20 to-transparent',
    'from-purple-500/20 to-transparent',
    'from-cyan-500/20 to-transparent',
    'from-emerald-500/20 to-transparent',
    'from-pink-500/20 to-transparent'
  ]
  const shapeColors = ['border-blue-500/20', 'border-purple-500/20', 'border-cyan-500/20']

  function createFloatingParticles() {
    if (!containerRef.value) return

    for (let i = 0; i < particleCount; i++) {
      const particle = document.createElement('div')
      particle.className = `absolute font-mono text-xl ${colors[Math.floor(Math.random() * colors.length)]} opacity-30 pointer-events-none`
      particle.textContent = symbols[Math.floor(Math.random() * symbols.length)]
      particle.style.left = `${Math.random() * 100}%`
      particle.style.top = `${Math.random() * 100}%`
      containerRef.value.appendChild(particle)

      // Floating and rotating animation
      const tl = gsap.timeline({ repeat: -1 })
      tl.to(particle, {
        x: (Math.random() - 0.5) * 400,
        y: (Math.random() - 0.5) * 400,
        rotation: Math.random() * 360,
        duration: 15 + Math.random() * 10,
        ease: 'none',
      })
      tl.to(particle, {
        x: 0,
        y: 0,
        rotation: 0,
        duration: 15 + Math.random() * 10,
        ease: 'none',
      })

      // Opacity pulse
      const opacityAnim = gsap.to(particle, {
        opacity: 0.1 + Math.random() * 0.3,
        duration: 3 + Math.random() * 2,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut'
      })

      animations.push(tl, opacityAnim)
    }
  }

  function createGridLines() {
    if (!containerRef.value) return

    for (let i = 0; i < lineCount; i++) {
      const line = document.createElement('div')
      const isVertical = Math.random() > 0.5
      
      line.className = `absolute bg-blue-500/10 pointer-events-none`
      
      if (isVertical) {
        line.style.width = '1px'
        line.style.height = '100%'
        line.style.left = `${Math.random() * 100}%`
        line.style.top = '0'
      } else {
        line.style.width = '100%'
        line.style.height = '1px'
        line.style.left = '0'
        line.style.top = `${Math.random() * 100}%`
      }
      
      containerRef.value.appendChild(line)

      // Pulsing opacity
      const anim = gsap.to(line, {
        opacity: 0.3,
        duration: 2 + Math.random() * 2,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut'
      })
      animations.push(anim)
    }
  }

  function createGradientOrbs() {
    if (!containerRef.value) return

    for (let i = 0; i < orbCount; i++) {
      const orb = document.createElement('div')
      const size = 150 + Math.random() * 150
      
      orb.className = `absolute rounded-full bg-gradient-radial ${gradientColors[Math.floor(Math.random() * gradientColors.length)]} blur-3xl pointer-events-none`
      orb.style.width = `${size}px`
      orb.style.height = `${size}px`
      orb.style.left = `${Math.random() * 100}%`
      orb.style.top = `${Math.random() * 100}%`
      containerRef.value.appendChild(orb)

      // Floating animation
      const tl = gsap.timeline({ repeat: -1, yoyo: true })
      tl.to(orb, {
        x: (Math.random() - 0.5) * 300,
        y: (Math.random() - 0.5) * 300,
        scale: 1 + Math.random() * 0.3,
        duration: 10 + Math.random() * 10,
        ease: 'sine.inOut'
      })

      animations.push(tl)
    }
  }

  function createGeometricShapes() {
    if (!containerRef.value) return

    for (let i = 0; i < shapeCount; i++) {
      const shape = document.createElement('div')
      const size = 30 + Math.random() * 40
      
      shape.className = `absolute border-2 ${shapeColors[Math.floor(Math.random() * shapeColors.length)]} pointer-events-none`
      shape.style.width = `${size}px`
      shape.style.height = `${size}px`
      shape.style.left = `${Math.random() * 100}%`
      shape.style.top = `${Math.random() * 100}%`
      
      if (Math.random() > 0.5) {
        shape.style.borderRadius = '50%'
      }
      
      containerRef.value.appendChild(shape)

      // Rotation and movement
      const tl = gsap.timeline({ repeat: -1 })
      tl.to(shape, {
        rotation: 360,
        x: (Math.random() - 0.5) * 200,
        y: (Math.random() - 0.5) * 200,
        duration: 20 + Math.random() * 10,
        ease: 'none'
      })

      animations.push(tl)
    }
  }

  function initAnimations() {
    if (!containerRef.value) return

    // Clear any existing elements
    while (containerRef.value.firstChild) {
      containerRef.value.removeChild(containerRef.value.firstChild)
    }

    // Clear previous animations
    animations.forEach(anim => anim.kill())
    animations.length = 0

    // Create new animations
    createFloatingParticles()
    createGridLines()
    createGradientOrbs()
    createGeometricShapes()
  }

  function destroyAnimations() {
    animations.forEach(anim => anim.kill())
    animations.length = 0
    
    if (containerRef.value) {
      while (containerRef.value.firstChild) {
        containerRef.value.removeChild(containerRef.value.firstChild)
      }
    }
  }

  return {
    initAnimations,
    destroyAnimations,
    animations
  }
}