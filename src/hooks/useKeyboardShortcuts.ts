import { useEffect, useRef } from 'react'

interface ShortcutMap {
  [combo: string]: (e: KeyboardEvent) => void
}

/**
 * Register keyboard shortcuts globally.
 * Combo format: "cmd+enter", "ctrl+k", "escape"
 */
export function useKeyboardShortcuts(shortcuts: ShortcutMap) {
  const shortcutsRef = useRef(shortcuts)
  shortcutsRef.current = shortcuts

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const parts: string[] = []
      if (e.metaKey || e.ctrlKey) parts.push('cmd')
      if (e.shiftKey) parts.push('shift')
      if (e.altKey) parts.push('alt')
      parts.push(e.key.toLowerCase())
      const combo = parts.join('+')

      const action = shortcutsRef.current[combo]
      if (action) {
        e.preventDefault()
        action(e)
      }
    }

    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])
}
