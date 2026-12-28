/**
 * The subscription providers this plugin offers, in display order.
 *
 * Adding a provider is meant to be one adapter file plus one entry here: the
 * service, route probe and settings card are provider-agnostic.
 *
 * @module dsh-subscription-oauth/providers
 */
import { CLAUDE_PROVIDER } from './claude.ts'
import { CODEX_PROVIDER } from './codex.ts'
import type { SubscriptionProviderDefinition } from './types.ts'

/** Every supported subscription sign-in. */
export const PROVIDERS: readonly SubscriptionProviderDefinition[] = Object.freeze([
  CODEX_PROVIDER,
  CLAUDE_PROVIDER,
])

/** The adapter behind one presentation id, or undefined for an unknown id. */
export function providerById(id: string): SubscriptionProviderDefinition | undefined {
  return PROVIDERS.find((provider) => provider.id === id)
}

export type { SubscriptionProviderDefinition } from './types.ts'
