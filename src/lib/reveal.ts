/**
 * Section reveal: every time a page opens, its sections fade up one after another,
 * and sections further down fade up when you scroll to them.
 *
 * Which elements count as "sections": the direct children of the page
 * (see SELECTOR). Styles are `.reveal` / `.is-visible` in src/styles/base.css.
 * With animations off, everything simply shows.
 */
import { useEffect } from 'react'
import { motionAllowed } from './preferences'

/** Fired by the loading screen when it disappears, so the first reveal isn't hidden behind it. */
export const LOADED_EVENT = 'portfolio:loaded'

const SELECTOR = '.route-frame > :not(title):not(meta), .route-frame > .page > *'
/** Delay between sections that are already on screen when the page opens (ms). */
const STAGGER = 90

export function useSectionReveal(container: React.RefObject<HTMLElement | null>, routeKey: string) {
  useEffect(() => {
    const root = container.current
    if (!root) return
    if (!motionAllowed() || !('IntersectionObserver' in window)) return

    const tracked = new Set<HTMLElement>()
    let observer: IntersectionObserver | undefined
    let batchTimer = 0

    function scan() {
      const items = root!.querySelectorAll<HTMLElement>(SELECTOR)
      for (const item of items) {
        if (item.matches('.page') || tracked.has(item)) continue
        tracked.add(item)
        item.classList.add('reveal')
        observer?.observe(item)
      }
    }

    function start() {
      let batch = 0
      observer = new IntersectionObserver(entries => {
        let revealed = false
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          const item = entry.target as HTMLElement
          item.style.transitionDelay = `${batch++ * STAGGER}ms`
          item.classList.add('is-visible')
          observer!.unobserve(item)
          revealed = true
        }
        // Later scroll reveals start without a queue.
        if (revealed) {
          window.clearTimeout(batchTimer)
          batchTimer = window.setTimeout(() => { batch = 0 }, 50)
        }
      }, { rootMargin: '0px 0px -8% 0px' })
      tracked.forEach(item => observer!.observe(item))
    }

    scan()

    const loading = document.documentElement.hasAttribute('data-loading')
    if (loading) window.addEventListener(LOADED_EVENT, start, { once: true })
    else start()

    // Lazy routes (and lazy sections inside .page) mount asynchronously after pathname changes.
    const mutations = new MutationObserver(records => {
      for (const record of records) {
        if (record.addedNodes.length === 0) continue
        const target = record.target
        if (target === root || (target instanceof Element && target.parentElement === root && target.matches('.page'))) {
          scan()
          return
        }
      }
    })
    mutations.observe(root, { childList: true, subtree: true })

    return () => {
      mutations.disconnect()
      window.removeEventListener(LOADED_EVENT, start)
      window.clearTimeout(batchTimer)
      observer?.disconnect()
      tracked.forEach(item => { item.classList.remove('reveal', 'is-visible'); item.style.transitionDelay = '' })
    }
  }, [container, routeKey])
}
