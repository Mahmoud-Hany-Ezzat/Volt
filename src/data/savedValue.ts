import { useSyncExternalStore } from 'react'

/** A value kept in this browser's storage and shared by every component and tab that uses it. */
export function createSavedValue<T>(storageKey: string, parse: (saved: string | null) => T) {
  let value: T | undefined
  const listeners = new Set<() => void>()

  function load(): T {
    try {
      return parse(localStorage.getItem(storageKey))
    } catch {
      return parse(null)
    }
  }

  function get(): T {
    value ??= load()
    return value
  }

  function set(next: T) {
    value = next
    try {
      localStorage.setItem(storageKey, JSON.stringify(next))
    } catch {
      // Storage is full or blocked: the value still works until the tab closes.
    }
    listeners.forEach((listener) => listener())
  }

  function subscribe(listener: () => void) {
    const onStorage = ({ key }: StorageEvent) => {
      // A null key means all storage was cleared.
      if (key !== storageKey && key !== null) return
      value = load()
      listener()
    }
    listeners.add(listener)
    window.addEventListener('storage', onStorage)
    return () => {
      listeners.delete(listener)
      window.removeEventListener('storage', onStorage)
    }
  }

  /** The value, kept up to date with changes on this page and in other tabs. */
  const useValue = () => useSyncExternalStore(subscribe, get)

  return { get, set, useValue }
}
