/**
 * power/provisionalDefense.js: the readiness word the power step reads legitimacy with before the defence profile exists, from the
 * houses that stand (lifted out of rulingStructure.js, whose module ceiling is met by a split, never a raise). Pure.
 */
import { nativeSemanticName } from '../../domain/content/customContentSemanticAuthority.js';

/** @param {ReadonlyArray<any>} nativeInstitutions @param {string} tier @returns {string} */
export function provisionalDefenseLabelOf(nativeInstitutions, tier) {
  const names = nativeInstitutions.map((i) => nativeSemanticName(i).toLowerCase());
  const walls = names.some((n) => n.includes('wall') || n.includes('palisade') || n.includes('citadel'));
  const garrison = names.some((n) => n.includes('garrison'));
  if (walls && garrison) return 'Well-Defended';
  if (walls || garrison) return 'Defensible';
  if (names.some((n) => n.includes('militia') || n.includes('watch'))) return 'Lightly Defended';
  return ['thorp', 'hamlet'].includes(tier) ? 'Vulnerable' : 'Undefended';
}
