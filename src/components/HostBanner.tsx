import { useHost } from '../host/HostContext'

export function HostBanner() {
  const { line } = useHost()
  return (
    <div
      role="status"
      aria-live="polite"
      className="min-h-[3.5rem] border-t-2 border-border bg-surface px-8 py-2 text-center text-3xl font-bold"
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
