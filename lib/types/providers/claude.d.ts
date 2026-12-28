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
import { type CredentialRecord } from '@deepseek-ai/dsh-credentials';
import { type GrantFacts } from '../grant.ts';
import type { SubscriptionProviderDefinition } from './types.ts';
/** The pi-ai provider id, which is also the harness route key. */
export declare const CLAUDE_PROVIDER_ID = "anthropic";
/**
 * Project a stored Claude grant into displayable facts.
 *
 * Anthropic's OAuth access token is opaque, so only "signed in" and the expiry
 * are known. Account and plan stay null rather than pretending; the card
 * renders only the facts it actually has.
 * @param record - the record stored for {@link CLAUDE_PROVIDER_ID}, or undefined.
 * @returns the facts; `signedIn: false` for anything this build cannot read.
 */
export declare function claudeGrantFacts(record: CredentialRecord | undefined): GrantFacts;
/** The Claude sign-in adapter. */
export declare const CLAUDE_PROVIDER: SubscriptionProviderDefinition;
