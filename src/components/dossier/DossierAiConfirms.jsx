/**
 * dossier/DossierAiConfirms.jsx: the dossier's friendly-error mapper for the local template text. The two questions that stood here before an
 * enhancement (the campaign's notes sent, the earlier text replaced) are the order's own rows since 2026-12-26 (enhance/OrderSheet.jsx).
 */

// Map a caught local-AI error to GM-facing domain language so transport/engine internals
// (fetch/RPC/parse messages) never leak to the trust surface; the raw message belongs in
// logs, not in front of the user.
export function toFriendlyAiError(e) {
  const raw = (e && typeof e.message === 'string' ? e.message : String(e || '')).toLowerCase();
  if (/network|fetch|timeout|connection|offline|failed to fetch/.test(raw)) {
    return 'Not connected. Check your connection, then try again.';
  }
  return 'The settlement was not enhanced. Try again.';
}
