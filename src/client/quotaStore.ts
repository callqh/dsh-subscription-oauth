import { useSyncExternalStore } from 'react'
import type { CodexQuota } from '../wire.ts'

const REFRESH_MS = 5 * 60_000
const COLOR_KEY = 'dsh-codex-oauth.quotaColors'
const errors = {
  signedOut: 'quotaSignedOut', expired: 'quotaExpired', limited: 'quotaLimited', unavailable: 'quotaUnavailable',
} as const

interface Snapshot {
  quota?: CodexQuota
  busy: boolean
}

function readColors() {
  try { return window.localStorage.getItem(COLOR_KEY) === '1' } catch { return false }
}

/** One request and one refresh timer for the settings page and all visible rings. */
export function createQuotaStore(read: () => Promise<CodexQuota>) {
  const listeners = new Set<() => void>()
  let snapshot: Snapshot = { busy: false }
  let colors = readColors()
  let unsaved = false
  let view = { ...snapshot, colors, unsaved }
  let timer: ReturnType<typeof setTimeout> | undefined

  function publish(next: Snapshot) {
    snapshot = next
    view = { ...snapshot, colors, unsaved }
    listeners.forEach((notify) => notify())
  }

  function setColors(enabled: boolean) {
    colors = enabled
    unsaved = false
    try { window.localStorage.setItem(COLOR_KEY, enabled ? '1' : '0') } catch { unsaved = true }
    // Keep the request identity intact when a preference changes mid-refresh.
    publish(snapshot)
  }

  async function refresh() {
    if (snapshot.busy || !listeners.size) return
    clearTimeout(timer)
    const pending = { quota: snapshot.quota, busy: true }
    publish(pending)
    const quota = await read().catch(() => ({ state: 'unavailable' } as const))
    // Signing out or removing the last view invalidates this request.
    if (snapshot !== pending) return
    const now = Date.now()
    let delay = REFRESH_MS
    if (quota.state === 'ready') {
      for (const { resetsAt } of quota.windows) {
        if (resetsAt && resetsAt > now) delay = Math.min(delay, resetsAt - now + 500)
      }
    }
    timer = setTimeout(refresh, delay)
    publish({ quota, busy: false })
  }

  function subscribe(notify: () => void) {
    listeners.add(notify)
    if (listeners.size === 1) void refresh()
    return () => {
      listeners.delete(notify)
      if (!listeners.size) {
        clearTimeout(timer)
        publish({ busy: false })
      }
    }
  }

  function authChanged(signedIn: boolean) {
    clearTimeout(timer)
    if (!signedIn) {
      publish({ quota: { state: 'signedOut' }, busy: false })
      return
    }
    publish({ busy: false })
    void refresh()
  }

  return { subscribe, getSnapshot: () => view, refresh, authChanged, setColors }
}

export type QuotaStore = ReturnType<typeof createQuotaStore>

export function useQuota(store: QuotaStore) {
  const { quota, busy, colors, unsaved } = useSyncExternalStore(store.subscribe, store.getSnapshot)
  return {
    ready: quota?.state === 'ready' ? quota : null,
    error: quota && quota.state !== 'ready' ? errors[quota.state] : null,
    busy: busy || !quota,
    colors, unsaved, setColors: store.setColors,
    refresh: store.refresh,
  }
}
