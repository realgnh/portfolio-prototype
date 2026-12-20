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

type ActiveStar = {
  bx: number
  by: number
  mxMul: number
  scrollMul: number
  size: number
  glintR: number
  alpha: number
  phase: number
  speed: number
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
  invMag: number
  started: number
  duration: number
}

type Sprite = {
  canvas: HTMLCanvasElement
  w: number
  h: number
  hw: number
  hh: number
}

type BackdropSprites = {
  galaxyCore: Sprite
  galaxyDisc: Sprite
  saturn: Sprite | null
  dwarf: Sprite | null
  orb: Sprite | null
  giant: Sprite | null
  moon: Sprite | null
  orbitStroke: string
  // Cached layout values derived from viewport dimensions
  compact: boolean
  wide: boolean
  alphaScale: number
  leftX: number
  rightX: number
  orbitRx: number
  orbitRy: number
}

const TAU = Math.PI * 2
const ORBIT_TILT = -0.22
const COS_ORBIT_TILT = Math.cos(ORBIT_TILT)
const SIN_ORBIT_TILT = Math.sin(ORBIT_TILT)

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
      phase: rand() * TAU,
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

function makeSprite(
  cssWidth: number,
  cssHeight: number,
  dpr: number,
  draw: (ctx: CanvasRenderingContext2D, cx: number, cy: number) => void,
): Sprite {
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.ceil(cssWidth * dpr))
  canvas.height = Math.max(1, Math.ceil(cssHeight * dpr))
  const sctx = canvas.getContext('2d')
  if (sctx) {
    sctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    draw(sctx, cssWidth / 2, cssHeight / 2)
  }
  return { canvas, w: cssWidth, h: cssHeight, hw: cssWidth / 2, hh: cssHeight / 2 }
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
  ctx.arc(cx, cy, r * 1.95, 0, TAU)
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
  ctx.arc(cx, cy, r, 0, TAU)
  ctx.fill()

  // Delicate star-chart rim in light mode, subtle specular limb in dark mode
  ctx.strokeStyle = isDark
    ? `rgba(232, 240, 255, ${(0.14 * alphaScale).toFixed(3)})`
    : `rgba(28, 36, 54, ${(0.2 * alphaScale).toFixed(3)})`
  ctx.lineWidth = 1
  ctx.stroke()

  ctx.restore()
}

function makeSphereSprite(r: number, isDark: boolean, alphaScale: number, dpr: number): Sprite {
  const half = Math.ceil(r * 1.95 + 2)
  return makeSprite(half * 2, half * 2, dpr, (sctx, cx, cy) => {
    drawShadedSphere(sctx, cx, cy, r, isDark, alphaScale)
  })
}

function makeRingedPlanetSprite(
  r: number,
  rxMul: number,
  ryMul: number,
  tilt: number,
  isDark: boolean,
  alphaScale: number,
  dpr: number,
): Sprite {
  const rx = r * rxMul
  const ry = r * ryMul
  const half = Math.ceil(Math.max(r * 1.95, rx + Math.max(2, rx * 0.08)) + 3)
  return makeSprite(half * 2, half * 2, dpr, (sctx, cx, cy) => {
    drawRingHalf(sctx, cx, cy, rx, ry, tilt, Math.PI, TAU, isDark, alphaScale)
    drawShadedSphere(sctx, cx, cy, r, isDark, alphaScale)
    drawRingHalf(sctx, cx, cy, rx, ry, tilt, 0, Math.PI, isDark, alphaScale)
  })
}

function makeGalaxyCoreSprite(coreRadius: number, isDark: boolean, alphaScale: number): Sprite {
  // Smooth radial gradient upscales seamlessly via bilinear GPU filtering from a compact 256px canvas.
  const texSize = 256
  const canvas = document.createElement('canvas')
  canvas.width = texSize
  canvas.height = texSize
  const sctx = canvas.getContext('2d')
  if (sctx) {
    const c = texSize / 2
    const r = c - 2
    const coreGlow = sctx.createRadialGradient(c, c, 0, c, c, r)
    if (isDark) {
      coreGlow.addColorStop(0, `rgba(228, 236, 252, ${(0.16 * alphaScale).toFixed(3)})`)
      coreGlow.addColorStop(0.28, `rgba(196, 208, 234, ${(0.065 * alphaScale).toFixed(3)})`)
      coreGlow.addColorStop(1, 'rgba(0, 0, 0, 0)')
    } else {
      coreGlow.addColorStop(0, `rgba(28, 36, 54, ${(0.045 * alphaScale).toFixed(3)})`)
      coreGlow.addColorStop(0.32, `rgba(28, 36, 54, ${(0.016 * alphaScale).toFixed(3)})`)
      coreGlow.addColorStop(1, 'rgba(245, 244, 240, 0)')
    }
    sctx.fillStyle = coreGlow
    sctx.beginPath()
    sctx.arc(c, c, r, 0, TAU)
    sctx.fill()
  }
  const size = coreRadius * 2
  return { canvas, w: size, h: size, hw: coreRadius, hh: coreRadius }
}

function makeGalaxyDiscSprite(
  galaxy: GalaxyDot[],
  dotCount: number,
  galaxyRadius: number,
  isDark: boolean,
  alphaScale: number,
  dpr: number,
): Sprite {
  const half = Math.ceil(galaxyRadius * 1.06 + 4)
  const spriteDpr = Math.min(dpr, 1.5)
  return makeSprite(half * 2, half * 2, spriteDpr, (sctx, cx, cy) => {
    const coolColor = isDark ? '#e2eafa' : '#1c2436'
    const warmColor = isDark ? '#ffc498' : '#b83d0d'
    const coolMult = isDark ? alphaScale : alphaScale * 0.34
    const warmMult = isDark ? alphaScale * 0.75 : alphaScale * 0.34

    // Pre-render the un-tilted disc once; each frame composites it with rotate + scale(1, 0.52).
    // Slight radius lift (~1.25x) preserves dot luminance under the 0.52 vertical foreshortening.
    for (let pass = 0; pass < 2; pass++) {
      const drawWarm = pass === 1
      sctx.fillStyle = drawWarm ? warmColor : coolColor
      const mult = drawWarm ? warmMult : coolMult
      for (let i = 0; i < dotCount; i++) {
        const dot = galaxy[i]
        if (dot.warm !== drawWarm) continue
        const theta = (dot.arm * TAU) / 3 + dot.radius * 3.8 + dot.angleOffset
        const r = Math.max(2, (dot.radius + dot.radialJitter) * galaxyRadius)
        sctx.globalAlpha = dot.alpha * mult
        sctx.beginPath()
        sctx.arc(cx + Math.cos(theta) * r, cy + Math.sin(theta) * r, dot.size * 1.25, 0, TAU)
        sctx.fill()
      }
    }
    sctx.globalAlpha = 1
  })
}

function buildSprites(
  galaxy: GalaxyDot[],
  width: number,
  height: number,
  dpr: number,
  isDark: boolean,
): BackdropSprites {
  const compact = width < 720
  const wide = width >= 1240
  const alphaScale = compact ? 0.72 : 1
  const minDim = Math.min(width, height)
  const galaxyRadius = clamp(minDim * 0.48, 185, 440)
  const dotCount = compact ? 300 : galaxy.length

  const galaxyCore = makeGalaxyCoreSprite(galaxyRadius * 0.72, isDark, alphaScale)
  const galaxyDisc = makeGalaxyDiscSprite(galaxy, dotCount, galaxyRadius, isDark, alphaScale, dpr)

  const shellWidth = 1152 // --shell: 72rem
  const gutter = (width - shellWidth) / 2
  const leftX = clamp(gutter * 0.48, 48, 120)
  const rightX = width - leftX

  let saturn: Sprite | null = null
  let dwarf: Sprite | null = null
  let orb: Sprite | null = null
  let giant: Sprite | null = null
  let moon: Sprite | null = null
  let orbitRx = 0
  let orbitRy = 0

  if (wide) {
    const saturnR = clamp(minDim * 0.035, 22, 31)
    const dwarfR = clamp(minDim * 0.024, 15, 21)
    const orbR = clamp(minDim * 0.019, 11, 17)
    const giantR = clamp(minDim * 0.044, 28, 39)
    const moonR = Math.max(4, giantR * 0.15)
    orbitRx = giantR * 1.85
    orbitRy = giantR * 0.54

    saturn = makeRingedPlanetSprite(saturnR, 1.9, 0.52, -0.34, isDark, alphaScale, dpr)
    dwarf = makeRingedPlanetSprite(dwarfR, 1.85, 0.48, 0.28, isDark, alphaScale * 0.9, dpr)
    orb = makeSphereSprite(orbR, isDark, alphaScale, dpr)
    giant = makeSphereSprite(giantR, isDark, alphaScale, dpr)
    moon = makeSphereSprite(moonR, isDark, alphaScale, dpr)
  } else if (!compact) {
    const orbR = clamp(minDim * 0.018, 10, 15)
    const giantR = clamp(minDim * 0.04, 24, 34)
    const moonR = Math.max(3.5, giantR * 0.15)
    orbitRx = giantR * 1.75
    orbitRy = giantR * 0.52

    orb = makeSphereSprite(orbR, isDark, 0.85, dpr)
    giant = makeSphereSprite(giantR, isDark, 0.72, dpr)
    moon = makeSphereSprite(moonR, isDark, 0.72, dpr)
  }

  const orbitStroke = isDark
    ? `rgba(220, 228, 245, ${(0.095 * alphaScale).toFixed(3)})`
    : `rgba(28, 36, 54, ${(0.08 * alphaScale).toFixed(3)})`

  return {
    galaxyCore,
    galaxyDisc,
    saturn,
    dwarf,
    orb,
    giant,
    moon,
    orbitStroke,
    compact,
    wide,
    alphaScale,
    leftX,
    rightX,
    orbitRx,
    orbitRy,
  }
}

function drawSprite(ctx: CanvasRenderingContext2D, sprite: Sprite, cx: number, cy: number) {
  ctx.drawImage(sprite.canvas, cx - sprite.hw, cy - sprite.hh, sprite.w, sprite.h)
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
    let scrollY = window.scrollY || 0

    let targetMx = 0
    let targetMy = 0
    let smoothMx = 0
    let smoothMy = 0
    let lastTime = performance.now()
    let simTime = 0
    let nextMeteorAt = 4500
    let meteor: Meteor | null = null

    let sprites: BackdropSprites | null = null
    let spriteDark = isDark
    let coolStars: ActiveStar[] = []
    let warmStars: ActiveStar[] = []

    function rebuildStarLayout() {
      const starLimit = width < 720 ? 76 : stars.length
      const cool: ActiveStar[] = []
      const warm: ActiveStar[] = []
      for (let i = 0; i < starLimit; i++) {
        const star = stars[i]
        const item: ActiveStar = {
          bx: star.nx * width,
          by: star.ny * height,
          mxMul: 14 * star.depth,
          scrollMul: 0.06 * star.depth,
          size: star.size,
          glintR: star.size * 3.1,
          alpha: star.alpha,
          phase: star.phase,
          speed: star.speed,
          glint: star.glint,
        }
        if (star.warm) warm.push(item)
        else cool.push(item)
      }
      coolStars = cool
      warmStars = warm
    }

    function rebuildSprites() {
      if (width <= 0 || height <= 0) return
      sprites = buildSprites(galaxy, width, height, dpr, isDark)
      spriteDark = isDark
    }

    function resize(): boolean {
      const nextWidth = window.innerWidth
      const nextHeight = window.innerHeight
      const nextDpr = Math.min(window.devicePixelRatio || 1, 2)
      if (nextWidth === width && nextHeight === height && nextDpr === dpr && sprites) return false
      width = nextWidth
      height = nextHeight
      dpr = nextDpr
      canvas!.width = Math.round(width * dpr)
      canvas!.height = Math.round(height * dpr)
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0)
      rebuildStarLayout()
      rebuildSprites()
      return true
    }

    function drawStarGroup(
      group: ActiveStar[],
      color: string,
      alphaMult: number,
      timeSec: number,
    ) {
      if (group.length === 0) return
      ctx!.fillStyle = color
      ctx!.strokeStyle = color
      ctx!.lineWidth = 0.8
      ctx!.lineCap = 'round'

      for (let i = 0; i < group.length; i++) {
        const star = group[i]
        let px = star.bx + smoothMx * star.mxMul
        if (px < 0) px += width
        else if (px >= width) px -= width

        const rawY = star.by - scrollY * star.scrollMul + smoothMy * star.mxMul
        const py = ((rawY % height) + height) % height
        const twinkle = motionOn ? 0.58 + 0.42 * Math.sin(timeSec * star.speed + star.phase) : 0.82
        ctx!.globalAlpha = star.alpha * twinkle * alphaMult

        ctx!.beginPath()
        ctx!.arc(px, py, star.size, 0, TAU)
        ctx!.fill()

        if (star.glint) {
          const r = star.glintR
          ctx!.beginPath()
          ctx!.moveTo(px - r, py)
          ctx!.lineTo(px + r, py)
          ctx!.moveTo(px, py - r)
          ctx!.lineTo(px, py + r)
          ctx!.stroke()
        }
      }
    }

    function drawFrame(timeMs: number) {
      if (!sprites) return
      const timeSec = timeMs / 1000
      const { alphaScale, compact, wide } = sprites

      ctx!.clearRect(0, 0, width, height)

      // 1. Twinkling parallax starfield (zero string allocations; batched by color via globalAlpha)
      drawStarGroup(
        coolStars,
        isDark ? '#e6edfc' : '#1c2436',
        isDark ? alphaScale : alphaScale * 0.36,
        timeSec,
      )
      drawStarGroup(
        warmStars,
        isDark ? '#ffc69e' : '#b83d0d',
        isDark ? alphaScale : alphaScale * 0.65,
        timeSec,
      )
      ctx!.globalAlpha = 1

      // 2. Slow-rotating dotted spiral galaxy behind the center viewport (2 blits instead of 600 arcs + gradient)
      const galaxyX = width * 0.53 + smoothMx * 10
      const galaxyY = height * 0.46 + smoothMy * 10 - clamp(scrollY * 0.025, 0, 60)
      const galaxyRot = motionOn ? timeSec * 0.018 : 0.42

      drawSprite(ctx!, sprites.galaxyCore, galaxyX, galaxyY)

      ctx!.save()
      ctx!.translate(galaxyX, galaxyY)
      ctx!.rotate(-0.36)
      ctx!.scale(1, 0.52)
      ctx!.rotate(galaxyRot)
      drawSprite(ctx!, sprites.galaxyDisc, 0, 0)
      ctx!.restore()

      // 3. 3D-shaded ringed planets and orbiting moon flanking the content column (cached offscreen sprites)
      const planetShiftY = clamp(scrollY * 0.035, 0, 75)

      if (wide) {
        // 3a. Top-left ringed Saturn-like sphere
        if (sprites.saturn) {
          drawSprite(ctx!, sprites.saturn, sprites.leftX + smoothMx * 16, height * 0.23 + smoothMy * 16 - planetShiftY * 0.65)
        }

        // 3b. Lower-left dwarf ringed planet
        if (sprites.dwarf) {
          drawSprite(ctx!, sprites.dwarf, sprites.leftX * 0.94 + smoothMx * 14, height * 0.78 + smoothMy * 14 - planetShiftY * 0.5)
        }

        // 3c. Top-right bright celestial orb
        if (sprites.orb) {
          drawSprite(ctx!, sprites.orb, sprites.rightX + smoothMx * 12, height * 0.19 + smoothMy * 12 - planetShiftY * 0.45)
        }

        // 3d. Bottom-right planet + orbiting moon
        const giantX = sprites.rightX - 6 + smoothMx * 20
        const giantY = height * 0.77 + smoothMy * 20 - planetShiftY * 0.75
        const moonAngle = motionOn ? timeSec * 0.26 : 2.35
        const cosA = Math.cos(moonAngle)
        const sinA = Math.sin(moonAngle)
        const localX = cosA * sprites.orbitRx
        const localY = sinA * sprites.orbitRy
        const moonX = giantX + localX * COS_ORBIT_TILT - localY * SIN_ORBIT_TILT
        const moonY = giantY + localX * SIN_ORBIT_TILT + localY * COS_ORBIT_TILT

        ctx!.save()
        ctx!.translate(giantX, giantY)
        ctx!.rotate(ORBIT_TILT)
        ctx!.beginPath()
        ctx!.ellipse(0, 0, sprites.orbitRx, sprites.orbitRy, 0, 0, TAU)
        ctx!.strokeStyle = sprites.orbitStroke
        ctx!.lineWidth = 1
        ctx!.stroke()
        ctx!.restore()

        if (sinA < 0 && sprites.moon) drawSprite(ctx!, sprites.moon, moonX, moonY)
        if (sprites.giant) drawSprite(ctx!, sprites.giant, giantX, giantY)
        if (sinA >= 0 && sprites.moon) drawSprite(ctx!, sprites.moon, moonX, moonY)
      } else if (!compact) {
        // Tablet / small laptop: keep headlines clear and show only right-corner celestial accents
        if (sprites.orb) {
          drawSprite(ctx!, sprites.orb, width * 0.92 + smoothMx * 10, height * 0.14 + smoothMy * 10 - planetShiftY * 0.4)
        }

        const giantX = width * 0.91 + smoothMx * 16
        const giantY = height * 0.84 + smoothMy * 16 - planetShiftY * 0.65
        const moonAngle = motionOn ? timeSec * 0.26 : 2.35
        const cosA = Math.cos(moonAngle)
        const sinA = Math.sin(moonAngle)
        const localX = cosA * sprites.orbitRx
        const localY = sinA * sprites.orbitRy
        const moonX = giantX + localX * COS_ORBIT_TILT - localY * SIN_ORBIT_TILT
        const moonY = giantY + localX * SIN_ORBIT_TILT + localY * COS_ORBIT_TILT

        if (sinA < 0 && sprites.moon) drawSprite(ctx!, sprites.moon, moonX, moonY)
        if (sprites.giant) drawSprite(ctx!, sprites.giant, giantX, giantY)
        if (sinA >= 0 && sprites.moon) drawSprite(ctx!, sprites.moon, moonX, moonY)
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
          const fade = Math.sin(progress * Math.PI)
          const tailLen = 95 * fade
          const tailX = headX - meteor.vx * meteor.invMag * tailLen
          const tailY = headY - meteor.vy * meteor.invMag * tailLen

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
          ctx!.arc(headX, headY, 1.5, 0, TAU)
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
        const vx = dir * (180 + Math.random() * 140)
        const vy = 95 + Math.random() * 80
        meteor = {
          x0: startX,
          y0: startY,
          vx,
          vy,
          invMag: 1 / (Math.hypot(vx, vy) || 1),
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
      const nextDark = document.documentElement.dataset.theme === 'dark'
      motionOn = document.documentElement.dataset.motion !== 'off'
      isLoading = document.documentElement.hasAttribute('data-loading')
      scrollY = window.scrollY || 0

      if (nextDark !== isDark || !sprites || spriteDark !== nextDark) {
        isDark = nextDark
        rebuildSprites()
      }

      if (!motionOn) {
        smoothMx = 0
        smoothMy = 0
        meteor = null
        drawFrame(simTime)
        return
      }
      drawFrame(simTime)
      if (!document.hidden && !isLoading) {
        lastTime = performance.now()
        frame = requestAnimationFrame(step)
      }
    }

    function onPointerMove(event: PointerEvent) {
      if (!motionOn || event.pointerType !== 'mouse') return
      targetMx = (event.clientX / Math.max(1, width) - 0.5) * 2
      targetMy = (event.clientY / Math.max(1, height) - 0.5) * 2
    }

    function onScroll() {
      scrollY = window.scrollY || 0
    }

    function onResize() {
      if (!resize()) return
      scrollY = window.scrollY || 0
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
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onResize, { passive: true })
    document.addEventListener('visibilitychange', syncAndRender)

    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
      document.removeEventListener('visibilitychange', syncAndRender)
      sprites = null
    }
  }, [])

  return <canvas ref={canvasRef} className="cosmic-backdrop" aria-hidden="true" />
}
