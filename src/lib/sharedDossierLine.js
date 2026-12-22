/**
 * sharedDossierLine.js: THE ONE LINE UNDER A SHARED SETTLEMENT'S TITLE where its link is pasted in a chat or found by a search
 * (NEW WORDS 3, the second pass's row 132). One maker for the two heads that print it: the page's own (lib/seoDossier.js) and the
 * one a crawler is served (api/_galleryMeta.js), so the two never part. A leaf: it imports nothing, so the server's head may ask it.
 */

/** The size as the settlement's own page writes it, in small letters: "thorpe" for the stored "thorp". */
const sizeWord = (tier) => (typeof tier === 'string' ? tier.replace(/[_-]+/g, ' ').trim().toLowerCase().replace(/^thorp$/, 'thorpe') : '');

/**
 * "Ashford, a village of 141 people. Forged and shared on SettlementForge."; a fact that is not known is left out,
 * and with neither known: "Ashford, a settlement forged and shared on SettlementForge."
 * @param {{ name?: string | null, tier?: string | null, population?: number | null }} [facts]
 * @returns {string}
 */
export function sharedDossierLine({ name, tier, population } = {}) {
  if (!name) return 'A settlement forged and shared on SettlementForge.';
  const size = sizeWord(tier);
  const people = Number(population) > 0 ? ` of ${Number(population).toLocaleString('en-US')} people` : '';
  if (!size && !people) return `${name}, a settlement forged and shared on SettlementForge.`;
  return `${name}, a ${size || 'settlement'}${people}. Forged and shared on SettlementForge.`;
}
