/**
 * Render the subscription sign-in page for real.
 *
 * `tests/client.test.mjs` covers the wiring — which slot, which key, which
 * descriptors — and stops before the first render. That leaves the largest
 * remaining risk uncovered: the page is rendered by the host's own React tree,
 * so a throw anywhere in these components surfaces as a blank settings dialog
 * for the user. The error boundaries contain the blast radius, but a contained
 * crash is still a card that does not work.
 *
 * Two deliberate choices about fidelity:
 *
 * - **Real React and a real DOM.** Components are mounted with `react-dom` into
 *   jsdom, so hooks, effects and event handlers run the way they will in a
 *   browser, and the assertions are made against rendered text.
 * - **Stubbed primitives, not the host's.** The host's atoms cannot be imported
 *   outside the page's bundler — the published package statically pulls in
 *   shiki, katex and CSS Modules, all of which the harness inlines into its own
 *   bundle. What is under test here is this plugin's component, not the host's
 *   word for "button", so the stubs render plain elements and forward the props
 *   that carry meaning (`onClick`, `disabled`, `children`). The gate that guards
 *   against a host missing a primitive is covered separately in
 *   `client.test.mjs`.
 *
 * Nothing in the bundle is mocked: `client/client.js` is loaded through a
 * stand-in `window.__ModuleLoader__`, exactly as the page loads it. The page
 * renders both provider cards in every case, and assertions scope to the card
 * they are about so a Codex change cannot hide in a Claude assertion.
 */
import assert from 'node:assert/strict'
import { after, test } from 'node:test'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { JSDOM } from 'jsdom'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const BUNDLE = join(root, 'client/client.js')

/** The DOM the components render into, installed as globals for React. */
// No `pretendToBeVisual`: its requestAnimationFrame loop keeps the process
// alive forever, and the test run then hangs instead of failing.
const dom = new JSDOM('<!doctype html><html><body></body></html>', { url: 'http://127.0.0.1/' })
// Assigned with defineProperty: recent Node versions expose `navigator` as a
// getter-only global, and a bare assignment throws before any test runs.
for (const [name, value] of Object.entries({
  window: dom.window,
  document: dom.window.document,
  navigator: dom.window.navigator,
  IS_REACT_ACT_ENVIRONMENT: true,
})) {
  Object.defineProperty(globalThis, name, { value, writable: true, configurable: true })
}

// Imported AFTER the DOM exists, and that ordering is load-bearing: React
// decides at module-evaluation time whether it is in a browser, and a copy that
// loaded before `document` existed renders but never wires up its event system —
// `onChange` and `onSubmit` then silently never fire.
const React = await import('react')
const { Fragment, jsx, jsxs } = await import('react/jsx-runtime')
const { createRoot } = await import('react-dom/client')
const act = React.act ?? (await import('react-dom/test-utils')).act

/**
 * Stand-ins for the host's atoms: plain elements that pass through the props
 * the card's behaviour depends on.
 * @returns the module the bundle's `require` answers with.
 */
function makePrimitives(names) {
  // Void elements take no children; handing React one is a hard error, which is
  // exactly what a naive passthrough does to <input>.
  const VOID = new Set(['input', 'img', 'br', 'hr'])
  const passthrough = (tag) => function Primitive({ children, icon, ...rest }) {
    if (VOID.has(tag)) return React.createElement(tag, rest)
    return React.createElement(tag, rest, icon ?? null, children)
  }
  const glyph = (name) => function Icon(props) {
    return React.createElement('span', { 'data-icon': name, ...props })
  }
  const primitives = {
    Button: passthrough('button'),
    Input: passthrough('input'),
    Tag: function Tag({ tone, children }) {
      return React.createElement('span', { 'data-tone': tone }, children)
    },
  }
  // Every icon the cards name is built from the list they publish, and they
  // must be OWN properties: the bundle wraps this module with `__toESM`, which
  // copies own enumerable keys into a fresh namespace object, so a lazy Proxy —
  // whose `ownKeys` forwards to an empty target — would hand the card
  // `undefined`. Only the icons; Button/Input/Tag are already the real
  // stand-ins above.
  for (const name of names) if (!(name in primitives)) primitives[name] = glyph(name)
  return primitives
}

/**
 * Load the built bundle the way the page does.
 * @returns the plugin face it exported.
 */
async function loadFace() {
  let registration
  globalThis.window.__ModuleLoader__ = {
    load(value) {
      registration = value
    },
  }
  await import(`${pathToFileURL(BUNDLE).href}?render=${String(Date.now())}`)
  const host = (names) => (specifier) => {
    if (specifier === 'react') return React
    if (specifier === 'react/jsx-runtime') return { Fragment, jsx, jsxs }
    if (specifier === '@deepseek-ai/dsh-client-ui-primitives') return makePrimitives(names)
    throw new Error(`unexpected require: ${specifier}`)
  }
  // A probe execution with an empty host, only to read the list the cards
  // publish; a factory call is a pure re-evaluation, so the real face is built
  // straight after. Restating the list here is what the first version did, and
  // adding one icon to the card broke this lane until it was synced.
  const names = registration.factory(host([])).REQUIRED_PRIMITIVES
  return registration.factory(host(names))
}

/**
 * Wire the plugin face up to a stand-in context and produce the section element.
 *
 * `get` is how the page reaches the Remote namespace, and returning `undefined`
 * from it stands in for a mount that never resolved — the failure this suite has
 * to be able to see, because in the app it is otherwise invisible.
 *
 * @param api - what the page's Remote calls should answer, or undefined.
 * @returns the section element.
 */
async function mountSection(api, toolbar = false) {
  const face = await loadFace()
  const slots = []
  const ctx = {
    effect(callback) { callback() },
    inject(services, callback) { if (toolbar && services.includes('remote.subscriptionAuth')) callback(ctx) },
    get(service) { return service === 'remote.subscriptionAuth' ? api : undefined },
    locale: { register: () => () => {}, bind: () => (key) => key },
    slots: {
      inject(_slot, register) { register() },
      register(options, component) { slots.push({ options, component }); return () => {} },
    },
    remote: { $mount: () => Promise.resolve(async () => {}) },
  }
  face.apply(ctx)
  if (toolbar) return slots.find(({ options }) => options.name === 'conversation.input.right').component
  assert.equal(slots.length, 1, 'the page was not registered into the settings.section slot')
  return slots[0].component({})
}

/** Every mounted root, so the run can unmount them and let the process exit. */
const mounted = []

// Cards poll while an attempt is running; without an explicit unmount those
// timers outlive the test file and hold the event loop open.
after(async () => {
  for (const reactRoot of mounted) {
    await act(async () => {
      reactRoot.unmount()
    })
  }
  dom.window.close()
})

/**
 * Render a node into a fresh container and return its text.
 * @param node - the React element.
 * @returns the container and readers scoped to a provider card.
 */
async function render(node) {
  const container = document.createElement('div')
  document.body.append(container)
  const reactRoot = createRoot(container)
  mounted.push(reactRoot)
  await act(async () => {
    reactRoot.render(node)
  })
  const card = (provider) => container.querySelector(`[data-provider="${provider}"]`)
  return {
    container,
    text: () => container.textContent ?? '',
    html: () => container.innerHTML,
    buttons: () => [...container.querySelectorAll('button')],
    card,
    cardText: (provider) => card(provider)?.textContent ?? '',
    cardButtons: (provider) => [...(card(provider)?.querySelectorAll('button') ?? [])],
    async click(button) {
      await act(async () => {
        button.dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true }))
      })
    },
  }
}

/** Wait for a card (or the page) to reach a rendered state. */
async function waitFor(predicate, timeoutMs = 3000) {
  const deadline = Date.now() + timeoutMs
  while (Date.now() < deadline) {
    if (predicate()) return
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 50))
    })
  }
  throw new Error('timed out waiting for the rendered state')
}

/** A status the host could answer with, overridable per case. */
function status(overrides = {}) {
  return {
    ready: true,
    signedIn: false,
    accountId: null,
    planType: null,
    expiresAt: null,
    routeConfigured: true,
    flowAvailable: true,
    flowLabel: 'OpenAI Codex',
    attempt: { phase: 'idle', notice: null, prompt: null, error: null },
    ...overrides,
  }
}

/** A running attempt view, for cases that need one. */
function attempt(overrides = {}) {
  return { phase: 'running', notice: null, prompt: null, error: null, ...overrides }
}

/**
 * A Remote stand-in answering `status(provider)` from a map.
 *
 * Every call records its arguments, so a test can prove the card passed the
 * right provider and did not cross wires.
 */
function makeApi(statuses = {}) {
  const calls = { status: [], signIn: [], answer: [], cancel: [], signOut: [] }
  const view = (provider) => statuses[provider] ?? status()
  const api = {
    status: async (provider) => {
      calls.status.push(provider)
      return { ok: true, value: view(provider) }
    },
    signIn: async (provider) => {
      calls.signIn.push(provider)
      return { ok: true, value: view(provider).attempt }
    },
    answer: async (provider, value) => {
      calls.answer.push([provider, value])
      return { ok: true, value: view(provider).attempt }
    },
    cancel: async (provider) => {
      calls.cancel.push(provider)
      return { ok: true, value: attempt({ phase: 'cancelled' }) }
    },
    signOut: async (provider) => {
      calls.signOut.push(provider)
      return { ok: true, value: status() }
    },
  }
  return { api, calls }
}

test('the page renders both provider cards with their own sign-in controls', async () => {
  const { api, calls } = makeApi()
  const view = await render(await mountSection(api))
  await waitFor(() => /codexSignIn/.test(view.cardText('codex')))

  assert.match(view.text(), /heading/)
  assert.match(view.text(), /intro/)
  for (const provider of ['codex', 'claude']) {
    assert.match(view.cardText(provider), new RegExp(`${provider}Title`))
    assert.match(view.cardText(provider), new RegExp(`${provider}Subtitle`))
    assert.match(view.cardText(provider), new RegExp(`${provider}SignInHint`))
    assert.match(view.cardText(provider), /signedOut/)
    assert.match(view.cardText(provider), new RegExp(`${provider}SignIn`))
    assert.doesNotMatch(view.cardText(provider), /routeMissing/)
  }
  // Each card asked the host for its own provider only.
  assert.deepEqual(calls.status.sort(), ['claude', 'codex'])
})

test('clicking one card’s sign-in sends that provider id to the host', async () => {
  const { api, calls } = makeApi()
  const view = await render(await mountSection(api))
  await waitFor(() => /claudeSignIn/.test(view.cardText('claude')))

  const button = view.cardButtons('claude').find((candidate) => (candidate.textContent ?? '').includes('claudeSignIn'))
  assert.notEqual(button, undefined)
  await view.click(button)
  assert.deepEqual(calls.signIn, ['claude'])
})

test('signed-in Codex shows account, plan and expiry while Claude stays signed out', async () => {
  const { api } = makeApi({
    codex: status({
      signedIn: true,
      accountId: 'acct-012…cdef',
      planType: 'plus',
      expiresAt: Date.UTC(2026, 0, 2, 3, 4, 5),
    }),
  })
  const view = await render(await mountSection(api))
  await waitFor(() => /acct-012…cdef/.test(view.cardText('codex')))

  const codex = view.cardText('codex')
  assert.match(codex, /signedIn/)
  assert.match(codex, /planPlus/)
  assert.match(codex, /signOut/)
  assert.doesNotMatch(codex, /unknown/)
  assert.match(view.cardText('claude'), /signedOut/)
  assert.match(view.cardText('claude'), /claudeSignIn/)
  assert.doesNotMatch(view.cardText('claude'), /acct-012…cdef/)
})

test('signed-in Claude shows only the facts its opaque grant carries', async () => {
  const expires = Date.UTC(2026, 7, 9, 8, 7, 6)
  const { api } = makeApi({ claude: status({ signedIn: true, expiresAt: expires, flowLabel: 'Anthropic' }) })
  const view = await render(await mountSection(api))
  await waitFor(() => /signedIn/.test(view.cardText('claude')))

  const claude = view.cardText('claude')
  assert.match(claude, /signedIn/)
  assert.match(claude, /expires/)
  assert.match(claude, /signOut/)
  // No account or plan exists for this token, and the card must not invent
  // rows with "unknown" to fill the space.
  assert.doesNotMatch(claude, /account/)
  assert.doesNotMatch(claude, /plan/)
  assert.doesNotMatch(claude, /unknown/)
  assert.doesNotMatch(claude, /claudeSignIn/)
})

test('the device-code notice shows the code, the address and a copy control', async () => {
  const { api } = makeApi({
    codex: status({
      attempt: attempt({
        notice: { message: 'Enter this code', url: 'https://example.test/device', code: 'ABCD-EFGH' },
      }),
    }),
  })
  const view = await render(await mountSection(api))
  const codex = view.card('codex')
  assert.notEqual(codex, null)
  const text = codex.textContent ?? ''
  assert.match(text, /ABCD-EFGH/)
  // The address must be readable, not merely clickable: this is the headless
  // path, where the reader may not have a browser on this machine.
  assert.match(text, /https:\/\/example\.test\/device/)
  assert.equal(codex.querySelector('a')?.getAttribute('href'), 'https://example.test/device')
  assert.match(text, /copyCode/)
  assert.match(text, /cancel/)
  // Claude has nothing running and keeps its own sign-in control.
  assert.match(view.cardText('claude'), /claudeSignIn/)
})

test('the browser-login notice opens the page, offers the link, and tells the truth', async () => {
  const opened = []
  const originalOpen = dom.window.open
  dom.window.open = (url) => {
    opened.push(url)
    return null
  }
  const { api } = makeApi({
    claude: status({
      attempt: attempt({
        notice: {
          message: 'A browser window should open. Complete login to finish.',
          url: 'https://auth.example.test/authorize?x=1',
          code: null,
        },
      }),
    }),
  })
  try {
    const view = await render(await mountSection(api))
    const claude = view.card('claude')
    assert.notEqual(claude, null)
    const text = claude.textContent ?? ''
    assert.match(text, /browserOpening/)
    // The upstream line is replaced by one that is true in this embedding.
    assert.doesNotMatch(text, /A browser window should open/)
    assert.match(text, /copyLink/)
    const link = claude.querySelector('a')
    assert.equal(link?.getAttribute('href'), 'https://auth.example.test/authorize?x=1')
    assert.deepEqual(opened, ['https://auth.example.test/authorize?x=1'])
  } finally {
    dom.window.open = originalOpen
  }
})

test('a copy button puts the thing on the clipboard', async () => {
  const written = []
  Object.defineProperty(dom.window.navigator, 'clipboard', {
    value: { writeText: async (value) => { written.push(value) } },
    configurable: true,
  })
  const { api } = makeApi({
    codex: status({
      attempt: attempt({
        notice: { message: 'Enter this code', url: 'https://example.test/device', code: 'ABCD-EFGH' },
      }),
    }),
  })
  const view = await render(await mountSection(api))
  const copyButton = view.cardButtons('codex').find((button) => (button.textContent ?? '').includes('copyCode'))
  assert.notEqual(copyButton, undefined)
  await view.click(copyButton)
  assert.deepEqual(written, ['ABCD-EFGH'])
})

test('a Claude select prompt renders as choices and answers for Claude only', async () => {
  // The first thing Anthropic's flow asks: browser login or copy-code login.
  const { api, calls } = makeApi({
    claude: status({
      attempt: attempt({
        prompt: {
          kind: 'select',
          message: 'Select Anthropic login method:',
          placeholder: null,
          options: [
            { id: 'browser', label: 'Browser login (default)', description: null },
            { id: 'copy_code', label: 'Copy code login (headless)', description: null },
          ],
        },
      }),
    }),
  })
  const view = await render(await mountSection(api))
  const claude = view.card('claude')
  assert.notEqual(claude, null)
  const text = claude.textContent ?? ''
  assert.match(text, /Select Anthropic login method/)
  assert.match(text, /Browser login/)
  assert.match(text, /Copy code login/)
  // Two choices plus cancel — and no text input anywhere.
  assert.equal(claude.querySelectorAll('input').length, 0)
  assert.equal(view.cardButtons('claude').length, 3)

  const copyCode = view.cardButtons('claude').find((button) => (button.textContent ?? '').includes('Copy code login'))
  assert.notEqual(copyCode, undefined, 'the copy-code choice was not rendered as a button')
  await view.click(copyCode)
  assert.deepEqual(calls.answer, [['claude', 'copy_code']])
})

test('a text prompt renders an input and submits the typed answer with its provider', async () => {
  const { api, calls } = makeApi({
    claude: status({
      attempt: attempt({
        prompt: { kind: 'text', message: 'Paste the code Anthropic shows after you sign in:', placeholder: 'code#state', options: null },
      }),
    }),
  })
  const view = await render(await mountSection(api))
  const input = view.card('claude')?.querySelector('input')
  assert.notEqual(input, null)
  assert.match(view.cardText('claude'), /Paste the code Anthropic shows/)
  assert.equal(input?.getAttribute('placeholder'), 'code#state')

  // React tracks a controlled input's value; writing through the prototype
  // setter is what makes it see the change rather than swallow it.
  await act(async () => {
    const setter = Object.getOwnPropertyDescriptor(dom.window.HTMLInputElement.prototype, 'value').set
    setter.call(input, 'the-code#the-state')
    input.dispatchEvent(new dom.window.Event('input', { bubbles: true }))
  })
  assert.equal(input.value, 'the-code#the-state', 'the controlled input did not take the typed value')

  // The form is submitted rather than the button clicked: jsdom implements no
  // default action for a submit button, so a click would never raise `submit`.
  const form = view.card('claude')?.querySelector('form')
  assert.notEqual(form, null, 'the text prompt has no form')
  await act(async () => {
    form.dispatchEvent(new dom.window.Event('submit', { bubbles: true, cancelable: true }))
  })
  assert.deepEqual(calls.answer, [['claude', 'the-code#the-state']])
})

test('an unrecognised plan tier is formatted rather than printed raw', async () => {
  // The claim is an internal identifier — `self_serve_business_prolite` is a
  // real one, and printing it verbatim makes a working card look broken.
  const { api } = makeApi({
    codex: status({
      signedIn: true,
      accountId: 'acct-012…cdef',
      planType: 'self_serve_business_prolite',
      expiresAt: Date.UTC(2026, 9, 10, 9, 4, 32),
    }),
  })
  const view = await render(await mountSection(api))
  await waitFor(() => /Self Serve Business Prolite/.test(view.cardText('codex')))
  assert.doesNotMatch(view.cardText('codex'), /self_serve_business_prolite/)
})

test('an unmounted seam, a missing flow and a missing route each speak only in their card', async () => {
  const { api } = makeApi({ codex: status({ ready: false }) })
  const view = await render(await mountSection(api))
  await waitFor(() => /seamsMissing/.test(view.cardText('codex')))
  assert.match(view.cardText('codex'), /seamsMissing/)
  assert.match(view.cardText('claude'), /claudeSignIn/)
})

test('a missing flow disables that card’s sign-in button', async () => {
  const { api } = makeApi({ claude: status({ flowAvailable: false, flowLabel: null }) })
  const view = await render(await mountSection(api))
  await waitFor(() => /claudeFlowMissing/.test(view.cardText('claude')))
  assert.match(view.cardText('claude'), /claudeFlowMissing/)
  const disabled = view.cardButtons('claude').find((button) => (button.textContent ?? '').includes('claudeSignIn'))
  assert.equal(disabled?.disabled, true)
  assert.match(view.cardText('codex'), /codexSignIn/)
})

test('a missing route warns in the affected card and does not disable sign-in', async () => {
  const { api, calls } = makeApi({ claude: status({ routeConfigured: false }) })
  const view = await render(await mountSection(api))
  await waitFor(() => /claudeRouteMissingTitle/.test(view.cardText('claude')))
  const claude = view.cardText('claude')
  assert.match(claude, /claudeRouteMissingTitle/)
  assert.match(claude, /claudeRouteMissing/)
  assert.match(claude, /claudeSignIn/)
  assert.doesNotMatch(view.cardText('codex'), /routeMissing/)
  const signIn = view.cardButtons('claude').find((button) => (button.textContent ?? '').includes('claudeSignIn'))
  assert.equal(signIn?.disabled, false)
  await view.click(signIn)
  assert.deepEqual(calls.signIn, ['claude'])
})

test('a failed attempt shows the flow’s own message in that card', async () => {
  const { api } = makeApi({
    codex: status({
      attempt: { phase: 'failed', notice: null, prompt: null, error: 'Device flow timed out' },
    }),
  })
  const view = await render(await mountSection(api))
  await waitFor(() => /Device flow timed out/.test(view.cardText('codex')))
  assert.match(view.cardText('codex'), /statusFailed/)
  assert.match(view.cardText('codex'), /Device flow timed out/)
  assert.doesNotMatch(view.cardText('claude'), /Device flow timed out/)
  assert.match(view.cardText('claude'), /claudeSignIn/)
})

test('a page whose host interface never appears says so instead of staying blank', async () => {
  const view = await render(await mountSection(undefined))
  assert.match(view.text(), /connecting/)
  await waitFor(() => /namespaceMissing/.test(view.text()), 4000)
  // And no sign-in control, because there is nothing behind it.
  assert.equal(view.buttons().length, 0)
})

test('one card whose host call fails does not blank the other card', async () => {
  const { api } = makeApi()
  api.status = async (provider) => (provider === 'codex'
    ? { ok: false, error: { message: 'transport down' } }
    : { ok: true, value: status() })
  const view = await render(await mountSection(api))
  await waitFor(() => /transport down/.test(view.cardText('codex')))
  assert.match(view.cardText('codex'), /transport down/)
  assert.match(view.cardText('claude'), /claudeSignIn/)
})

test('one provider can be signing in while the other stays idle', async () => {
  const { api } = makeApi({
    codex: status({
      attempt: attempt({
        notice: { message: 'Enter this code', url: 'https://example.test/device', code: 'ABCD-EFGH' },
      }),
    }),
  })
  const view = await render(await mountSection(api))
  const codex = view.cardText('codex')
  const claude = view.cardText('claude')
  assert.match(codex, /statusRunning/)
  assert.match(codex, /cancel/)
  assert.match(claude, /signedOut/)
  assert.match(claude, /claudeSignIn/)
  assert.doesNotMatch(claude, /ABCD-EFGH/)
})

test('Codex quota stays off Claude cards and composers and prioritizes five hours', async () => {
  const { api } = makeApi({ claude: status({ signedIn: true }) })
  let reads = 0
  api.quota = async () => {
    reads++
    return { ok: true, value: { state: 'ready', checkedAt: Date.now(), windows: [
      { kind: 'primary', durationSeconds: 604800, remaining: 12, resetsAt: null },
      { kind: 'secondary', durationSeconds: 18000, remaining: 78, resetsAt: null },
    ] } }
  }
  const page = await render(await mountSection(api))
  assert.doesNotMatch(page.cardText('claude'), /quota/)
  const toolbar = await mountSection(api, true)
  const composer = (provider) => toolbar({
    sessionId: 'test',
    useProjection: (_, select) => select({ next: { provider } }),
    useDocumentPortal: () => React.Fragment,
  })
  assert.equal((await render(composer('anthropic'))).text(), '')
  assert.equal(reads, 0)
  const indicator = await render(composer('openai-codex'))
  assert.equal(indicator.text(), '78%')
  assert.equal(reads, 1)
  const signedIn = makeApi({ codex: status({ signedIn: true }) })
  const settings = await render(await mountSection({ ...signedIn.api, quota: api.quota }))
  assert.match(settings.cardText('codex'), /12%.*78%/)
  assert.doesNotMatch(settings.cardText('claude'), /78%/)
})
