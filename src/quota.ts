import type { CredentialProvider } from '@deepseek-ai/dsh-credentials'
import { CODEX_PROVIDER } from './providers/codex.ts'
import type { CodexQuota, QuotaWindow } from './wire.ts'

// Never accept a destination, account or header from the browser or a custom route.
const USAGE_URL = 'https://chatgpt.com/backend-api/wham/usage'
const UNAVAILABLE = { state: 'unavailable' } as const

function object(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function seconds(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value > 0 && value < 1e10
}

/** Project the standard Codex limits, not code reviews or model-specific extras. */
export function parseQuota(data: unknown, checkedAt: number): CodexQuota {
  if (!object(data) || !object(data.rate_limit)) return UNAVAILABLE
  const windows: QuotaWindow[] = []
  for (const kind of ['primary', 'secondary'] as const) {
    const raw = data.rate_limit[`${kind}_window`]
    if (!object(raw)) continue
    const used = raw.used_percent
    if (typeof used !== 'number' || !Number.isFinite(used) || used < 0 || used > 100) continue
    const resetsAt = seconds(raw.reset_at) ? raw.reset_at * 1000
      : seconds(raw.reset_after_seconds) ? checkedAt + raw.reset_after_seconds * 1000 : null
    windows.push({
      kind,
      remaining: Math.round((100 - used) * 100) / 100,
      durationSeconds: seconds(raw.limit_window_seconds) ? raw.limit_window_seconds : null,
      resetsAt,
    })
  }
  return windows.length ? { state: 'ready', windows, checkedAt } : UNAVAILABLE
}

/** One host request shared by concurrent composers. No persistent grant or quota cache. */
export class QuotaReader {
  private pending: { controller: AbortController; result: Promise<CodexQuota> } | undefined

  invalidate(): void {
    this.pending?.controller.abort()
    this.pending = undefined
  }

  read(credentials: CredentialProvider | undefined): Promise<CodexQuota> {
    if (!credentials) return Promise.resolve(UNAVAILABLE)
    if (this.pending) return this.pending.result
    const controller = new AbortController()
    const result = this.request(credentials, controller.signal).finally(() => {
      if (this.pending?.controller === controller) this.pending = undefined
    })
    this.pending = { controller, result }
    return result
  }

  private async request(credentials: CredentialProvider, signal: AbortSignal): Promise<CodexQuota> {
    try {
      const record = await credentials.readRecord(CODEX_PROVIDER.credentialKey)
      if (record?.kind !== 'grant' || !object(record.payload)) return { state: 'signedOut' }
      const { type, access, accountId, expires } = record.payload
      if (type !== 'oauth' || typeof access !== 'string' || !access.trim()) return { state: 'signedOut' }
      if (typeof expires === 'number' && expires <= Date.now()) return { state: 'expired' }
      signal.throwIfAborted()
      const response = await fetch(USAGE_URL, {
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${access}`,
          ...(typeof accountId === 'string' && accountId ? { 'ChatGPT-Account-Id': accountId } : {}),
        },
        redirect: 'error',
        signal: AbortSignal.any([signal, AbortSignal.timeout(10_000)]),
      })
      if (!response.ok) {
        void response.body?.cancel().catch(() => {})
        if (response.status === 401) return { state: 'expired' }
        if (response.status === 429) return { state: 'limited' }
        return UNAVAILABLE
      }
      const data: unknown = await response.json()
      return signal.aborted ? UNAVAILABLE : parseQuota(data, Date.now())
    } catch {
      // Never serialize upstream text, request headers or transport errors to Remote.
      return UNAVAILABLE
    }
  }
}
