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
import { type CredentialRecord } from '@deepseek-ai/dsh-credentials';
import { type GrantFacts } from '../grant.ts';
import type { SubscriptionProviderDefinition } from './types.ts';
/** The pi-ai provider id, which is also the harness route key. */
export declare const CODEX_PROVIDER_ID = "openai-codex";
/**
 * Project a stored Codex grant into displayable facts.
 * @param record - the record stored for {@link CODEX_PROVIDER_ID}, or undefined.
 * @returns the facts; `signedIn: false` for anything this build cannot read.
 */
export declare function codexGrantFacts(record: CredentialRecord | undefined): GrantFacts;
/** The Codex sign-in adapter. */
export declare const CODEX_PROVIDER: SubscriptionProviderDefinition;
