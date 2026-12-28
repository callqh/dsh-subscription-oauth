/**
 * The subscription sign-in page, rendered in its own `settings.section`.
 *
 * One page, one card per provider. The page only waits for the host's Remote
 * namespace; each card owns its status, its running attempt, its timers and
 * its own error boundary, so a login in progress — or a render failure — for
 * one vendor never touches the other.
 *
 * Everything a card shows comes from `status(provider)`, and it renders the
 * states a user can be in: not signed in, signing in (including whatever
 * question the flow is currently asking), signed in, and unable to sign in at
 * all. It never holds a credential and never sees a token.
 *
 * The polling is deliberately bounded: a card polls only while its own attempt
 * is in flight, a little over a second, and stops the moment the flow settles.
 * The alternative — a stream or event channel — needs a hand-written
 * descriptor for a non-unary method, and a wrong descriptor there fails at
 * mount rather than at runtime, which is a worse trade for a flow whose whole
 * interactive window is a couple of minutes.
 *
 * @module dsh-subscription-oauth/client/SubscriptionAuth
 */
import { QuotaWindows } from './CodexQuotaButton.tsx'
import { useQuota, type QuotaStore } from './quotaStore.ts'
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type ReactElement } from 'react'
import {
  Button,
  IconCopyOutlineRegular,
  IconLinkOutlineRegular,
  IconLoadingOutlineRegular,
  Input,
  Tag,
} from '@deepseek-ai/dsh-client-ui-primitives'
import { unwrap, type SubscriptionAuthApi } from './api.ts'
import { CardErrorBoundary } from './ErrorBoundary.tsx'
import { PROVIDER_UI, type ProviderCardCopy } from './providers.ts'
import type { MessageKey } from './locales.ts'
import type { AttemptView, ProviderStatus } from '../wire.ts'
import styles from './SubscriptionAuth.module.css'

/** How often a running attempt is re-read. Short enough to feel live. */
const POLL_MS = 1200

/**
 * How often to look for the namespace, and how many times before giving up.
 *
 * The namespace is created in this same page, moments after `$mount` resolves,
 * so a couple of seconds is already generous. The budget is deliberately short:
 * a page stuck on "connecting" is the same silence the give-up state exists to
 * remove, and two seconds of it is a diagnostic rather than a hang.
 */
const CONNECT_MS = 250
const CONNECT_ATTEMPTS = 8

/** What the page needs to render. */
export interface SubscriptionAuthProps {
  /**
   * The Remote namespace, or undefined while it is not published yet.
   *
   * A getter rather than a value: `$mount` creates the namespace asynchronously,
   * and the section is registered before that finishes. Holding a value would
   * mean either gating the section's existence on the mount — which is how a
   * failure becomes invisible — or freezing `undefined` forever.
   */
  readonly getApi: () => SubscriptionAuthApi | undefined
  readonly store: QuotaStore
  readonly t: (key: MessageKey) => string
}

/** How the page stands with the host interface. */
type RemotePhase = 'connecting' | 'ready' | 'missing'

/** A line a card adds below its controls, in one of three tones. */
type Flash = { readonly tone: 'error' | 'notice' | 'done'; readonly text: string }

/** The phase an attempt is in, defaulted so the first render has one. */
function phaseOf(status: ProviderStatus | null): AttemptView['phase'] {
  return status?.attempt.phase ?? 'idle'
}

/**
 * Render the subscription sign-in page.
 * @param props - the mounted Remote namespace getter and the bound dictionary.
 * @returns the page.
 */
export function SubscriptionAuth({ getApi, t, store }: SubscriptionAuthProps): ReactElement {
  const [remote, setRemote] = useState<RemotePhase>(() => (getApi() === undefined ? 'connecting' : 'ready'))
  const mounted = useRef(true)

  useEffect(() => {
    mounted.current = true
    // The shell renders this section by looking the entry up in the slot
    // ledger, so reaching this line means registration landed AND the settings
    // page selected it. Paired with the entry's own breadcrumb, it separates
    // "never registered" from "registered but never selected".
    console.info('[dsh-subscription-oauth] subscription sign-in page mounted in its settings section')
    return () => {
      mounted.current = false
    }
  }, [])

  // Wait for the namespace, then give up loudly. A page that says "connecting"
  // forever would be the same silence this state exists to remove.
  useEffect(() => {
    if (remote !== 'connecting') return undefined
    let cancelled = false
    let attempts = 0
    let timer: ReturnType<typeof setTimeout> | null = null
    const tick = (): void => {
      if (cancelled) return
      if (getApi() !== undefined) {
        setRemote('ready')
        return
      }
      attempts += 1
      if (attempts >= CONNECT_ATTEMPTS) {
        setRemote('missing')
        console.warn('[dsh-subscription-oauth] the subscriptionAuth Remote namespace never appeared')
        return
      }
      timer = setTimeout(tick, CONNECT_MS)
    }
    tick()
    return () => {
      cancelled = true
      if (timer !== null) clearTimeout(timer)
    }
  }, [remote, getApi])

  return (
    <div className={styles.page}>
      <header className={styles.pageHead}>
        <h2 className={styles.pageTitle}>{t('heading')}</h2>
        <p className={styles.pageIntro}>{t('intro')}</p>
      </header>
      {remote === 'ready'
        ? (
            <div className={styles.cards}>
              {PROVIDER_UI.map((provider) => (
                <CardErrorBoundary key={provider.id} labels={{ title: t('failed'), retry: t('retry') }}>
                  <ProviderCard provider={provider} getApi={getApi} t={t} store={store} />
                </CardErrorBoundary>
              ))}
            </div>
          )
        : remote === 'missing'
          ? <div className={styles.pageError}>{t('namespaceMissing')}</div>
          : <div className={styles.pageHint}>{t('connecting')}</div>}
    </div>
  )
}

/** One provider's card. Its state and timers are entirely its own. */
function ProviderCard({ provider, getApi, t, store }: {
  readonly provider: ProviderCardCopy
  readonly getApi: () => SubscriptionAuthApi | undefined
  readonly store: QuotaStore
  readonly t: (key: MessageKey) => string
}): ReactElement {
  const [status, setStatus] = useState<ProviderStatus | null>(null)
  const [flash, setFlash] = useState<Flash | null>(null)
  const [answer, setAnswer] = useState('')
  const [copied, setCopied] = useState('')
  const [busy, setBusy] = useState(false)
  const mounted = useRef(true)
  const opened = useRef('')

  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
    }
  }, [])

  /**
   * Re-read this provider's status. Never throws at the caller.
   * @returns the status, or null when the host is not reachable.
   */
  const reload = useCallback(async (): Promise<ProviderStatus | null> => {
    const api = getApi()
    if (api === undefined) return null
    try {
      const next = unwrap(await api.status(provider.id))
      if (mounted.current) setStatus(next)
      return next
    } catch (error) {
      if (mounted.current) setFlash({ tone: 'error', text: messageOf(error) })
      return null
    }
  }, [getApi, provider.id])

  // Read once on mount. An attempt left running on the host by a reloaded page
  // is picked up by the polling effect below as soon as this answer lands.
  useEffect(() => {
    void reload()
  }, [reload])

  const phase = phaseOf(status)
  const signedIn = status?.signedIn
  const previous = useRef(signedIn)
  useLayoutEffect(() => {
    if (provider.id === 'codex' && previous.current !== undefined && previous.current !== signedIn) store.authChanged(Boolean(signedIn))
    previous.current = signedIn
  }, [provider.id, signedIn, store])

  // Follow one running attempt. The attempt itself lives on the host, so a
  // re-render, a closed panel or a reloaded page never loses it.
  useEffect(() => {
    if (phase !== 'running') return undefined
    let cancelled = false
    let timer: ReturnType<typeof setTimeout> | null = null
    const tick = async (): Promise<void> => {
      const next = await reload()
      if (cancelled) return
      if (next === null) return
      if (next.attempt.phase === 'running') {
        timer = setTimeout(() => { void tick() }, POLL_MS)
        return
      }
      setBusy(false)
      if (next.attempt.phase === 'authorized') setFlash({ tone: 'done', text: t(provider.done) })
      else if (next.attempt.phase === 'cancelled') setFlash({ tone: 'notice', text: t('cancelled') })
    }
    timer = setTimeout(() => { void tick() }, POLL_MS)
    return () => {
      cancelled = true
      if (timer !== null) clearTimeout(timer)
    }
  }, [phase, reload, t, provider.done])

  /** Run one host action, surfacing whatever it says. */
  const run = useCallback(async (action: (api: SubscriptionAuthApi) => Promise<unknown>): Promise<void> => {
    const api = getApi()
    if (api === undefined) {
      setFlash({ tone: 'error', text: t('namespaceMissing') })
      return
    }
    setBusy(true)
    setFlash(null)
    try {
      await action(api)
    } catch (error) {
      if (mounted.current) setFlash({ tone: 'error', text: messageOf(error) })
    } finally {
      if (mounted.current) setBusy(false)
    }
  }, [getApi, t])

  const start = (): void => {
    // A fresh attempt gets a fresh page: the URL differs per attempt anyway,
    // but clearing this keeps the auto-open honest if a host ever reuses one.
    opened.current = ''
    void run(async (api) => {
      const attempt = unwrap(await api.signIn(provider.id))
      setAnswer('')
      await reload()
      if (attempt.phase === 'failed') setFlash({ tone: 'error', text: attempt.error ?? t('failed') })
    })
  }

  const send = (value: string): void => {
    void run(async (api) => {
      unwrap(await api.answer(provider.id, value))
      setAnswer('')
      await reload()
    })
  }

  const cancel = (): void => {
    void run(async (api) => {
      unwrap(await api.cancel(provider.id))
      setFlash({ tone: 'notice', text: t('cancelled') })
      await reload()
    })
  }

  const signOut = (): void => {
    if (!window.confirm(t(provider.signOutConfirm))) return
    void run(async (api) => {
      setStatus(unwrap(await api.signOut(provider.id)))
      setFlash(null)
    })
  }

  /** Copy one string, marking which control did it for the acknowledgement. */
  const copy = useCallback((what: string, value: string): void => {
    void navigator.clipboard?.writeText(value).then(() => {
      if (!mounted.current) return
      setCopied(what)
      setTimeout(() => {
        if (mounted.current) setCopied('')
      }, 1500)
    }).catch((error: unknown) => {
      if (mounted.current) setFlash({ tone: 'error', text: messageOf(error) })
    })
  }, [])

  const noticeUrl = status?.attempt.notice?.url ?? null
  const noticeCode = status?.attempt.notice?.code ?? null

  // The flow tells the human a browser window should open, because the CLIs it
  // was written for open one. Nothing in the harness does, so the card opens it
  // instead — once per distinct URL, and on a best-effort basis: a popup the
  // browser suppresses leaves the link and the copy button below doing the job.
  useEffect(() => {
    if (noticeUrl === null || noticeCode !== null) return
    if (opened.current === noticeUrl) return
    opened.current = noticeUrl
    try {
      window.open(noticeUrl, '_blank', 'noopener,noreferrer')
    } catch {
      // A blocked or unavailable popup is not a failure worth reporting; the
      // link is on screen either way.
    }
  }, [noticeUrl, noticeCode])

  const running = phase === 'running'
  const ready = status?.ready !== false
  const canSignIn = ready && status?.flowAvailable === true
  const attempt = status?.attempt ?? null
  const tagTone: 'success' | 'info' | 'danger' | 'neutral' = signedIn
    ? 'success'
    : running ? 'info' : phase === 'failed' ? 'danger' : 'neutral'
  const tagLabel = signedIn
    ? t('signedIn')
    : running ? t('statusRunning') : phase === 'failed' ? t('statusFailed') : t('signedOut')

  return (
    <section className={styles.root} data-provider={provider.id} aria-label={t(provider.title)}>
      <div className={styles.head}>
        <div className={styles.titles}>
          <h3 className={styles.title}>{t(provider.title)}</h3>
          <span className={styles.subtitle}>{t(provider.subtitle)}</span>
        </div>
        {status === null ? null : <Tag tone={tagTone}>{tagLabel}</Tag>}
      </div>

      <div className={styles.body}>
        {status === null
          ? <div className={styles.hint}>{t('checking')}</div>
          : !ready
            ? <div className={styles.error}>{t('seamsMissing')}</div>
            : signedIn
              ? (
                  <div className={styles.facts}>
                    {status.accountId === null
                      ? null
                      : (
                          <>
                            <span className={styles.label}>{t('account')}</span>
                            <span className={styles.value}>{status.accountId}</span>
                          </>
                        )}
                    {status.planType === null
                      ? null
                      : (
                          <>
                            <span className={styles.label}>{t('plan')}</span>
                            <span className={styles.value}>{planLabel(status.planType, t)}</span>
                          </>
                        )}
                    <span className={styles.label}>{t('expires')}</span>
                    <span className={styles.value}>{timeLabel(status.expiresAt, t)}</span>
                  </div>
                )
              : running && attempt !== null
                ? <AttemptBody attempt={attempt} t={t} onCopy={copy} copied={copied} answer={answer} onAnswerChange={setAnswer} onSend={send} busy={busy} />
                : <div className={styles.hint}>{status.flowAvailable ? t(provider.signInHint) : t(provider.flowMissing)}</div>}

        {status !== null && status.routeConfigured === false
          ? (
              <div className={styles.warning}>
                <strong>{t(provider.routeMissingTitle)}</strong>
                <span>{t(provider.routeMissing)}</span>
              </div>
            )
          : null}

        {phase === 'failed' && attempt?.error != null
          ? <div className={styles.error}>{`${t('failed')}：${attempt.error}`}</div>
          : null}

        {flash === null
          ? null
          : <div className={flash.tone === 'error'
            ? styles.error
            : flash.tone === 'done' ? styles.done : styles.notice}>{flash.text}</div>}
      </div>

      {status === null || !ready
        ? null
        : (
            <div className={styles.actions}>
              {signedIn
                ? provider.id === 'codex'
                  ? <SignedInActions store={store} t={t} signingOut={busy} signOut={signOut} />
                  : <Button variant="outline" size="sm" disabled={busy} onClick={signOut}>{t('signOut')}</Button>
                : running
                  ? <Button variant="outline" size="sm" disabled={busy} onClick={cancel}>{t('cancel')}</Button>
                  : (
                      <Button
                        variant="primary"
                        size="sm"
                        disabled={busy || !canSignIn}
                        icon={busy ? <IconLoadingOutlineRegular size={16} className={styles.spin} /> : undefined}
                        onClick={start}
                      >
                        {busy ? t('working') : t(provider.signIn)}
                      </Button>
                    )}
              {!running && !signedIn
                ? <Button variant="ghost" size="sm" disabled={busy} onClick={() => { void reload() }}>{t('retry')}</Button>
                : null}
            </div>
          )}
    </section>
  )
}

function SignedInActions({ store, t, signingOut, signOut }: Pick<SubscriptionAuthProps, 'store' | 't'> & {
  signingOut: boolean
  signOut: () => void
}) {
  const { ready, error, busy, refresh, colors, unsaved, setColors } = useQuota(store)
  const colorHint = useId()
  return <div className={styles.signedIn}>
    <div className={styles.actions}>
      <Button variant="outline" size="sm" disabled={busy || signingOut} onClick={refresh}>{t('testConnection')}</Button>
      <Button variant="outline" size="sm" disabled={signingOut} onClick={signOut}>{t('signOut')}</Button>
      <span className={styles.notice}>{t('testHint')}</span>
    </div>
    <section className={styles.quota} aria-label={t('quota')}>
      <div className={styles.quotaHead}>
        <strong>{t('quota')}</strong>
        <span role="status" className={busy ? styles.notice : error ? styles.error : styles.done}>
          {busy ? t('testing') : error ? t(error) : ready && <>
            {t('quotaConnected')}<span className={styles.notice}> · {t('refreshed')} {new Date(ready.checkedAt).toLocaleTimeString()}</span>
          </>}
        </span>
      </div>
      {busy && <progress aria-label={t('testing')} />}
      {ready && <div className={styles.windows}>
        <QuotaWindows windows={ready.windows} t={t} colors={colors} />
      </div>}
      <label className={styles.colorSetting}>
        <span>{t('quotaColors')}<span id={colorHint} className={styles.notice}>{t('quotaColorsHint')}</span></span>
        <input type="checkbox" role="switch" aria-label={t('quotaColors')} aria-describedby={colorHint} checked={colors}
          onChange={(event) => setColors(event.currentTarget.checked)} />
      </label>
      {unsaved && <span role="status" className={styles.notice}>{t('colorUnsaved')}</span>}
    </section>
  </div>
}

/** The body of a running attempt: what the flow last said, and what it asks. */
function AttemptBody(props: {
  attempt: AttemptView
  t: (key: MessageKey) => string
  answer: string
  busy: boolean
  copied: string
  onCopy: (what: string, value: string) => void
  onAnswerChange: (value: string) => void
  onSend: (value: string) => void
}): ReactElement {
  const { attempt, t, answer, busy, copied, onCopy, onAnswerChange, onSend } = props
  const notice = attempt.notice
  const prompt = attempt.prompt
  return (
    <>
      {notice?.code != null
        ? (
            <div className={styles.device}>
              <div className={styles.hint}>{notice.message.length > 0 ? notice.message : t('stepInBrowser')}</div>
              <code className={styles.code}>{notice.code}</code>
              {/* The address is shown as text, not as a label over a link. A
                  device code is what the flow offers when the browser is
                  somewhere else, so the one person reading this may not be able
                  to click anything here and has to type the address instead. */}
              {notice.url === null
                ? null
                : <a className={styles.link} href={notice.url} target="_blank" rel="noreferrer">{notice.url}</a>}
              <div className={styles.actions}>
                <Button variant="outline" size="sm" icon={<IconCopyOutlineRegular size={16} />} onClick={() => onCopy('code', notice.code ?? '')}>
                  {copied === 'code' ? t('copied') : t('copyCode')}
                </Button>
              </div>
            </div>
          )
        : notice?.url != null
          ? (
              <div className={styles.device}>
                {/* The flow's own message here is written for the CLI it was
                    written for, which opens the browser itself. The harness
                    does not, so repeating that line at a user who is waiting
                    for a window would be a lie — the card opens the tab and
                    says what to do if it did not. */}
                <div className={styles.hint}>{t('browserOpening')}</div>
                <div className={styles.actions}>
                  <a className={styles.link} href={notice.url} target="_blank" rel="noreferrer">{t('openPage')}</a>
                  <Button
                    variant="outline"
                    size="sm"
                    icon={<IconLinkOutlineRegular size={16} />}
                    onClick={() => onCopy('link', notice.url ?? '')}
                  >
                    {copied === 'link' ? t('copied') : t('copyLink')}
                  </Button>
                </div>
              </div>
            )
          : <div className={styles.hint}>{notice?.message != null && notice.message.length > 0 ? notice.message : t('signingIn')}</div>}

      {prompt === null
        ? null
        : prompt.kind === 'select' && prompt.options !== null
          ? (
              <div className={styles.choices}>
                <div className={styles.hint}>{prompt.message}</div>
                {prompt.options.map((option) => (
                  <Button
                    key={option.id}
                    variant="outline"
                    size="sm"
                    disabled={busy}
                    className={styles.choice}
                    onClick={() => onSend(option.id)}
                  >
                    <span>{option.label}</span>
                    {option.description === null ? null : <span className={styles.choiceHint}>{option.description}</span>}
                  </Button>
                ))}
              </div>
            )
          : (
              <div className={styles.choices}>
                {/* The question is rendered, not only carried on the input's
                    accessible name: a bare field with no visible prompt leaves
                    the reader guessing what to paste. */}
                <div className={styles.hint}>{prompt.message}</div>
                <form
                  className={styles.answerRow}
                  onSubmit={(event) => {
                    event.preventDefault()
                    onSend(answer)
                  }}
                >
                  <Input
                    type={prompt.kind === 'secret' ? 'password' : 'text'}
                    value={answer}
                    placeholder={prompt.placeholder ?? ''}
                    aria-label={prompt.message}
                    onChange={(event) => onAnswerChange(event.target.value)}
                  />
                  <Button type="submit" variant="outline" size="sm" disabled={busy}>{t('submit')}</Button>
                </form>
              </div>
            )}
    </>
  )
}

/**
 * The two tiers the subscription copy names, so they read as products.
 *
 * Everything else is deliberately not translated: those values are the
 * vendor's own tier identifiers, and putting a localised product name on one
 * would be inventing a plan that may not exist.
 */
const PLAN_MESSAGE: Partial<Record<string, MessageKey>> = {
  plus: 'planPlus',
  pro: 'planPro',
}

/**
 * The plan tier, as something a person can read.
 *
 * The claim is an internal identifier — `self_serve_business_prolite` is a real
 * one — and printing it verbatim makes a working card look broken. Known tiers
 * get their product name; the rest are formatted from the identifier itself
 * (separators to spaces, words capitalised), which is presentation, not a claim
 * about what the plan is called.
 */
function planLabel(planType: string | null, t: (key: MessageKey) => string): string {
  if (planType === null) return t('unknown')
  const message = PLAN_MESSAGE[planType]
  if (message !== undefined) return t(message)
  return planType
    .split(/[_-]+/)
    .filter((word) => word.length > 0)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}

/** An absolute expiry, or "unknown" when the grant carried none. */
function timeLabel(expiresAt: number | null, t: (key: MessageKey) => string): string {
  if (expiresAt === null || expiresAt <= 0) return t('unknown')
  return new Date(expiresAt).toLocaleString()
}

/** The message of a caught value, whatever it turned out to be. */
function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : String(error)
}

/**
 * The host module's members this page renders.
 *
 * They arrive through the page's platform seed table rather than through a
 * package this bundle can check at build time, so a host that renamed or
 * dropped one would hand the card an `undefined` component and the throw would
 * blank the whole settings dialog. The entry checks this list first and skips
 * registration instead — the card going missing is a smaller failure than the
 * page going missing.
 */
export const REQUIRED_PRIMITIVES = [
  'Button',
  'Input',
  'Tag',
  'IconCopyOutlineRegular',
  'IconLinkOutlineRegular',
  'IconLoadingOutlineRegular',
] as const
