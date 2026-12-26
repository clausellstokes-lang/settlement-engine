/**
 * domain/rumors/whisper.js: THE WHISPER ON A CARD (RUMORS 1, unit 4; N-107 point 2 (e) and (f), N-108 point 1 (a) and
 * point 2 (f)): ONE OF THE TOWN'S RUMORS IN ONE PERSON'S MOUTH, so the cards and the tab agree.
 *
 *   whisperGroundOf(settlement, npc)   the person's ground `whisper`, or null
 *
 * WHAT IS WHISPERED: a dead wrong rumor of the town's set (`townRumors.js`), worded as a suspicion, or true talk of an
 * open bond between two others; never a rumor of the speaker. ITS SPEAKER HAS A REASON THE RECORD GIVES: a cold tie to
 * one named, a power of theirs cold to a power of the one named, or the rumor's own place is the speaker's house. THE BAR
 * HOLDS THE TOP ALONE: the seat's head and the first of each power of the seat hold none; one of the second rank may.
 * THE RAREST GROUND: of those who may, a keyed draw holds it (`RUMORS_TUNING.whisperOdds`). A suspicion carries the
 * maker's note, the tab's own "what is so" for that rumor (the one named holds nothing against them, or there is
 * something); true talk of a bond carries none. The other is named through the voices' one name door.
 *
 * Pure: no randomness, no clock, no write.
 * @enforced-by tests/domain/voices/voicesWhisper.test.js
 */
import { RUMORS_TUNING } from './rumorsTuning.js';
import { townRumorsOf, rumorFactsOf, rumorDrawOf } from './townRumors.js';
import { townRumorWordsOf } from './rumorWords.js';
import { rumourEditsOf } from './rumourEdits.js'; import { storedRecordOf } from '../display/storedRecord.js';
import { FAVOUR_OF, TIE_GROUP, spokenNameOf } from '../voices/personGrounds.js';
import { firstRankMembershipOf, powerOrderOf } from '../people/membership.js';
import { cardHouseOf } from '../people/cardPowers.js';

/**
 * The whisper's pool for a dead wrong rumor's matter (RUMORS REDESIGN 1): a debt is whispered as one dodged; a dead wrong
 * rumor of a matter with no whisper's pool (a secret kept, bad blood between two) is no whisper.
 * @type {Readonly<Record<string, string>>}
 */
const WHISPER_POOL = Object.freeze({ 'short-weight': 'short-weight', debt: 'debt-dodged', 'night-goods': 'night-goods', 'favour-bought': 'favour-bought', sweetheart: 'sweetheart' });

/** @param {unknown} v @returns {string} */
const str = (v) => (typeof v === 'string' ? v.trim() : '');
/** @param {unknown} v @returns {Record<string, unknown> | null} a stored object (not a list), else null */
const rec = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? /** @type {Record<string, unknown>} */ (v) : null);
/** @param {unknown} v @returns {Record<string, unknown>[]} the stored objects of a stored list; an entry that is no object is read as nothing */
const recordsOf = (v) => (Array.isArray(v) ? v : []).map(rec).filter((x) => x !== null);

/**
 * @param {Record<string, unknown>} s @param {Record<string, unknown> | null | undefined} npc
 * @returns {{ ground: 'whisper', pool: string, fill: Record<string, string>, tie: string, rumor: string, note: string | null } | null}
 */
export function whisperGroundOf(s, npc) {
  const id = str(npc?.id);
  if (!id || !s) return null;
  const facts = rumorFactsOf(s);
  if (facts.seatHeads.has(id) || !facts.people.has(id)) return null;
  if (rumorDrawOf(facts, `rumors.whisper.holds::${id}`) >= RUMORS_TUNING.whisperOdds) return null;
  const order = powerOrderOf(s);
  const powerOf = (/** @type {unknown} */ who) => str(firstRankMembershipOf(facts.people.get(str(who)), order)?.power);
  const mine = powerOf(id);
  const house = str(cardHouseOf(/** @type {never} */ (npc)));
  const ties = recordsOf(s.relationships);
  const rels = recordsOf(rec(s.powerStructure)?.factionRelationships);
  const coldTie = (/** @type {string} */ other) => ties.some((t) => TIE_GROUP[str(t.type)] === 'rival'
    && ((str(t.from) === id && str(t.to) === other) || (str(t.to) === id && str(t.from) === other)));
  const coldPower = (/** @type {string} */ other) => {
    const theirs = powerOf(other);
    return !!mine && !!theirs && mine !== theirs && rels.some((r) => Array.isArray(r.pair) && FAVOUR_OF[str(r.type)] === 'cold' && r.pair.includes(mine) && r.pair.includes(theirs));
  };
  const removed = rumourEditsOf(storedRecordOf(s)).removed ?? []; // REMOVING 1: nobody whispers a rumour the maker deleted
  const options = townRumorsOf(s).filter((r) => !removed.includes(r.id)).filter((r) => (r.kind === 'false' && Object.hasOwn(WHISPER_POOL, r.matter)) || r.matter === 'bond').filter((r) => {
    if ([r.target, r.person, r.other].map(str).includes(id)) return false;
    const named = (r.kind === 'false' ? [r.target] : [r.person, r.other]).map(str);
    return named.some((o) => coldTie(o) || coldPower(o)) || (!!house && str(r.place?.name) === house);
  });
  if (!options.length) return null;
  const r = options.reduce((best, x) => (rumorDrawOf(facts, `rumors.whisper.which::${id}::${x.id}`) > rumorDrawOf(facts, `rumors.whisper.which::${id}::${best.id}`) ? x : best));
  if (r.kind === 'false') {
    const other = spokenNameOf(facts.people.get(str(r.target)));
    // the tab's own "what is so", in the form the card prints it ("In truth, <note>."): its first letter lowered, its stop off;
    // a line that opens with the one named keeps the name as it is spoken (RUMORS REDESIGN 2: "{target} owes nobody.")
    const so = str(townRumorWordsOf(s).find((w) => w.id === r.id)?.so);
    const first = other && so.startsWith(other) ? so.charAt(0) : so.charAt(0).toLowerCase();
    const note = so ? `${first}${so.slice(1).replace(/\.$/, '')}` : null;
    return other ? { ground: 'whisper', pool: `person.whisper-${WHISPER_POOL[r.matter]}`, fill: { other }, tie: `whisper:${r.id}`, rumor: r.id, note } : null;
  }
  const other = spokenNameOf(facts.people.get(str(r.person)));
  const partner = spokenNameOf(facts.people.get(str(r.other)));
  return other && partner ? { ground: 'whisper', pool: 'person.whisper-bond', fill: { other, partner }, tie: `whisper:${r.id}`, rumor: r.id, note: null } : null;
}
