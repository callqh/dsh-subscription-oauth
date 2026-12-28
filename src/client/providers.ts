/**
 * Per-card copy for the subscription sign-in page.
 *
 * The wire identifies a sign-in by its {@link ProviderId}; everything a card
 * says in the user's language is named here, so adding a provider adapter on
 * the host is paired with one entry of copy on the client.
 *
 * @module dsh-subscription-oauth/client/providers
 */
import type { ProviderId } from '../wire.ts'
import type { MessageKey } from './locales.ts'

/** One provider's card in display order. Every field is a message key. */
export interface ProviderCardCopy {
  readonly id: ProviderId
  readonly title: MessageKey
  readonly subtitle: MessageKey
  readonly signIn: MessageKey
  readonly signInHint: MessageKey
  readonly signOutConfirm: MessageKey
  readonly done: MessageKey
  readonly flowMissing: MessageKey
  readonly routeMissingTitle: MessageKey
  readonly routeMissing: MessageKey
}

/** The cards this page renders, Codex first. */
export const PROVIDER_UI: readonly ProviderCardCopy[] = Object.freeze([
  {
    id: 'codex',
    title: 'codexTitle',
    subtitle: 'codexSubtitle',
    signIn: 'codexSignIn',
    signInHint: 'codexSignInHint',
    signOutConfirm: 'codexSignOutConfirm',
    done: 'codexDone',
    flowMissing: 'codexFlowMissing',
    routeMissingTitle: 'codexRouteMissingTitle',
    routeMissing: 'codexRouteMissing',
  },
  {
    id: 'claude',
    title: 'claudeTitle',
    subtitle: 'claudeSubtitle',
    signIn: 'claudeSignIn',
    signInHint: 'claudeSignInHint',
    signOutConfirm: 'claudeSignOutConfirm',
    done: 'claudeDone',
    flowMissing: 'claudeFlowMissing',
    routeMissingTitle: 'claudeRouteMissingTitle',
    routeMissing: 'claudeRouteMissing',
  },
])
