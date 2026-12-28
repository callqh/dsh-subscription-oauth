/**
 * The OpenAI Codex subscription sign-in.
 *
 * Facts about the upstream, read from the installed pi-ai runtime rather than
 * assumed:
 *
 * - `llm-pi-ai` registers one authorization flow per installed catalog provider
 *   the moment it mounts, under `credentialKey('llm-pi-ai', 'openai-codex')`.
 *   `openai-codex` is OAuth-only, so `oauth` is the only method its flow offers.
 * - pi-ai's `openaiCodexOAuth` writes `{ type: 'oauth', access, refresh,
 *   expires, accountId }` through `llm-pi-ai`'s credential store. `expires` is
 *   epoch milliseconds, and `accountId` is pi-ai's read of the
 *   `chatgpt_account_id` claim; the plan tier is only in the token itself.
 *
 * None of this is a public contract, and all of it is versioned with the
 * runtime. When an upgrade reshapes the grant, the blast radius is sign-in: an
 * already signed-in record keeps working, because the request path reads the
 * payload through pi-ai and never through here.
 *
 * @module dsh-subscription-oauth/providers/codex
 */
import { credentialKey, type CredentialRecord } from '@deepseek-ai/dsh-credentials'
import {
  SIGNED_OUT,
  claimText,
  expiryOf,
  grantPayload,
  jwtClaims,
  textOf,
  type GrantFacts,
} from '../grant.ts'
import type { SubscriptionProviderDefinition } from './types.ts'

/** The plugin that owns the record: `llm-pi-ai` writes it in pi-ai's format. */
const RECORD_SCOPE = 'llm-pi-ai'

/** The pi-ai provider id, which is also the harness route key. */
export const CODEX_PROVIDER_ID = 'openai-codex'

/** The JWT claim namespace Codex puts its ChatGPT account facts in. */
const AUTH_CLAIM = 'https://api.openai.com/auth'

/**
 * Project a stored Codex grant into displayable facts.
 * @param record - the record stored for {@link CODEX_PROVIDER_ID}, or undefined.
 * @returns the facts; `signedIn: false` for anything this build cannot read.
 */
export function codexGrantFacts(record: CredentialRecord | undefined): GrantFacts {
  const payload = grantPayload(record)
  if (payload === null) return SIGNED_OUT
  const access = textOf(payload['access'])
  const claims = access === null ? null : jwtClaims(access)
  return {
    signedIn: true,
    accountId: textOf(payload['accountId']),
    planType: claimText(claims, AUTH_CLAIM, 'chatgpt_plan_type'),
    expiresAt: expiryOf(payload),
  }
}

/** The Codex sign-in adapter. */
export const CODEX_PROVIDER: SubscriptionProviderDefinition = Object.freeze({
  id: 'codex',
  providerId: CODEX_PROVIDER_ID,
  loginMethod: 'oauth',
  credentialKey: credentialKey(RECORD_SCOPE, CODEX_PROVIDER_ID),
  grantFacts: codexGrantFacts,
})
