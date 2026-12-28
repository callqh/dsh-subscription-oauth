/**
 * Shared reading of an OAuth grant written by pi-ai.
 *
 * The payload belongs to pi-ai and is kept verbatim in the credential record.
 * This module only turns that payload into the few display facts a settings
 * card may show; it never writes, refreshes, or decides anything about a token.
 *
 * Provider-specific facts (Codex's JWT claims, Claude's opaque token) live in
 * `src/providers/` and are built from the helpers here.
 *
 * @module dsh-subscription-oauth/grant
 */
import type { CredentialRecord } from '@deepseek-ai/dsh-credentials'

/** What a stored grant says, projected down to what a settings panel may show. */
export interface GrantFacts {
  /** Whether an access token is present at all — the whole of "signed in". */
  readonly signedIn: boolean
  /** pi-ai's own account id, verbatim. Masked before it crosses the wire. */
  readonly accountId: string | null
  /** Plan tier, read from the token for display. Never used to make a decision. */
  readonly planType: string | null
  /** Access-token expiry, epoch milliseconds. Display only — pi-ai owns refresh. */
  readonly expiresAt: number | null
}

/** The signed-out answer, and the one every unreadable record collapses to. */
export const SIGNED_OUT: GrantFacts = Object.freeze({
  signedIn: false,
  accountId: null,
  planType: null,
  expiresAt: null,
})

/** Read one string member, treating the empty string as absent. */
export function textOf(value: unknown): string | null {
  return typeof value === 'string' && value.length > 0 ? value : null
}

/** Whether a value is a plain, non-array object — the only thing worth indexing. */
export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/**
 * Return the payload of a readable OAuth grant, or null for anything else.
 *
 * A record is readable when it is a `grant` whose payload is an object carrying
 * a non-empty access token. Every provider shares that much of pi-ai's format.
 * @param record - the record stored for the provider, or undefined.
 * @returns the payload object, or null when the record is not a readable grant.
 */
export function grantPayload(record: CredentialRecord | undefined): Record<string, unknown> | null {
  if (record === undefined || record.kind !== 'grant') return null
  const payload = record.payload
  if (!isRecord(payload)) return null
  return textOf(payload['access']) === null ? null : payload
}

/** Read a numeric expiry in epoch milliseconds, or null when it is not a finite number. */
export function expiryOf(payload: Record<string, unknown>): number | null {
  const expires = payload['expires']
  return typeof expires === 'number' && Number.isFinite(expires) ? expires : null
}

/**
 * Decode a JWT payload without verifying it.
 *
 * Nothing here is trusted: the token came from the credential store, and its
 * signature was checked by whoever accepted it. This is a display read, used
 * for a plan label and never for a decision — which is the whole reason it is
 * allowed to be this cheap.
 * @param token - the compact JWS.
 * @returns the claims object, or null when the token is not a JWT at all.
 */
export function jwtClaims(token: string): Record<string, unknown> | null {
  const parts = token.split('.')
  if (parts.length !== 3) return null
  const encoded = parts[1]
  if (encoded === undefined) return null
  try {
    const base64 = encoded.replace(/-/g, '+').replace(/_/g, '/')
    const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4)
    const decoded: unknown = JSON.parse(Buffer.from(padded, 'base64').toString('utf8'))
    return isRecord(decoded) ? decoded : null
  } catch {
    return null
  }
}

/**
 * Keep the ends of an account id and drop the middle.
 *
 * The panel has to name the account so a user can tell two apart; it does not
 * have to be a stable identifier anywhere, and a truncated one is not.
 * @param accountId - the account id, or null.
 * @returns the masked id, or null when there is nothing to name.
 */
export function maskAccountId(accountId: string | null): string | null {
  if (accountId === null || accountId.length === 0) return null
  return accountId.length > 16 ? `${accountId.slice(0, 8)}…${accountId.slice(-4)}` : accountId
}

/** Read one claim out of a namespaced JWT claim body, if the token carries one. */
export function claimText(claims: Record<string, unknown> | null, namespace: string, name: string): string | null {
  const body = claims?.[namespace]
  return isRecord(body) ? textOf(body[name]) : null
}
