export const STORAGE_PREFIX = 'minutehost_'

/** Reads JSON from localStorage and runs it through `validate`; returns null if absent or invalid. */
export function readStored<T>(key: string, validate: (value: unknown) => T | null): T | null {
  try {
    const raw = localStorage.getItem(STORAGE_PREFIX + key)
    return raw === null ? null : validate(JSON.parse(raw))
  } catch {
    return null
  }
}

export function writeStored(key: string, value: unknown): void {
  try {
    localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value))
  } catch {
    // Storage may be full or disabled; the app still works without persistence.
  }
}

export function clearStored(key: string): void {
  try {
    localStorage.removeItem(STORAGE_PREFIX + key)
  } catch {
    // ignore
  }
}
