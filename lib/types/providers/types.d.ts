/**
 * The contract every subscription provider adapter satisfies.
 *
 * The shared service knows about authorization flows, credential records and
 * route probes; a provider definition is the small set of facts that differs
 * between vendors: which pi-ai provider id it signs into, which login method
 * its flow offers, and how to read its grant for display.
 *
 * @module dsh-subscription-oauth/providers/types
 */
import type { CredentialKey, CredentialRecord } from '@deepseek-ai/dsh-credentials';
import type { GrantFacts } from '../grant.ts';
import type { ProviderId } from '../wire.ts';
/** One subscription sign-in, as the shared service needs to know it. */
export interface SubscriptionProviderDefinition {
    /** Stable, wire-facing name of this sign-in card. */
    readonly id: ProviderId;
    /** pi-ai's provider id, which is also the harness route key. */
    readonly providerId: string;
    /** The login method this plugin starts on the provider's flow. */
    readonly loginMethod: string;
    /** The credential record this provider's OAuth grant is stored in. */
    readonly credentialKey: CredentialKey;
    /**
     * Project a stored record into displayable facts.
     *
     * Must be total: an absent or unrecognised record reads as signed out rather
     * than throwing, because the alternative is a settings page that dies on a
     * payload format it was never promised.
     */
    readonly grantFacts: (record: CredentialRecord | undefined) => GrantFacts;
}
