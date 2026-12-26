/**
 * data/people/debtorOf.js: WHICH END OF A TIE OF DEBT OWES (R1 TIES). A tie is stored as it was drawn, from one card to another, and its
 * sentence names the one who owes first. The two are not always the same: a kind whose two parts go by post (the ruler's borrowed money)
 * names the one of the government first whichever end drew it, a second tie of a pair is written the other way round, and where a card's
 * own secret says who owes, the sentence follows it. Everybody who asks a stored tie "who owes?" asks here, so that a rumour, a voice and
 * a want agree with the sentence on the page. The stored tie is never rewritten.
 *
 * A leaf without imports: the lines themselves (`npcData.js`) ride another chunk. That both read a tie alike is held by the test.
 * @enforced-by tests/domain/people/debtorOf.test.js
 */

/** @typedef {{ id?: unknown, name?: unknown, category?: unknown, secret?: { what?: unknown } | null }} Card */
/** @typedef {{ from?: unknown, to?: unknown, archetypeKey?: unknown, proseVariant?: unknown }} Tie */

/** The kinds that name their two by post: the one who owes, then the one who lent (`npcData.js`, the third argument of the kind's lines). @type {Readonly<Record<string, readonly [string, string]>>} */
export const OWES_BY_POST = Object.freeze({ gov_econ_dependence: Object.freeze(/** @type {[string, string]} */ (['government', 'economy'])) });
/** The kind whose sentence follows a card's own secret. */
const OWES_BY_SECRET = 'old_debt';
/** A variant of this or more is written with its two exchanged (`npcData.js :: REVERSED_TIE`). */
const EXCHANGED = 65536;

/** @param {any} x @param {any} y @returns {boolean} x's own secret says x owes y */
export function secretOwes(x, y) {
  const what = typeof x?.secret?.what === 'string' ? x.secret.what : '';
  return typeof y?.name === 'string' && y.name !== '' && what.startsWith(`Owes ${y.name} a debt`);
}

/**
 * The id of the one who owes, as the tie's sentence says it; the end it is stored from where nothing says otherwise.
 * @param {Tie} tie @param {(id: string) => Card | null | undefined} cardOf the card of an id @returns {string}
 */
export function debtorOf(tie, cardOf) {
  const [from, to] = [String(tie.from ?? ''), String(tie.to ?? '')];
  const [a, b] = Number(tie.proseVariant) >= EXCHANGED ? [to, from] : [from, to];
  const key = String(tie.archetypeKey ?? '');
  const byPost = Object.hasOwn(OWES_BY_POST, key) ? OWES_BY_POST[key] : null;
  if (byPost) return cardOf(a)?.category === byPost[1] && cardOf(b)?.category === byPost[0] ? b : a;
  return key === OWES_BY_SECRET && secretOwes(cardOf(b), cardOf(a)) && !secretOwes(cardOf(a), cardOf(b)) ? b : a;
}

/**
 * The ties with every debt read from the one who owes to the one who is owed, for a reader that looks at the two ends. Copies: the ties
 * themselves stand as stored. @param {unknown} ties @param {unknown} npcs @returns {any[]}
 */
export function debtorFirst(ties, npcs) {
  const cards = new Map((Array.isArray(npcs) ? npcs : []).filter(Boolean).map((c) => [String(c.id), c]));
  return (Array.isArray(ties) ? ties : []).map((t) => (t?.type === 'debtor_creditor' && debtorOf(t, (id) => cards.get(id)) !== String(t.from ?? '') ? { ...t, from: t.to, to: t.from } : t));
}
