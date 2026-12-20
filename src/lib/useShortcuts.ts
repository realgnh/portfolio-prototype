/**
 * Runs the keyboard shortcuts from src/content/shortcuts.ts.
 * Ignored while typing in a text box or when Ctrl/⌘/Alt is held.
 */
import { useEffect, useRef } from 'react'
import { shortcuts } from '../content/shortcuts'
import type { ShortcutAction } from '../content/shortcuts'

/** How long you have to press the second key of a sequence like G then W (ms). */
const SEQUENCE_TIMEOUT = 1000

const exactShortcuts = new Map<string, ShortcutAction>()
const prefixShortcuts = new Set<string>()
for (const shortcut of shortcuts) {
  exactShortcuts.set(shortcut.keys.join(','), shortcut.action)
  for (let i = 1; i < shortcut.keys.length; i++) {
    prefixShortcuts.add(shortcut.keys.slice(0, i).join(','))
  }
}

function isTyping(target: EventTarget | null) {
  return target instanceof HTMLElement && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))
}

export function useShortcuts(run: (action: ShortcutAction) => void) {
  const runRef = useRef(run)
  runRef.current = run

  useEffect(() => {
    let pending = ''
    let timer = 0

    function onKey(event: KeyboardEvent) {
      // Holding a key down doesn't repeat shortcuts (e.g. holding T would flicker the theme).
      if (event.repeat || event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey || isTyping(event.target)) return
      if (document.querySelector('[role="dialog"][aria-modal="true"]')) return // let open dialogs handle keys
      const key = event.key.length === 1 ? event.key.toLowerCase() : event.key
      const sequence = pending ? `${pending},${key}` : key
      const exact = exactShortcuts.get(sequence)
      window.clearTimeout(timer)
      if (exact) {
        event.preventDefault()
        pending = ''
        runRef.current(exact)
      } else if (prefixShortcuts.has(sequence)) {
        pending = sequence
        timer = window.setTimeout(() => { pending = '' }, SEQUENCE_TIMEOUT)
      } else {
        pending = ''
      }
    }

    window.addEventListener('keydown', onKey)
    return () => { window.removeEventListener('keydown', onKey); window.clearTimeout(timer) }
  }, [])
}
