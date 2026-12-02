/**
 * requestFingerprint.ts — the fingerprint generate-narrative stores with a request claim (migration 213).
 *
 * A claim (claim_ai_request, migration 119) is keyed by the caller's request key. 213 stores this
 * fingerprint with the first claim, and a repeat of the key reports whether its own fingerprint matches
 * (same_request). The handler refuses every repeat: a different request under a used key, and the same
 * request again (it is already generating, or has finished). Nothing is charged and nothing is generated
 * for a refused repeat.
 *
 * The fingerprint is the SHA-256 (hex) of the JSON of [type, settlement, guidance]: the three inputs that
 * decide what is generated. The same request body gives the same fingerprint; any change to one of the
 * three gives another.
 */

/** SHA-256 hex of the JSON of [type, settlement, guidance] (each absent value as null). */
export async function requestFingerprint(type: unknown, settlement: unknown, guidance: unknown): Promise<string> {
  const text = JSON.stringify([type ?? null, settlement ?? null, guidance ?? null]);
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
}

/** What the handler says to a repeat of a claimed key; nothing is charged for it. */
export function repeatRefusal(sameRequest: boolean): string {
  return sameRequest
    ? 'This request is already being generated or has finished. No credits were charged for this attempt.'
    : 'This request key was already used for a different request. No credits were charged.';
}
