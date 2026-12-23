/**
 * sharedDossierLine.js: THE ONE LINE UNDER A SHARED SETTLEMENT'S TITLE where its link is pasted in a chat or found by a search
 * (NEW WORDS 3, the second pass's row 132). One maker for the two heads that print it: the page's own (lib/seoDossier.js) and the
 * one a crawler is served (api/_galleryMeta.js), so the two never part. A leaf: it imports nothing, so the server's head may ask it.
 * The maker's own words stand before it where they wrote any (`makersWords`).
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

/**
 * THE TITLE OF A SHARED SETTLEMENT (the owner, 2026-12-23: "the card should say by who as well in the title"): its name and its maker's
 * public name, the one its page shows. A page that shows no maker gives none, and the title is the settlement's name alone.
 * @param {string} name
 * @param {unknown} [maker]
 * @returns {string}
 */
export function sharedDossierTitle(name, maker) {
  const by = typeof maker === 'string' ? maker.trim() : '';
  return by ? `${name} by ${by}` : name;
}

/** The most letters a card's words run to: a chat cuts a longer text off by itself, in the middle of a word. */
const CARD_WORDS = 200;

const ENTITIES = Object.freeze({ amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'", apos: "'", nbsp: ' ' });

/** A description's formatting put away: a mark inside a line leaves nothing, a block a space, and the few signs an editor writes as
 * entities are read back. */
const plainWords = (/** @type {unknown} */ text) => (typeof text === 'string' ? text : '')
  .replace(/<\/?(?:b|strong|i|em|u|a|span)\b[^>]*>/gi, '')
  .replace(/<[^>]*>/g, ' ')
  .replace(/&(amp|lt|gt|quot|#39|apos|nbsp);/g, (_, sign) => ENTITIES[/** @type {keyof typeof ENTITIES} */ (sign)])
  .replace(/\s+/g, ' ').trim();

/**
 * THE SHORT DESCRIPTION ON THE CARD OF A SHARED LINK (the owner, 2026-12-23: "it should show a card with a short description"), in the
 * maker's own words: their Summary whole, else the first words of their Description, cut after a whole word. '' where they wrote
 * neither: the card then says the line above.
 * @param {{ summary?: string | null, description?: string | null }} [said]
 * @returns {string}
 */
export function makersWords({ summary, description } = {}) {
  const words = plainWords(summary) || plainWords(description);
  if (words.length <= CARD_WORDS) return words;
  const cut = words.slice(0, CARD_WORDS);
  const whole = cut.slice(0, Math.max(cut.lastIndexOf(' '), 1)).replace(/[\s,;:.\u2026-]+$/, '');
  return `${whole}\u2026`;
}
