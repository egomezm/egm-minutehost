import { useEffect, useRef } from 'react'

type Handlers = Record<string, () => void>

/** Maps `event.key` (lowercased; " " for Space) to handlers. Ignored while typing in form fields. */
export function useHotkeys(handlers: Handlers, enabled = true): void {
  const ref = useRef(handlers)
  useEffect(() => {
    ref.current = handlers
  })

  useEffect(() => {
    if (!enabled) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      const target = e.target as HTMLElement | null
      if (target?.closest('input, textarea, select, [contenteditable="true"], [role="dialog"]')) {
        return
      }
      const handler = ref.current[e.key.toLowerCase()]
      if (!handler) return
      e.preventDefault()
      if (!e.repeat) handler()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [enabled])
}
