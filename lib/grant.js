/** The signed-out answer, and the one every unreadable record collapses to. */
export const SIGNED_OUT = Object.freeze({
    signedIn: false,
    accountId: null,
    planType: null,
    expiresAt: null,
});
/** Read one string member, treating the empty string as absent. */
export function textOf(value) {
    return typeof value === 'string' && value.length > 0 ? value : null;
}
/** Whether a value is a plain, non-array object — the only thing worth indexing. */
export function isRecord(value) {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}
/**
 * Return the payload of a readable OAuth grant, or null for anything else.
 *
 * A record is readable when it is a `grant` whose payload is an object carrying
 * a non-empty access token. Every provider shares that much of pi-ai's format.
 * @param record - the record stored for the provider, or undefined.
 * @returns the payload object, or null when the record is not a readable grant.
 */
export function grantPayload(record) {
    if (record === undefined || record.kind !== 'grant')
        return null;
    const payload = record.payload;
    if (!isRecord(payload))
        return null;
    return textOf(payload['access']) === null ? null : payload;
}
/** Read a numeric expiry in epoch milliseconds, or null when it is not a finite number. */
export function expiryOf(payload) {
    const expires = payload['expires'];
    return typeof expires === 'number' && Number.isFinite(expires) ? expires : null;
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
export function jwtClaims(token) {
    const parts = token.split('.');
    if (parts.length !== 3)
        return null;
    const encoded = parts[1];
    if (encoded === undefined)
        return null;
    try {
        const base64 = encoded.replace(/-/g, '+').replace(/_/g, '/');
        const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
        const decoded = JSON.parse(Buffer.from(padded, 'base64').toString('utf8'));
        return isRecord(decoded) ? decoded : null;
    }
    catch {
        return null;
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
export function maskAccountId(accountId) {
    if (accountId === null || accountId.length === 0)
        return null;
    return accountId.length > 16 ? `${accountId.slice(0, 8)}…${accountId.slice(-4)}` : accountId;
}
/** Read one claim out of a namespaced JWT claim body, if the token carries one. */
export function claimText(claims, namespace, name) {
    const body = claims?.[namespace];
    return isRecord(body) ? textOf(body[name]) : null;
}
