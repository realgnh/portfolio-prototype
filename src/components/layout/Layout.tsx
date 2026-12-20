import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Outlet, useLocation, useNavigate, useNavigationType } from 'react-router-dom'
import { sections } from '../../content/sections'
import type { ShortcutAction } from '../../content/shortcuts'
import { toggleMotion, toggleTheme } from '../../lib/preferences'
import { useSectionReveal } from '../../lib/reveal'
import { preloadRoute } from '../../lib/routes'
import { sceneNavigate } from '../../lib/sceneTransition'
import { smoothScrollTo } from '../../lib/smoothScroll'
import { ToastProvider } from '../../lib/toast'
import { useShortcuts } from '../../lib/useShortcuts'
import { ChatLauncher } from '../chat/ChatLauncher'
import { CommandMenu } from './CommandMenu'
import { CosmicBackdrop } from './CosmicBackdrop'
import { EasterEgg } from './EasterEgg'
import { Footer } from './Footer'
import { Header } from './Header'
import { LoadingScreen } from './LoadingScreen'
import { SceneSlate } from './SceneSlate'
import { ScrollRuler } from './ScrollRuler'

const ShortcutsHelp = lazy(() => import('./ShortcutsHelp').then(m => ({ default: m.ShortcutsHelp })))

/**
 * The frame around every page: loading screen, header, main content, footer, Quick search,
 * Ask my portfolio, the keyboard-shortcut cheat sheet, the easter egg and toasts.
 */
export function Layout() {
  const { pathname, hash } = useLocation()
  const navigationType = useNavigationType()
  const previousPath = useRef(pathname)
  const main = useRef<HTMLElement>(null)
  const frame = useRef<HTMLDivElement>(null)
  useSectionReveal(frame, pathname)
  const [menuOpen, setMenuOpen] = useState(false)
  const focusBeforeMenu = useRef<HTMLElement | null>(null)
  const menuIsOpen = useRef(false)
  const [chatOpen, setChatOpen] = useState(false)
  const [helpOpen, setHelpOpen] = useState(false)
  const navigate = useNavigate()

  // Remember what had focus before Quick search opened, and put it back when it closes.
  const openMenu = useCallback(() => {
    focusBeforeMenu.current = document.activeElement as HTMLElement | null
    menuIsOpen.current = true
    setMenuOpen(true)
  }, [])
  const closeMenu = useCallback(() => {
    menuIsOpen.current = false
    setMenuOpen(false)
    // Only hand focus back if Quick search wasn't reopened in the meantime.
    requestAnimationFrame(() => { if (!menuIsOpen.current) focusBeforeMenu.current?.focus() })
  }, [])
  const openChat = useCallback(() => setChatOpen(true), [])
  const closeChat = useCallback(() => setChatOpen(false), [])
  const openHelp = useCallback(() => setHelpOpen(true), [])
  const closeHelp = useCallback(() => setHelpOpen(false), [])

  // Keyboard shortcuts (src/content/shortcuts.ts).
  const runShortcut = useCallback((action: ShortcutAction) => {
    if (action.type === 'go') sceneNavigate(action.to, navigate)
    else if (action.type === 'theme') toggleTheme()
    else if (action.type === 'motion') toggleMotion()
    else if (action.type === 'search') openMenu()
    else if (action.type === 'ask') setChatOpen(true)
    else if (action.type === 'help') setHelpOpen(open => !open)
    else if (action.type === 'top') smoothScrollTo(0)
  }, [navigate, openMenu])
  useShortcuts(runShortcut)

  useLayoutEffect(() => {
    const changed = previousPath.current !== pathname
    previousPath.current = pathname
    if (changed) main.current?.focus({ preventScroll: true })
    if (hash) {
      const targetId = hash.slice(1)
      if (!targetId) return
      const target = document.getElementById(targetId)
      if (target) {
        target.scrollIntoView()
      } else if (frame.current) {
        // Lazy route may still be resolving; scroll as soon as the anchor target mounts.
        const observer = new MutationObserver(() => {
          const el = document.getElementById(targetId)
          if (el) {
            el.scrollIntoView()
            observer.disconnect()
          }
        })
        observer.observe(frame.current, { childList: true, subtree: true })
        return () => observer.disconnect()
      }
    } else if (changed && navigationType !== 'POP') {
      window.scrollTo({ top: 0, behavior: 'instant' })
    }
  }, [pathname, hash, navigationType])

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        if (menuIsOpen.current) closeMenu()
        else openMenu()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [openMenu, closeMenu])

  // Warm lazy route chunks on link hover/focus/click so transitions stay instant behind SceneSlate.
  useEffect(() => {
    function warm(event: Event) {
      const anchor = (event.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null
      if (!anchor || anchor.hasAttribute('download') || (anchor.target && anchor.target !== '_self')) return
      const href = anchor.getAttribute('href')
      if (!href || !href.startsWith('/') || href.startsWith('//') || /\.[a-z0-9]+$/i.test(href)) return
      preloadRoute(href)
    }
    document.addEventListener('pointerover', warm, { passive: true })
    document.addEventListener('focusin', warm, { passive: true })
    document.addEventListener('click', warm, { capture: true, passive: true })
    return () => {
      document.removeEventListener('pointerover', warm)
      document.removeEventListener('focusin', warm)
      document.removeEventListener('click', warm, true)
    }
  }, [])

  return (
    <ToastProvider>
      <CosmicBackdrop />
      <LoadingScreen />
      <SceneSlate />
      <ScrollRuler />
      <a className="skip-link" href="#main-content">{sections.skip}</a>
      <Header onOpenSearch={openMenu} />
      <main id="main-content" ref={main} tabIndex={-1}>
        <div className="route-frame" key={pathname} ref={frame}>
          <Suspense fallback={null}>
            <Outlet />
          </Suspense>
        </div>
      </main>
      <Footer />
      {menuOpen && <CommandMenu onClose={closeMenu} onAsk={openChat} onShortcuts={openHelp} />}
      {helpOpen && (
        <Suspense fallback={null}>
          <ShortcutsHelp onClose={closeHelp} />
        </Suspense>
      )}
      <ChatLauncher open={chatOpen} onOpen={openChat} onClose={closeChat} onShortcuts={openHelp} />
      <EasterEgg />
    </ToastProvider>
  )
}
