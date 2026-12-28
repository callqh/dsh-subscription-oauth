/**
 * The subscription providers this plugin offers, in display order.
 *
 * Adding a provider is meant to be one adapter file plus one entry here: the
 * service, route probe and settings card are provider-agnostic.
 *
 * @module dsh-subscription-oauth/providers
 */
import { CLAUDE_PROVIDER } from "./claude.js";
import { CODEX_PROVIDER } from "./codex.js";
/** Every supported subscription sign-in. */
export const PROVIDERS = Object.freeze([
    CODEX_PROVIDER,
    CLAUDE_PROVIDER,
]);
/** The adapter behind one presentation id, or undefined for an unknown id. */
export function providerById(id) {
    return PROVIDERS.find((provider) => provider.id === id);
}
