import { useEffect, useRef } from 'react'

type Star = {
  nx: number
  ny: number
  depth: number
  size: number
  alpha: number
  phase: number
  speed: number
  warm: boolean
  glint: boolean
}

type GalaxyDot = {
  arm: number
  radius: number
  angleOffset: number
  radialJitter: number
  size: number
  alpha: number
  warm: boolean
}

type Meteor = {
  x0: number
  y0: number
  vx: number
  vy: number
  started: number
  duration: number
}

function mulberry32(seed: number) {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value))
}

function createStars(count: number, seed: number): Star[] {
  const rand = mulberry32(seed)
  const depths = [0.25, 0.55, 1.0]
  return Array.from({ length: count }, (_, index) => {
    const layer = index % 3
    const size = 0.55 + rand() * 1.15
    const bright = rand() > 0.88 && size > 1.15
    return {
      nx: rand(),
      ny: rand(),
      depth: depths[layer],
      size,
      alpha: 0.22 + rand() * 0.62,
      phase: rand() * Math.PI * 2,
      speed: 0.45 + rand() * 1.05,
      warm: rand() > 0.88,
      glint: bright,
    }
  })
}

function createGalaxy(count: number, seed: number): GalaxyDot[] {
  const rand = mulberry32(seed)
  const arms = 3
  return Array.from({ length: count }, (_, index) => {
    const isBulge = index < 90
    const radius = isBulge ? Math.pow(rand(), 1.9) * 0.22 : 0.07 + Math.pow(rand(), 1.18) * 0.93
    const spread = (rand() + rand() - 1) * (isBulge ? 1.9 : 0.34 + radius * 0.44)
    return {
      arm: index % arms,
      radius,
      angleOffset: spread,
      radialJitter: (rand() - 0.5) * 0.08,
      size: isBulge ? 0.55 + rand() * 0.9 : 0.45 + rand() * 0.85,
      alpha: (isBulge ? 0.44 : 0.18 + (1 - radius * 0.68) * 0.46) * (0.6 + rand() * 0.4),
      warm: rand() > 0.87,
    }
  })
}

function drawFourPointGlint(ctx: CanvasRenderingContext2D, x: number, y: number, radius: number, color: string) {
  ctx.save()
  ctx.strokeStyle = color
  ctx.lineWidth = 0.8
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(x - radius, y)
  ctx.lineTo(x + radius, y)
  ctx.moveTo(x, y - radius)
  ctx.lineTo(x, y + radius)
  ctx.stroke()
  ctx.restore()
}

function drawRingHalf(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  tilt: number,
  startAngle: number,
  endAngle: number,
  isDark: boolean,
  alphaScale: number,
) {
  ctx.save()
  ctx.translate(cx, cy)
  ctx.rotate(tilt)

  ctx.beginPath()
  ctx.ellipse(0, 0, rx, ry, 0, startAngle, endAngle)
  ctx.strokeStyle = isDark
    ? `rgba(225, 233, 248, ${(0.34 * alphaScale).toFixed(3)})`
    : `rgba(28, 36, 54, ${(0.2 * alphaScale).toFixed(3)})`
  ctx.lineWidth = isDark ? Math.max(1.5, rx * 0.08) : Math.max(1.1, rx * 0.05)
  ctx.stroke()

  ctx.beginPath()
  ctx.ellipse(0, 0, rx * 0.84, ry * 0.84, 0, startAngle, endAngle)
  ctx.strokeStyle = isDark
    ? `rgba(225, 233, 248, ${(0.16 * alphaScale).toFixed(3)})`
    : `rgba(28, 36, 54, ${(0.1 * alphaScale).toFixed(3)})`
  ctx.lineWidth = Math.max(0.9, rx * 0.03)
  ctx.stroke()

  ctx.restore()
}

function drawShadedSphere(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  isDark: boolean,
  alphaScale: number,
) {
  ctx.save()

  // Outer atmospheric halo
  const halo = ctx.createRadialGradient(cx, cy, r * 0.78, cx, cy, r * 1.95)
  if (isDark) {
    halo.addColorStop(0, `rgba(218, 228, 246, ${(0.16 * alphaScale).toFixed(3)})`)
    halo.addColorStop(0.55, `rgba(176, 190, 220, ${(0.05 * alphaScale).toFixed(3)})`)
    halo.addColorStop(1, 'rgba(0, 0, 0, 0)')
  } else {
    halo.addColorStop(0, `rgba(28, 36, 54, ${(0.055 * alphaScale).toFixed(3)})`)
    halo.addColorStop(0.6, `rgba(28, 36, 54, ${(0.015 * alphaScale).toFixed(3)})`)
    halo.addColorStop(1, 'rgba(245, 244, 240, 0)')
  }
  ctx.fillStyle = halo
  ctx.beginPath()
  ctx.arc(cx, cy, r * 1.95, 0, Math.PI * 2)
  ctx.fill()

  // 3D-shaded sphere surface (upper-left illumination)
  const sphere = ctx.createRadialGradient(cx - r * 0.34, cy - r * 0.34, r * 0.06, cx + r * 0.1, cy + r * 0.1, r * 1.08)
  if (isDark) {
    sphere.addColorStop(0, `rgba(246, 249, 255, ${(0.95 * alphaScale).toFixed(3)})`)
    sphere.addColorStop(0.32, `rgba(162, 174, 198, ${(0.88 * alphaScale).toFixed(3)})`)
    sphere.addColorStop(0.7, `rgba(52, 60, 78, ${(0.92 * alphaScale).toFixed(3)})`)
    sphere.addColorStop(1, `rgba(10, 12, 18, ${(0.98 * alphaScale).toFixed(3)})`)
  } else {
    sphere.addColorStop(0, `rgba(252, 252, 250, ${(0.9 * alphaScale).toFixed(3)})`)
    sphere.addColorStop(0.42, `rgba(216, 220, 230, ${(0.52 * alphaScale).toFixed(3)})`)
    sphere.addColorStop(0.82, `rgba(106, 114, 134, ${(0.24 * alphaScale).toFixed(3)})`)
    sphere.addColorStop(1, `rgba(38, 46, 66, ${(0.3 * alphaScale).toFixed(3)})`)
  }

  ctx.fillStyle = sphere
  ctx.beginPath()
  ctx.arc(cx, cy, r, 0, Math.PI * 2)
  ctx.fill()

  // Delicate star-chart rim in light mode, subtle specular limb in dark mode
  ctx.strokeStyle = isDark
    ? `rgba(232, 240, 255, ${(0.14 * alphaScale).toFixed(3)})`
    : `rgba(28, 36, 54, ${(0.2 * alphaScale).toFixed(3)})`
  ctx.lineWidth = 1
  ctx.stroke()

  ctx.restore()
}

/**
 * Full-viewport cosmic backdrop inspired by deep-space star charts and dracoville's T&C cosmos:
 * twinkling parallax starfield, glacial dotted spiral galaxy, and 3D-shaded ringed planets with an orbiting moon.
 * Automatically adapts between Deep Space dark mode and Celestial Star-Chart light mode,
 * and paints a crisp static frame when animations are switched off.
 */
export function CosmicBackdrop() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const stars = createStars(136, 4219)
    const galaxy = createGalaxy(600, 8821)

    let width = 0
    let height = 0
    let dpr = 1
    let frame = 0
    let isDark = document.documentElement.dataset.theme === 'dark'
    let motionOn = document.documentElement.dataset.motion !== 'off'
    let isLoading = document.documentElement.hasAttribute('data-loading')

    let targetMx = 0
    let targetMy = 0
    let smoothMx = 0
    let smoothMy = 0
    let lastTime = performance.now()
    let simTime = 0
    let nextMeteorAt = 4500
    let meteor: Meteor | null = null

    function resize() {
      width = window.innerWidth
      height = window.innerHeight
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas!.width = Math.round(width * dpr)
      canvas!.height = Math.round(height * dpr)
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    function drawFrame(timeMs: number) {
      const timeSec = timeMs / 1000
      const scrollY = window.scrollY || 0
      const compact = width < 720
      const alphaScale = compact ? 0.72 : 1

      ctx!.clearRect(0, 0, width, height)

      // 1. Twinkling parallax starfield
      const starLimit = compact ? 76 : stars.length
      for (let i = 0; i < starLimit; i++) {
        const star = stars[i]
        const px = ((star.nx * width + smoothMx * 14 * star.depth) % width + width) % width
        const rawY = star.ny * height - scrollY * 0.06 * star.depth + smoothMy * 14 * star.depth
        const py = ((rawY % height) + height) % height
        const twinkle = motionOn ? 0.58 + 0.42 * Math.sin(timeSec * star.speed + star.phase) : 0.82
        const a = star.alpha * twinkle * alphaScale

        const fill = star.warm
          ? (isDark ? `rgba(255, 198, 158, ${a.toFixed(3)})` : `rgba(184, 61, 13, ${(a * 0.65).toFixed(3)})`)
          : (isDark ? `rgba(230, 237, 252, ${a.toFixed(3)})` : `rgba(28, 36, 54, ${(a * 0.36).toFixed(3)})`)

        ctx!.fillStyle = fill
        ctx!.beginPath()
        ctx!.arc(px, py, star.size, 0, Math.PI * 2)
        ctx!.fill()

        if (star.glint) {
          drawFourPointGlint(ctx!, px, py, star.size * 3.1, fill)
        }
      }

      // 2. Slow-rotating dotted spiral galaxy behind the center viewport
      const galaxyX = width * 0.53 + smoothMx * 10
      const galaxyY = height * 0.46 + smoothMy * 10 - clamp(scrollY * 0.025, 0, 60)
      const galaxyRadius = clamp(Math.min(width, height) * 0.48, 185, 440)
      const galaxyRot = motionOn ? timeSec * 0.018 : 0.42

      // Soft galactic core mist
      const coreGlow = ctx!.createRadialGradient(galaxyX, galaxyY, 0, galaxyX, galaxyY, galaxyRadius * 0.72)
      if (isDark) {
        coreGlow.addColorStop(0, `rgba(228, 236, 252, ${(0.16 * alphaScale).toFixed(3)})`)
        coreGlow.addColorStop(0.28, `rgba(196, 208, 234, ${(0.065 * alphaScale).toFixed(3)})`)
        coreGlow.addColorStop(1, 'rgba(0, 0, 0, 0)')
      } else {
        coreGlow.addColorStop(0, `rgba(28, 36, 54, ${(0.045 * alphaScale).toFixed(3)})`)
        coreGlow.addColorStop(0.32, `rgba(28, 36, 54, ${(0.016 * alphaScale).toFixed(3)})`)
        coreGlow.addColorStop(1, 'rgba(245, 244, 240, 0)')
      }
      ctx!.fillStyle = coreGlow
      ctx!.beginPath()
      ctx!.arc(galaxyX, galaxyY, galaxyRadius * 0.72, 0, Math.PI * 2)
      ctx!.fill()

      ctx!.save()
      ctx!.translate(galaxyX, galaxyY)
      ctx!.rotate(-0.36)
      const tiltY = 0.52
      const dotCount = compact ? 300 : galaxy.length
      for (let i = 0; i < dotCount; i++) {
        const dot = galaxy[i]
        const theta = (dot.arm * (Math.PI * 2)) / 3 + dot.radius * 3.8 + dot.angleOffset + galaxyRot
        const r = Math.max(2, (dot.radius + dot.radialJitter) * galaxyRadius)
        const gx = Math.cos(theta) * r
        const gy = Math.sin(theta) * r * tiltY
        const a = dot.alpha * alphaScale
        ctx!.fillStyle = dot.warm
          ? (isDark ? `rgba(255, 196, 152, ${(a * 0.75).toFixed(3)})` : `rgba(184, 61, 13, ${(a * 0.34).toFixed(3)})`)
          : (isDark ? `rgba(226, 234, 250, ${a.toFixed(3)})` : `rgba(28, 36, 54, ${(a * 0.34).toFixed(3)})`)
        ctx!.beginPath()
        ctx!.arc(gx, gy, dot.size, 0, Math.PI * 2)
        ctx!.fill()
      }
      ctx!.restore()

      // 3. 3D-shaded ringed planets and orbiting moon flanking the content column
      const planetShiftY = clamp(scrollY * 0.035, 0, 75)
      const shellWidth = 1152 // --shell: 72rem
      const gutter = (width - shellWidth) / 2

      if (width >= 1240) {
        // Wide desktop: tuck all four bodies cleanly inside the outer side margins
        const leftX = clamp(gutter * 0.48, 48, 120)
        const rightX = width - clamp(gutter * 0.48, 48, 120)

        // 3a. Top-left ringed Saturn-like sphere
        const saturnR = clamp(Math.min(width, height) * 0.035, 22, 31)
        const saturnX = leftX + smoothMx * 16
        const saturnY = height * 0.23 + smoothMy * 16 - planetShiftY * 0.65
        const saturnTilt = -0.34
        drawRingHalf(ctx!, saturnX, saturnY, saturnR * 1.9, saturnR * 0.52, saturnTilt, Math.PI, Math.PI * 2, isDark, alphaScale)
        drawShadedSphere(ctx!, saturnX, saturnY, saturnR, isDark, alphaScale)
        drawRingHalf(ctx!, saturnX, saturnY, saturnR * 1.9, saturnR * 0.52, saturnTilt, 0, Math.PI, isDark, alphaScale)

        // 3b. Lower-left dwarf ringed planet
        const dwarfR = clamp(Math.min(width, height) * 0.024, 15, 21)
        const dwarfX = leftX * 0.94 + smoothMx * 14
        const dwarfY = height * 0.78 + smoothMy * 14 - planetShiftY * 0.5
        const dwarfTilt = 0.28
        drawRingHalf(ctx!, dwarfX, dwarfY, dwarfR * 1.85, dwarfR * 0.48, dwarfTilt, Math.PI, Math.PI * 2, isDark, alphaScale * 0.9)
        drawShadedSphere(ctx!, dwarfX, dwarfY, dwarfR, isDark, alphaScale * 0.9)
        drawRingHalf(ctx!, dwarfX, dwarfY, dwarfR * 1.85, dwarfR * 0.48, dwarfTilt, 0, Math.PI, isDark, alphaScale * 0.9)

        // 3c. Top-right bright celestial orb
        const orbR = clamp(Math.min(width, height) * 0.019, 11, 17)
        const orbX = rightX + smoothMx * 12
        const orbY = height * 0.19 + smoothMy * 12 - planetShiftY * 0.45
        drawShadedSphere(ctx!, orbX, orbY, orbR, isDark, alphaScale)

        // 3d. Bottom-right planet + orbiting moon
        const giantR = clamp(Math.min(width, height) * 0.044, 28, 39)
        const giantX = rightX - 6 + smoothMx * 20
        const giantY = height * 0.77 + smoothMy * 20 - planetShiftY * 0.75
        const orbitRx = giantR * 1.85
        const orbitRy = giantR * 0.54
        const orbitTilt = -0.22
        const moonAngle = motionOn ? timeSec * 0.26 : 2.35
        const cosA = Math.cos(moonAngle)
        const sinA = Math.sin(moonAngle)
        const localX = cosA * orbitRx
        const localY = sinA * orbitRy
        const moonX = giantX + localX * Math.cos(orbitTilt) - localY * Math.sin(orbitTilt)
        const moonY = giantY + localX * Math.sin(orbitTilt) + localY * Math.cos(orbitTilt)
        const moonR = Math.max(4, giantR * 0.15)

        ctx!.save()
        ctx!.translate(giantX, giantY)
        ctx!.rotate(orbitTilt)
        ctx!.beginPath()
        ctx!.ellipse(0, 0, orbitRx, orbitRy, 0, 0, Math.PI * 2)
        ctx!.strokeStyle = isDark
          ? `rgba(220, 228, 245, ${(0.095 * alphaScale).toFixed(3)})`
          : `rgba(28, 36, 54, ${(0.08 * alphaScale).toFixed(3)})`
        ctx!.lineWidth = 1
        ctx!.stroke()
        ctx!.restore()

        if (sinA < 0) drawShadedSphere(ctx!, moonX, moonY, moonR, isDark, alphaScale)
        drawShadedSphere(ctx!, giantX, giantY, giantR, isDark, alphaScale)
        if (sinA >= 0) drawShadedSphere(ctx!, moonX, moonY, moonR, isDark, alphaScale)
      } else if (!compact) {
        // Tablet / small laptop: keep headlines clear and show only right-corner celestial accents
        const orbR = clamp(Math.min(width, height) * 0.018, 10, 15)
        drawShadedSphere(ctx!, width * 0.92 + smoothMx * 10, height * 0.14 + smoothMy * 10 - planetShiftY * 0.4, orbR, isDark, 0.85)

        const giantR = clamp(Math.min(width, height) * 0.04, 24, 34)
        const giantX = width * 0.91 + smoothMx * 16
        const giantY = height * 0.84 + smoothMy * 16 - planetShiftY * 0.65
        const orbitRx = giantR * 1.75
        const orbitRy = giantR * 0.52
        const orbitTilt = -0.22
        const moonAngle = motionOn ? timeSec * 0.26 : 2.35
        const localX = Math.cos(moonAngle) * orbitRx
        const localY = Math.sin(moonAngle) * orbitRy
        const moonX = giantX + localX * Math.cos(orbitTilt) - localY * Math.sin(orbitTilt)
        const moonY = giantY + localX * Math.sin(orbitTilt) + localY * Math.cos(orbitTilt)
        const moonR = Math.max(3.5, giantR * 0.15)
        if (Math.sin(moonAngle) < 0) drawShadedSphere(ctx!, moonX, moonY, moonR, isDark, 0.72)
        drawShadedSphere(ctx!, giantX, giantY, giantR, isDark, 0.72)
        if (Math.sin(moonAngle) >= 0) drawShadedSphere(ctx!, moonX, moonY, moonR, isDark, 0.72)
      }

      // 4. Occasional shooting star (motion on)
      if (motionOn && meteor) {
        const progress = (timeMs - meteor.started) / meteor.duration
        if (progress >= 1) {
          meteor = null
        } else if (progress >= 0) {
          const ease = 1 - Math.pow(1 - progress, 2)
          const headX = meteor.x0 + meteor.vx * ease
          const headY = meteor.y0 + meteor.vy * ease
          const tailLen = 95 * Math.sin(progress * Math.PI)
          const mag = Math.hypot(meteor.vx, meteor.vy) || 1
          const tailX = headX - (meteor.vx / mag) * tailLen
          const tailY = headY - (meteor.vy / mag) * tailLen
          const fade = Math.sin(progress * Math.PI)

          const grad = ctx!.createLinearGradient(tailX, tailY, headX, headY)
          if (isDark) {
            grad.addColorStop(0, 'rgba(255, 255, 255, 0)')
            grad.addColorStop(0.65, `rgba(220, 232, 255, ${(0.38 * fade).toFixed(3)})`)
            grad.addColorStop(1, `rgba(255, 248, 240, ${(0.95 * fade).toFixed(3)})`)
          } else {
            grad.addColorStop(0, 'rgba(28, 36, 54, 0)')
            grad.addColorStop(0.7, `rgba(184, 61, 13, ${(0.28 * fade).toFixed(3)})`)
            grad.addColorStop(1, `rgba(16, 18, 24, ${(0.65 * fade).toFixed(3)})`)
          }

          ctx!.save()
          ctx!.strokeStyle = grad
          ctx!.lineWidth = 1.6
          ctx!.lineCap = 'round'
          ctx!.beginPath()
          ctx!.moveTo(tailX, tailY)
          ctx!.lineTo(headX, headY)
          ctx!.stroke()

          ctx!.fillStyle = isDark
            ? `rgba(255, 255, 255, ${(0.95 * fade).toFixed(3)})`
            : `rgba(184, 61, 13, ${(0.75 * fade).toFixed(3)})`
          ctx!.beginPath()
          ctx!.arc(headX, headY, 1.5, 0, Math.PI * 2)
          ctx!.fill()
          ctx!.restore()
        }
      }
    }

    function step(now: number) {
      frame = 0
      if (document.hidden || isLoading || !motionOn) return
      const dt = Math.min(now - lastTime, 50)
      lastTime = now
      simTime += dt

      smoothMx += (targetMx - smoothMx) * 0.055
      smoothMy += (targetMy - smoothMy) * 0.055

      if (!meteor && simTime >= nextMeteorAt) {
        const startX = width * (0.2 + Math.random() * 0.6)
        const startY = height * (0.06 + Math.random() * 0.32)
        const dir = Math.random() > 0.5 ? 1 : -1
        meteor = {
          x0: startX,
          y0: startY,
          vx: dir * (180 + Math.random() * 140),
          vy: 95 + Math.random() * 80,
          started: simTime,
          duration: 850,
        }
        nextMeteorAt = simTime + 7500 + Math.random() * 5500
      }

      drawFrame(simTime)
      frame = requestAnimationFrame(step)
    }

    function syncAndRender() {
      cancelAnimationFrame(frame)
      frame = 0
      isDark = document.documentElement.dataset.theme === 'dark'
      motionOn = document.documentElement.dataset.motion !== 'off'
      isLoading = document.documentElement.hasAttribute('data-loading')

      if (!motionOn) {
        smoothMx = 0
        smoothMy = 0
        meteor = null
        drawFrame(simTime)
        return
      }
      if (!document.hidden && !isLoading) {
        lastTime = performance.now()
        frame = requestAnimationFrame(step)
      } else {
        drawFrame(simTime)
      }
    }

    function onPointerMove(event: PointerEvent) {
      if (!motionOn || event.pointerType !== 'mouse') return
      targetMx = (event.clientX / Math.max(1, width) - 0.5) * 2
      targetMy = (event.clientY / Math.max(1, height) - 0.5) * 2
    }

    function onResize() {
      resize()
      if (!motionOn || isLoading || document.hidden) drawFrame(simTime)
    }

    resize()
    syncAndRender()

    const observer = new MutationObserver(syncAndRender)
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme', 'data-motion', 'data-loading'],
    })

    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('resize', onResize, { passive: true })
    document.addEventListener('visibilitychange', syncAndRender)

    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('resize', onResize)
      document.removeEventListener('visibilitychange', syncAndRender)
    }
  }, [])

  return <canvas ref={canvasRef} className="cosmic-backdrop" aria-hidden="true" />
}
