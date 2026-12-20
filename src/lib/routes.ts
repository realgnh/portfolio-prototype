/**
 * Code-split secondary routes and route-level preloading.
 * Home stays eager in main.tsx for instant first paint; every other page downloads
 * on demand (and preloads on link hover/focus or during the scene-cut slate wipe).
 */
import { lazy } from 'react'

const loaders = {
  work: () => import('../pages/Projects'),
  workDetail: () => import('../pages/ProjectDetail'),
  hobby: () => import('../pages/HobbyProjects'),
  experience: () => import('../pages/Experience'),
  resume: () => import('../pages/Resume'),
  contact: () => import('../pages/Contact'),
  notFound: () => import('../pages/NotFound'),
} as const

type RouteKey = keyof typeof loaders

const preloaded = new Set<RouteKey>()

function matchRoute(pathname: string): RouteKey | null {
  if (pathname === '/' || pathname === '/about') return null
  if (pathname === '/work' || pathname === '/projects') return 'work'
  if (/^\/(?:work|projects)\/[^/]+/.test(pathname)) return 'workDetail'
  if (pathname === '/hobby-projects') return 'hobby'
  if (pathname === '/experience') return 'experience'
  if (pathname === '/resume') return 'resume'
  if (pathname === '/contact') return 'contact'
  return 'notFound'
}

/** Warms the JS chunk for an internal route ahead of navigation (safe to call repeatedly). */
export function preloadRoute(to: string) {
  let pathname = to
  if (!to.startsWith('/') || to.includes('?') || to.includes('#')) {
    try { pathname = new URL(to, window.location.href).pathname } catch { return }
  }
  const key = matchRoute(pathname)
  if (!key || preloaded.has(key)) return
  preloaded.add(key)
  void loaders[key]().catch(() => { preloaded.delete(key) })
}

export const LazyProjects = lazy(() => loaders.work().then(m => ({ default: m.Projects })))
export const LazyProjectDetail = lazy(() => loaders.workDetail().then(m => ({ default: m.ProjectDetail })))
export const LazyHobbyProjects = lazy(() => loaders.hobby().then(m => ({ default: m.HobbyProjects })))
export const LazyExperience = lazy(() => loaders.experience().then(m => ({ default: m.Experience })))
export const LazyResume = lazy(() => loaders.resume().then(m => ({ default: m.Resume })))
export const LazyContact = lazy(() => loaders.contact().then(m => ({ default: m.Contact })))
export const LazyNotFound = lazy(() => loaders.notFound().then(m => ({ default: m.NotFound })))
