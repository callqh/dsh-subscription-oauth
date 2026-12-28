import assert from 'node:assert/strict'
import { test } from 'node:test'
import { QuotaReader, parseQuota } from '../lib/quota.js'

const now = 1_800_000_000_000
const payload = {
  rate_limit: {
    primary_window: { used_percent: 26, limit_window_seconds: 18_000, reset_at: now / 1000 + 60, reset_after_seconds: 59 },
    secondary_window: { used_percent: 100, limit_window_seconds: 604_800, reset_after_seconds: 600 },
  },
  email: 'never-return-this',
  code_review_rate_limit: { primary_window: { used_percent: 50 } },
}

test('only standard windows cross the wire; convert used to remaining and seconds to ms', () => {
  assert.deepEqual(parseQuota(payload, now), {
    state: 'ready', checkedAt: now, windows: [
      { kind: 'primary', remaining: 74, durationSeconds: 18000, resetsAt: now + 60_000 },
      { kind: 'secondary', remaining: 0, durationSeconds: 604800, resetsAt: now + 600_000 },
    ],
  })
})

test('missing and malformed windows are not reported as full or empty', () => {
  for (const used_percent of [null, undefined, true, '60', NaN, -1, 101]) {
    assert.deepEqual(parseQuota({ rate_limit: { primary_window: { used_percent } } }, now), { state: 'unavailable' })
  }
  assert.deepEqual(parseQuota({ rate_limit: { secondary_window: { used_percent: 0 } } }, now).windows,
    [{ kind: 'secondary', remaining: 100, durationSeconds: null, resetsAt: null }])
  assert.deepEqual(parseQuota(null, now), { state: 'unavailable' })
})

const grant = { kind: 'grant', payload: { type: 'oauth', access: 'fake-access', refresh: 'not-used', accountId: 'fake-id' } }
const store = { async readRecord(key) { assert.equal(key, 'llm-pi-ai/openai-codex'); return grant } }

test('quota uses the current OAuth access only, at a fixed URL without redirects', async (t) => {
  const fetch = t.mock.method(globalThis, 'fetch', async () => Response.json(payload))
  const reader = new QuotaReader()
  const quota = await reader.read(store)
  assert.equal(quota.state, 'ready')
  assert.doesNotMatch(JSON.stringify(quota), /fake-|not-used|never-return/)
  const [url, options] = fetch.mock.calls[0].arguments
  assert.equal(url, 'https://chatgpt.com/backend-api/wham/usage')
  assert.equal(options.redirect, 'error')
  assert.deepEqual(options.headers, { Accept: 'application/json', Authorization: 'Bearer fake-access', 'ChatGPT-Account-Id': 'fake-id' })
  assert.ok(options.signal instanceof AbortSignal)
  await reader.read({ readRecord: async () => ({ kind: 'grant', payload: { type: 'oauth', access: 'second' } }) })
  assert.deepEqual(fetch.mock.calls[1].arguments[1].headers, { Accept: 'application/json', Authorization: 'Bearer second' })
})

test('missing, non-OAuth and expired grants never start network or auth operations', async (t) => {
  const fetch = t.mock.method(globalThis, 'fetch', async () => Response.json(payload))
  const reader = new QuotaReader()
  for (const record of [undefined, { kind: 'api-key', key: 'unused' }, { kind: 'grant', payload: { access: 'wrong' } }]) {
    assert.deepEqual(await reader.read({ readRecord: async () => record }), { state: 'signedOut' })
  }
  const expired = { kind: 'grant', payload: { ...grant.payload, expires: 1 } }
  assert.deepEqual(await reader.read({ readRecord: async () => expired }), { state: 'expired' })
  assert.deepEqual(await reader.read(undefined), { state: 'unavailable' })
  assert.equal(fetch.mock.callCount(), 0)
})

test('HTTP errors, invalid JSON and network errors expose only safe states', async (t) => {
  const reader = new QuotaReader()
  let response
  t.mock.method(globalThis, 'fetch', async () => {
    if (!response) throw new Error('fake-access')
    return response
  })
  assert.deepEqual(await reader.read(store), { state: 'unavailable' })
  for (const [status, state] of [[401, 'expired'], [429, 'limited'], [503, 'unavailable'], [200, 'unavailable']]) {
    response = new Response('fake-access', { status })
    assert.deepEqual(await reader.read(store), { state })
  }
})
