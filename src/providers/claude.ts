/**
 * The Anthropic Claude Pro/Max subscription sign-in.
 *
 * Facts about the upstream, read from the installed pi-ai runtime:
 *
 * - `llm-pi-ai` registers an authorization flow for the installed `anthropic`
 *   catalog provider under `credentialKey('llm-pi-ai', 'anthropic')`. Its
 *   flow offers two methods — `oauth` ("Anthropic (Claude Pro/Max)") and
 *   `api-key` — and this plugin deliberately starts only `oauth`.
 * - pi-ai's `anthropicOAuth` writes `{ type: 'oauth', access, refresh, expires }`
 *   through `llm-pi-ai`'s credential store. The access token is opaque, so
 *   unlike Codex's token it carries no account or plan claims the card can
 *   show; the expiry is epoch milliseconds.
 *
 * @module dsh-subscription-oauth/providers/claude
 */
import { credentialKey, type CredentialRecord } from '@deepseek-ai/dsh-credentials'
import { SIGNED_OUT, expiryOf, grantPayload, type GrantFacts } from '../grant.ts'
import type { SubscriptionProviderDefinition } from './types.ts'

/** The plugin that owns the record: `llm-pi-ai` writes it in pi-ai's format. */
const RECORD_SCOPE = 'llm-pi-ai'

/** The pi-ai provider id, which is also the harness route key. */
export const CLAUDE_PROVIDER_ID = 'anthropic'

/**
 * Project a stored Claude grant into displayable facts.
 *
 * Anthropic's OAuth access token is opaque, so only "signed in" and the expiry
 * are known. Account and plan stay null rather than pretending; the card
 * renders only the facts it actually has.
 * @param record - the record stored for {@link CLAUDE_PROVIDER_ID}, or undefined.
 * @returns the facts; `signedIn: false` for anything this build cannot read.
 */
export function claudeGrantFacts(record: CredentialRecord | undefined): GrantFacts {
  const payload = grantPayload(record)
  if (payload === null) return SIGNED_OUT
  return {
    signedIn: true,
    accountId: null,
    planType: null,
    expiresAt: expiryOf(payload),
  }
}

/** The Claude sign-in adapter. */
export const CLAUDE_PROVIDER: SubscriptionProviderDefinition = Object.freeze({
  id: 'claude',
  providerId: CLAUDE_PROVIDER_ID,
  loginMethod: 'oauth',
  credentialKey: credentialKey(RECORD_SCOPE, CLAUDE_PROVIDER_ID),
  grantFacts: claudeGrantFacts,
})
