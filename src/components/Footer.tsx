export const APP_VERSION = __APP_VERSION__

export function Footer() {
  return (
    <footer className="py-2 text-center text-sm opacity-80">
      Minute to Win It – Host · v{APP_VERSION}
    </footer>
  )
}
