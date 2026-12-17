import { useHost } from '../host/HostContext'

export function HostBanner() {
  const { line } = useHost()
  return (
    <div
      role="status"
      aria-live="polite"
      className={
        line
          ? 'border-t-2 border-border bg-surface px-4 py-1 text-center text-lg sm:px-8 sm:text-2xl font-bold'
          : 'sr-only'
      }
    >
      {line && (
        <>
          <span aria-hidden="true">🎙️ </span>
          {line}
        </>
      )}
    </div>
  )
}
