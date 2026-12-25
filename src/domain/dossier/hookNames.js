/**
 * domain/dossier/hookNames.js: THE HOOK THAT NAMES SOMEONE OF THE TOWN (the owner, 2026-12-21: "Some but not all"; the
 * chair's ruling of the same day; HOOKS 2).
 *
 * THE NAME IS DRAWN, NEVER STORED AND NEVER SERVED. A person's stored hook stays its un-named line, letter for letter.
 * On the maker's own page alone, at the moment of drawing, a line with a natural place for a person may be shown in its
 * named form: the same sentence, with another person of the same town standing where the line says "a neighbour" or
 * "someone they cannot afford to refuse". The named person is read from the maker's own whole record and never invented.
 *
 * THE ONE IMPORTER IS THE MAKER'S PAGE (`components/SettlementDetail.jsx`), which hands the answer down through
 * `components/dossier/HookNamesContext.jsx`. No file on a reader's road imports this module, and nothing here writes a
 * record: `tests/security/hookNamesMakerOnly.test.jsx` holds both.
 *
 * THE PICK IS KEYED, NEVER ROLLED (no stream is read):
 *   - SOME BUT NOT ALL: only a line with a form below takes a name, and of those holders two in three, by a key of the
 *     town's seed and the holder's id.
 *   - WHO: every other person of the town the form admits is ranked by a key of the seed, the holder and that person;
 *     the first of the ranking is named. The same town gives the same person at every draw, and a rename reaches the
 *     form because the name is read at the draw.
 *   - NO PERSON IS NAMED BY TWO HOOKS: where two holders' rankings meet on one person, the holder first by its own key
 *     keeps the name and the other is shown its un-named line.
 *   - A PERSON IS NEVER NAMED IN THEIR OWN HOOK, and a person who shares the holder's name is passed over.
 *   - WHEN THE NAMED PERSON LEAVES THE TOWN, that hook alone moves to the next person of its ranking (or loses its
 *     name where two then meet); every other hook keeps its pick, since no ranking reads another's.
 *
 * PURE over its input; the record is read and never written.
 */

import { fnv1a32 } from '../../kernel/proseHash.js';
import { sameWork } from '../../data/people/workOf.js';

/** the place of the name in a named form */
export const NAME_SLOT = '{name}';

/**
 * @typedef {'any' | 'high' | 'economy' | 'government' | 'magic' | 'lender' | 'same work'} NamedWho who the form admits: anyone of the town; a
 *   person of high influence; a person of that list's own kind (the form says they keep hands, hold an office, publish); one who
 *   lends or deals in money; one of the holder's own work, whom the stored line calls a rival. Where the town has none, the
 *   stored words stand
 * @typedef {{ named: string, who: NamedWho }} NamedHookForm
 */

/** @param {string} named @param {NamedWho} [who] @returns {NamedHookForm} */
const form = (named, who = 'any') => Object.freeze({ named, who });
/** A line that sets the two against each other: nobody the holder has a friendly tie with is named by it. @param {string} line */
const setsApart = (line) => /\bquarrel\b|wishes them ill|\brival\b|moved a fence|\bpunished\b|spoke against/.test(line);
/** The ties that already set two people apart. */
const APART = new Set(['rival', 'enemy']);

/**
 * THE NAMED FORMS: the stored line, letter for letter, and the form it takes with a name. Only a line whose sentence
 * already points at one living person the holder knows is here: never the line whose point is that nobody knows who,
 * never the dead, the departed or the stranger from outside, never a line that would give the named person kin, a
 * death or a post the record does not hold.
 * @type {Readonly<Record<string, NamedHookForm>>}
 */
export const NAMED_HOOK_FORMS = Object.freeze({
  // government
  'A merchant they spoke against has started praising them in public.': form('{name}, whom they spoke against, has started praising them in public.', 'economy'),
  'Someone is holding them to a decision they once gave in haste.': form('{name} is holding them to a decision they once gave in haste.'),
  'Someone repeated to them, word for word, a judgement they have not yet given.': form('{name} repeated to them, word for word, a judgement they have not yet given.'),
  'Someone they once punished is well liked now, and tells the story without the reason for it.': form('{name}, whom they once punished, is well liked now, and tells the story without the reason for it.'),
  // military
  'To settle a wager they lost, they are to look away on a certain night.': form('To settle a wager they lost to {name}, they are to look away on a certain night.'),
  'They owe their life to someone they have since been told to arrest.': form('They owe their life to {name}, whom they have since been told to arrest.'),
  'The man who gave them a horse has been named in a matter they must look into.': form('{name}, who gave them a horse, has been named in a matter they must look into.'),
  'Someone who has been generous to their people asks about the hours they keep.': form('{name}, who has been generous to their people, asks about the hours they keep.'),
  // economy
  'A buyer has paid them in advance for a whole season of goods, at far above the price.': form('{name} has paid them in advance for a whole season of goods, at far above the price.', 'economy'),
  'A rival has hired away their two best hands in one week, on wages the rival cannot afford for long.': form('{name} has hired away their two best hands in one week, on wages that cannot be afforded for long.', 'same work'),
  'A lender has bought the note on their shop and wants it settled by the end of the month.': form('{name} has bought the note on their shop and wants it settled by the end of the month.', 'lender'),
  'A buyer who always haggled now pays whatever is asked and keeps looking over one shoulder.': form('{name}, who always haggled, now pays whatever is asked and keeps looking over one shoulder.', 'economy'),
  'They cannot work out why a rival has started praising their goods to everyone.': form('They cannot work out why {name} has started praising their goods to everyone.', 'same work'),
  'Someone they cannot afford to refuse wants them to price a thing they are certain was stolen.': form('{name}, whom they cannot afford to refuse, wants them to price a thing they are certain was stolen.'),
  'They have made something flawed for someone important, and it has not failed yet.': form('They have made something flawed for {name}, and it has not failed yet.', 'high'),
  // criminal
  'An honest official they have never managed to buy has started asking about one of their fronts by name.': form('{name}, whom they have never managed to buy, has started asking about one of their fronts by name.', 'government'),
  'They were paid to frighten someone who was not frightened and has sent them a polite invitation.': form('They were paid to frighten {name}, who was not frightened and has sent them a polite invitation.'),
  "They are protecting someone who does not know it and would not thank them.": form("They are protecting {name}, who does not know it and would not thank them."),
  // magic
  'A rival has published a result they reached first and told no one about.': form('{name} has published a result they reached first and told no one about.', 'magic'),
  'Someone has paid in advance for an answer to a question they are afraid to look into.': form('{name} has paid in advance for an answer to a question they are afraid to look into.'),
  // other
  'A neighbour who says they moved a fence has brought witnesses who were not there.': form('{name}, who says they moved a fence, has brought witnesses who were not there.'),
  'They told a lie to protect a friend, who is now repeating it to people who matter.': form('They told a lie to protect {name}, who is now repeating it to people who matter.'),
  'A friend has asked them to swear to something they did not see.': form('{name} has asked them to swear to something they did not see.'),
  "They stood surety for a neighbour's loan, and the neighbour has stopped meeting their eye.": form('They stood surety for a loan to {name}, who has stopped meeting their eye.'),
  "Next week a neighbour's quarrel with them goes before the people who settle disputes.": form("Next week {name}'s quarrel with them goes before the people who settle disputes."),
  'Someone who once saved their life has asked for a great deal in return.': form('{name}, who once saved their life, has asked for a great deal in return.'),
  'Someone who wishes them ill has put their name forward for a duty.': form('{name}, who wishes them ill, has put their name forward for a duty.'),
  'Someone else took the blame for a thing they did, and has just come to ask why they kept quiet.': form('{name} took the blame for a thing they did, and has just come to ask why they kept quiet.'),
  'Someone who did them a good turn asked only for their name in return, and has been using it.': form('{name} did them a good turn, asked only for their name in return, and has been using it.'),
  'People have begun asking their advice on a matter they know nothing about, because of something a friend said of them.': form('People have begun asking their advice on a matter they know nothing about, because of something {name} said of them.'),
  'They were given a fine thing in thanks, and have since seen its twin on someone who says theirs was stolen.': form('They were given a fine thing in thanks, and have since seen its twin on {name}, who says theirs was stolen.'),
  'A customer paid them with a ring that someone else has reported stolen.': form('A customer paid them with a ring that {name} has reported stolen.'),
});

/** the holders that take a name, of those whose line has a form: this many in every `SHARE_OF` */
const SHARE = 2;
const SHARE_OF = 3;

/** @typedef {{ id?: unknown, name?: unknown, category?: unknown, influence?: unknown, plotHooks?: unknown }} PersonCard */
/** @typedef {{ from?: unknown, to?: unknown, type?: unknown }} PersonTie */

/** @param {PersonCard} card @returns {string} the card's id, '' where it has none */
const idOf = (card) => (typeof card?.id === 'string' || typeof card?.id === 'number' ? String(card.id) : '');
/** @param {PersonCard} card @returns {string} */
const nameOf = (card) => (typeof card?.name === 'string' ? card.name.trim() : '');
/** Those who lend, or whose trade is money. */
const LENDS = /^the (?:banker|pawnbroker|creditor's agent|senior guild master|luxury merchant|exchange master|exchange's steward|warehouse factor)$/;
/** @param {PersonCard} card @param {NamedWho} who @param {PersonCard} holder */
const admits = (card, who, holder) => {
  if (who === 'any') return true;
  if (who === 'high') return card.influence === 'high';
  if (who === 'lender') return LENDS.test(String(/** @type {{ institution?: { title?: unknown } }} */ (card).institution?.title ?? /** @type {{ title?: unknown }} */ (card).title ?? ''));
  return who === 'same work' ? sameWork(/** @type {any} */ (holder), /** @type {any} */ (card)) : card.category === who;
};
const key = (/** @type {string} */ text) => fnv1a32(text) >>> 0;
/** the lower key first, then the id: a total order @param {[number, string]} a @param {[number, string]} b */
const first = (a, b) => a[0] - b[0] || (a[1] < b[1] ? -1 : a[1] > b[1] ? 1 : 0);

/**
 * The named forms of one town, drawn from the maker's own whole record.
 * @param {{ _seed?: unknown, npcs?: ReadonlyArray<PersonCard>, relationships?: unknown } | null | undefined} settlement the maker's own record
 * @returns {(personId: unknown, line: unknown) => string | null} for a person of the town and the line shown for them:
 *   the named form, or null where the line stands as it is
 */
export function hookNamesOf(settlement) {
  /** @type {Map<string, { line: string, target: string }> | null} */ let picks = null;
  /** @type {Map<string, PersonCard>} */ const people = new Map();
  const draw = () => {
    const seed = String(settlement?._seed ?? '');
    const cards = (Array.isArray(settlement?.npcs) ? settlement.npcs : []).filter((c) => c && typeof c === 'object' && idOf(c) !== '' && nameOf(c) !== '');
    for (const card of cards) if (!people.has(idOf(card))) people.set(idOf(card), card);
    const together = new Set((Array.isArray(settlement?.relationships) ? /** @type {PersonTie[]} */ (settlement.relationships) : [])
      .filter((t) => t && typeof t === 'object' && !APART.has(String(t.type))).flatMap((t) => [`${t.from}|${t.to}`, `${t.to}|${t.from}`]));
    /** each holder's wish: the first of its ranking @type {Array<{ holder: string, line: string, target: string, rank: [number, string] }>} */
    const wishes = [];
    for (const [holder, card] of people) {
      const line = Array.isArray(card.plotHooks) && typeof card.plotHooks[0] === 'string' ? card.plotHooks[0] : '';
      const shape = Object.hasOwn(NAMED_HOOK_FORMS, line) ? NAMED_HOOK_FORMS[line] : null;
      if (!shape || key(`${seed}::${holder}::named`) % SHARE_OF >= SHARE) continue;
      /** @type {[number, string] | null} */ let best = null;
      for (const [other, their] of people) {
        if (other === holder || nameOf(their) === nameOf(card) || !admits(their, shape.who, card) || (setsApart(line) && together.has(`${holder}|${other}`))) continue;
        /** @type {[number, string]} */ const at = [key(`${seed}::${holder}::names::${other}`), other];
        if (best === null || first(at, best) < 0) best = at;
      }
      if (best !== null) wishes.push({ holder, line, target: best[1], rank: [key(`${seed}::${holder}::named::first`), holder] });
    }
    /** @type {Map<string, { line: string, target: string }>} */ const kept = new Map();
    const taken = new Set();
    for (const wish of wishes.sort((a, b) => first(a.rank, b.rank))) {
      if (taken.has(wish.target)) continue; // no person is named by two hooks: the later holder keeps its un-named line
      taken.add(wish.target);
      kept.set(wish.holder, { line: wish.line, target: wish.target });
    }
    return kept;
  };
  return (personId, line) => {
    if (typeof line !== 'string' || !Object.hasOwn(NAMED_HOOK_FORMS, line)) return null;
    const pick = (picks ??= draw()).get(typeof personId === 'string' || typeof personId === 'number' ? String(personId) : '');
    if (!pick || pick.line !== line) return null;
    const target = people.get(pick.target);
    return target ? NAMED_HOOK_FORMS[line].named.replace(NAME_SLOT, nameOf(target)) : null;
  };
}
