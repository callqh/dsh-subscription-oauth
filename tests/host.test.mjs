/**
 * The host service, driven against stand-in seams.
 *
 * These tests exist because the interesting behaviour of this plugin is
 * entirely in how it maps one seam's vocabulary onto a request/response
 * surface — and that mapping is the part no type can check. Everything else
 * (the OAuth protocol, token storage, refresh) belongs to upstream and is not
 * simulated here.
 *
 * A real Cordis context is used rather than a hand-rolled `ctx` object,
 * because one of the things under test is that the nested injects actually
 * deliver the seams. Each provider is driven through its own credential key,
 * and the isolation cases prove that two in-flight sign-ins never share state.
 */
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Context, Service } from '@deepseek-ai/cordis'
import { remoteMethods } from '@deepseek-ai/dsh-typert-protocol'
import { SubscriptionAuthService } from '../lib/index.js'

/** Credential keys as the credential seam renders them. */
const CODEX_KEY = 'llm-pi-ai/openai-codex'
const CLAUDE_KEY = 'llm-pi-ai/anthropic'

/** The flow labels the fake seam reports, keyed by credential key. */
const FLOW_LABELS = {
  [CODEX_KEY]: 'OpenAI Codex',
  [CLAUDE_KEY]: 'Anthropic',
}

/**
 * A stand-in for `ctx.authorization`: it records each interaction it was
 * handed and settles only when the test says so, which is what makes the
 * in-flight states observable.
 */
class FakeAuthorization extends Service {
  constructor(ctx) {
    super(ctx, 'authorization')
    this.runs = new Map()
    this.begins = []
    this.cancels = []
  }

  begin(request) {
    this.begins.push(request)
    return new Promise((resolve, reject) => {
      this.runs.set(request.key, { request, resolve, reject, settled: false })
    })
  }

  cancel(key) {
    this.cancels.push(key)
    const run = this.runs.get(key)
    if (run !== undefined && !run.settled) {
      run.settled = true
      run.resolve({ status: 'cancelled' })
    }
    return undefined
  }

  describe(key) {
    const label = FLOW_LABELS[key]
    if (label === undefined) return undefined
    return {
      key,
      label,
      methods: [{ id: 'oauth', label: 'Sign in' }],
      inFlight: this.runs.get(key) !== undefined && !this.runs.get(key).settled,
    }
  }

  /** The live run for one provider key. */
  run(key) {
    const run = this.runs.get(key)
    assert.notEqual(run, undefined, `no authorization run started for ${key}`)
    return run
  }

  /** Push one notice, as the flow would. */
  notify(key, notice) {
    this.run(key).request.interaction.notify(notice)
  }

  /** Ask one question, as the flow would. Attach a handler before awaiting. */
  prompt(key, prompt) {
    return this.run(key).request.interaction.prompt(prompt)
  }

  /** Settle one run with an outcome. */
  settle(key, status) {
    const run = this.run(key)
    if (run.settled) return
    run.settled = true
    run.resolve({ status })
  }

  /** Reject one run, as a failed flow would. */
  fail(key, error) {
    const run = this.run(key)
    if (run.settled) return
    run.settled = true
    run.reject(error)
  }
}

/** A stand-in for `ctx.credentials`, holding records by key. */
class FakeCredentials extends Service {
  constructor(ctx) {
    super(ctx, 'credentials')
    this.records = new Map()
    this.deleted = []
  }

  async readRecord(key) {
    return this.records.get(key)
  }

  async deleteRecord(key) {
    this.deleted.push(key)
    this.records.delete(key)
  }
}

/** A stand-in for `ctx.settings`, answering one describe() shape. */
class FakeSettings extends Service {
  constructor(ctx, providers) {
    super(ctx, 'settings')
    this.providers = providers
    this.throws = false
  }

  describe() {
    if (this.throws) throw new Error('settings unavailable')
    return [{
      ns: 'llm-pi-ai',
      value: { providers: this.providers },
    }]
  }
}

/**
 * Assemble a context with the given seams and one constructed service.
 *
 * `service` is deliberately the TRACEABLE PROXY that `ctx.get()` hands out,
 * not the instance the constructor returned. Cordis wraps every service in a
 * proxy before a caller sees it, and a Remote invocation reaches the method
 * through that proxy — where a `#private` member is unreachable and a field
 * assignment lands on the proxy instead of the service. Driving the raw
 * instance would pass while the real path failed, which is exactly the bug the
 * staging probe found.
 *
 * @param options - which seams to mount, and the settings document to answer.
 * @returns the root context, the proxied service, and the stand-in seams.
 */
async function harness(options = {}) {
  const ctx = new Context()
  const authorization = options.authorization === false ? null : new FakeAuthorization(ctx)
  const credentials = options.credentials === false ? null : new FakeCredentials(ctx)
  const settings = options.settings === false
    ? null
    : new FakeSettings(ctx, options.providers ?? { 'openai-codex': {}, anthropic: {} })
  const instance = new SubscriptionAuthService(ctx)
  // The nested injects run on their own fibers; one turn is enough for the
  // services provided above to reach them.
  await new Promise((resolve) => setTimeout(resolve, 5))
  const service = ctx.get('subscriptionAuth')
  assert.notEqual(service, undefined, 'the service did not register under its key')
  return { ctx, service, instance, authorization, credentials, settings }
}

test('the service exports exactly the Remote methods the client declares', async () => {
  const { ctx, instance } = await harness()
  assert.deepEqual(
    remoteMethods(instance).map((marker) => marker.method),
    ['quota', 'status', 'signIn', 'answer', 'cancel', 'signOut'],
  )
  assert.equal(instance.typertRemote.serviceKey, 'subscriptionAuth')
  assert.equal(instance.typertRemote.namespace, 'subscriptionAuth')
  await ctx.fiber.dispose()
})

test('Remote method arities match the client descriptors', async () => {
  const { ctx, instance } = await harness()
  assert.deepEqual(
    ['quota', 'status', 'signIn', 'answer', 'cancel', 'signOut'].map((name) => instance[name].length),
    [0, 1, 1, 2, 1, 1],
  )
  await ctx.fiber.dispose()
})

test('every Remote method survives the proxy Cordis hands a caller', async () => {
  // The five methods are what the Gateway reflects over, and it calls them on
  // the traceable proxy. This is the regression guard for the private-field
  // and field-assignment hazards documented on the class.
  const { ctx, service } = await harness()
  for (const provider of ['codex', 'claude']) {
    const status = await service.status(provider)
    assert.equal(status.ready, true)
    assert.equal((await service.signIn(provider)).phase, 'running')
    assert.equal((await service.cancel(provider)).phase, 'cancelled')
    assert.equal((await service.signOut(provider)).signedIn, false)
  }
  await ctx.fiber.dispose()
})

test('status reports both providers independently as ready', async () => {
  const { ctx, service } = await harness()
  const codex = await service.status('codex')
  const claude = await service.status('claude')
  for (const status of [codex, claude]) {
    assert.equal(status.ready, true)
    assert.equal(status.signedIn, false)
    assert.equal(status.routeConfigured, true)
    assert.equal(status.flowAvailable, true)
    assert.equal(status.attempt.phase, 'idle')
  }
  assert.equal(codex.flowLabel, 'OpenAI Codex')
  assert.equal(claude.flowLabel, 'Anthropic')
  await ctx.fiber.dispose()
})

test('a stored grant is read only for its own provider', async () => {
  const { ctx, service, credentials } = await harness()
  const expires = Date.UTC(2026, 7, 9, 8, 7, 6)
  credentials.records.set(CLAUDE_KEY, {
    kind: 'grant',
    payload: { type: 'oauth', access: 'sk-ant-oat01-opaque', refresh: 'r', expires },
  })
  const claude = await service.status('claude')
  assert.equal(claude.signedIn, true)
  assert.equal(claude.accountId, null)
  assert.equal(claude.planType, null)
  assert.equal(claude.expiresAt, expires)
  assert.equal((await service.status('codex')).signedIn, false)

  credentials.records.set(CODEX_KEY, {
    kind: 'grant',
    payload: { type: 'oauth', access: 'opaque', expires: 1, accountId: 'acct-0123456789abcdef' },
  })
  const codex = await service.status('codex')
  assert.equal(codex.signedIn, true)
  // The unmasked id must not be what the wire carries.
  assert.equal(codex.accountId, 'acct-012…cdef')
  await ctx.fiber.dispose()
})

test('an unmounted seam is reported, not thrown', async () => {
  const noAuth = await harness({ authorization: false })
  assert.equal((await noAuth.service.status('codex')).ready, false)
  assert.equal((await noAuth.service.status('codex')).flowAvailable, false)
  await assert.rejects(() => noAuth.service.signIn('codex'), /授权服务/)
  await noAuth.ctx.fiber.dispose()

  const noStore = await harness({ credentials: false })
  assert.equal((await noStore.service.status('claude')).ready, false)
  await assert.rejects(() => noStore.service.signOut('claude'), /凭证服务/)
  await noStore.ctx.fiber.dispose()
})

test('a missing route is reported per provider, and an unreadable one as unknown', async () => {
  const missing = await harness({ providers: { 'openai-codex': {} } })
  assert.equal((await missing.service.status('codex')).routeConfigured, true)
  assert.equal((await missing.service.status('claude')).routeConfigured, false)
  await missing.ctx.fiber.dispose()

  const absent = await harness({ settings: false })
  assert.equal((await absent.service.status('claude')).routeConfigured, null)
  await absent.ctx.fiber.dispose()

  const broken = await harness()
  broken.settings.throws = true
  assert.equal((await broken.service.status('codex')).routeConfigured, null)
  await broken.ctx.fiber.dispose()
})

test('a sign-in carries the flow notice and question through to the caller', async () => {
  const { ctx, service, authorization } = await harness()

  const started = await service.signIn('claude')
  assert.equal(started.phase, 'running')

  authorization.notify(CLAUDE_KEY, {
    message: 'Complete login in your browser',
    url: 'https://claude.example.test/authorize',
  })
  const pending = authorization.prompt(CLAUDE_KEY, {
    kind: 'select',
    message: 'Select Anthropic login method:',
    options: [{ id: 'browser', label: 'Browser login (default)' }],
  })
  pending.catch(() => {})

  const waiting = await service.status('claude')
  assert.equal(waiting.attempt.phase, 'running')
  assert.deepEqual(waiting.attempt.notice, {
    message: 'Complete login in your browser',
    url: 'https://claude.example.test/authorize',
    code: null,
  })
  assert.deepEqual(waiting.attempt.prompt, {
    kind: 'select',
    message: 'Select Anthropic login method:',
    placeholder: null,
    options: [{ id: 'browser', label: 'Browser login (default)', description: null }],
  })
  // The other provider has no attempt of its own while Claude is waiting.
  assert.equal((await service.status('codex')).attempt.phase, 'idle')

  await service.answer('claude', 'browser')
  assert.equal(await pending, 'browser')

  authorization.settle(CLAUDE_KEY, 'authorized')
  await new Promise((resolve) => setTimeout(resolve, 5))
  const settled = await service.status('claude')
  assert.equal(settled.attempt.phase, 'authorized')
  assert.equal(settled.attempt.prompt, null)
  await ctx.fiber.dispose()
})

test('a second sign-in while one runs reports the live attempt instead of failing', async () => {
  const { ctx, service, authorization } = await harness()
  await service.signIn('codex')
  const again = await service.signIn('codex')
  assert.equal(again.phase, 'running')
  // The seam refuses a second `begin()` for a live key; reaching it would have
  // thrown ALREADY_IN_FLIGHT out to the caller.
  assert.equal(authorization.begins.length, 1)
  await ctx.fiber.dispose()
})

test('two providers can sign in at once without sharing attempts or answers', async () => {
  const { ctx, service, authorization } = await harness()
  await service.signIn('codex')
  await service.signIn('claude')
  assert.equal(authorization.begins.length, 2)
  assert.deepEqual(authorization.begins.map((request) => request.key), [CODEX_KEY, CLAUDE_KEY])

  const codexQuestion = authorization.prompt(CODEX_KEY, {
    kind: 'select',
    message: 'Select OpenAI Codex login method:',
    options: [{ id: 'browser', label: 'Browser login (default)' }],
  })
  codexQuestion.catch(() => {})
  const claudeQuestion = authorization.prompt(CLAUDE_KEY, {
    kind: 'select',
    message: 'Select Anthropic login method:',
    options: [{ id: 'browser', label: 'Browser login (default)' }],
  })
  claudeQuestion.catch(() => {})

  const codex = await service.status('codex')
  const claude = await service.status('claude')
  assert.equal(codex.attempt.prompt.message, 'Select OpenAI Codex login method:')
  assert.equal(claude.attempt.prompt.message, 'Select Anthropic login method:')

  await service.answer('codex', 'browser')
  assert.equal(await codexQuestion, 'browser')
  // Answering Codex must not settle (or withdraw) Claude's question.
  assert.equal((await service.status('claude')).attempt.prompt.message, 'Select Anthropic login method:')

  const cancelled = await service.cancel('claude')
  assert.equal(cancelled.phase, 'cancelled')
  assert.equal((await service.status('codex')).attempt.phase, 'running')
  assert.deepEqual(authorization.cancels, [CLAUDE_KEY])
  await ctx.fiber.dispose()
})

test('answering with no question pending is an error, not a no-op', async () => {
  const { ctx, service } = await harness()
  await assert.rejects(() => service.answer('codex', 'anything'), /没有等待回答的问题/)
  await ctx.fiber.dispose()
})

test('cancelling settles the attempt as cancelled and withdraws it upstream', async () => {
  const { ctx, service, authorization } = await harness()
  await service.signIn('codex')
  const state = await service.cancel('codex')
  assert.equal(state.phase, 'cancelled')
  assert.deepEqual(authorization.cancels, [CODEX_KEY])
  await ctx.fiber.dispose()
})

test('a flow failure becomes a message on that provider only', async () => {
  const { ctx, service, authorization } = await harness()
  await service.signIn('codex')
  await service.signIn('claude')
  authorization.fail(CODEX_KEY, new Error('Device flow timed out'))
  await new Promise((resolve) => setTimeout(resolve, 5))
  const codex = await service.status('codex')
  assert.equal(codex.attempt.phase, 'failed')
  assert.equal(codex.attempt.error, 'Device flow timed out')
  assert.equal((await service.status('claude')).attempt.phase, 'running')
  await ctx.fiber.dispose()
})

test('sign-out deletes only that provider record and re-reads the state', async () => {
  const { ctx, service, credentials } = await harness()
  credentials.records.set(CODEX_KEY, {
    kind: 'grant',
    payload: { type: 'oauth', access: 'opaque', expires: 1, accountId: 'acct-0123456789abcdef' },
  })
  credentials.records.set(CLAUDE_KEY, {
    kind: 'grant',
    payload: { type: 'oauth', access: 'sk-ant-oat01-opaque', refresh: 'r', expires: 2 },
  })
  assert.equal((await service.status('codex')).signedIn, true)
  assert.equal((await service.status('claude')).signedIn, true)

  const afterCodex = await service.signOut('codex')
  assert.deepEqual(credentials.deleted, [CODEX_KEY])
  assert.equal(afterCodex.signedIn, false)
  assert.equal((await service.status('claude')).signedIn, true)

  const afterClaude = await service.signOut('claude')
  assert.deepEqual(credentials.deleted, [CODEX_KEY, CLAUDE_KEY])
  assert.equal(afterClaude.signedIn, false)
  await ctx.fiber.dispose()
})

test('an unknown provider is refused by every method', async () => {
  const { ctx, service } = await harness()
  await assert.rejects(() => service.status('openai'), /不支持的登录方式：openai/)
  await assert.rejects(() => service.signIn('openai'), /不支持的登录方式/)
  await assert.rejects(() => service.answer('openai', 'x'), /不支持的登录方式/)
  await assert.rejects(() => service.cancel('openai'), /不支持的登录方式/)
  await assert.rejects(() => service.signOut('openai'), /不支持的登录方式/)
  await ctx.fiber.dispose()
})

test('unloading the plugin withdraws every running sign-in', async () => {
  const { ctx, service, authorization } = await harness()
  await service.signIn('codex')
  await service.signIn('claude')
  await ctx.fiber.dispose()
  assert.equal(authorization.cancels.includes(CODEX_KEY), true)
  assert.equal(authorization.cancels.includes(CLAUDE_KEY), true)
})
