/**
 * Our own smooth scrolling. Browsers skip `behavior: 'smooth'` when the computer's
 * "reduce animations" setting is on, so we animate the scroll ourselves and follow the
 * site's own Animations switch instead.
 */
import { motionAllowed } from './preferences'

let frame = 0
let stopActive: (() => void) | null = null

/** Smoothly scrolls the page to `top` (pixels). Takes longer for longer distances, up to `maxDuration` ms. */
export function smoothScrollTo(top: number, maxDuration = 900) {
  stopActive?.()
  const start = window.scrollY
  const distance = top - start
  if (!motionAllowed() || Math.abs(distance) < 2) {
    window.scrollTo({ top, behavior: 'instant' })
    return
  }
  const duration = Math.min(maxDuration, 350 + Math.abs(distance) * 0.25)
  const began = performance.now()

  // Stop if the visitor scrolls themselves, cleaning up both listeners symmetrically.
  const stop = () => {
    cancelAnimationFrame(frame)
    frame = 0
    window.removeEventListener('wheel', stop)
    window.removeEventListener('touchstart', stop)
    if (stopActive === stop) stopActive = null
  }
  stopActive = stop
  window.addEventListener('wheel', stop, { passive: true })
  window.addEventListener('touchstart', stop, { passive: true })

  function step(now: number) {
    const t = Math.min((now - began) / duration, 1)
    const eased = t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2 // easeInOutCubic
    window.scrollTo({ top: start + distance * eased, behavior: 'instant' })
    if (t < 1) frame = requestAnimationFrame(step)
    else stop()
  }
  frame = requestAnimationFrame(step)
}

/** Smoothly scrolls to an element, leaving room for the sticky header. */
export function smoothScrollToElement(element: Element | null, offset = 88) {
  if (!element) return
  smoothScrollTo(element.getBoundingClientRect().top + window.scrollY - offset)
}
