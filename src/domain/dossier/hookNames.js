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

/** the place of the name in a named form */
export const NAME_SLOT = '{name}';

/**
 * @typedef {'any' | 'high' | 'economy' | 'government' | 'magic'} NamedWho who the form admits: anyone of the town; a
 *   person of high influence; a person of that list's own kind (the form says they keep hands, hold an office, publish)
 * @typedef {{ named: string, who: NamedWho }} NamedHookForm
 */

/** @param {string} named @param {NamedWho} [who] @returns {NamedHookForm} */
const form = (named, who = 'any') => Object.freeze({ named, who });

/**
 * THE NAMED FORMS: the stored line, letter for letter, and the form it takes with a name. Only a line whose sentence
 * already points at one living person the holder knows is here: never the line whose point is that nobody knows who,
 * never the dead, the departed or the stranger from outside, never a line that would give the named person kin, a
 * death or a post the record does not hold.
 * @type {Readonly<Record<string, NamedHookForm>>}
 */
export const NAMED_HOOK_FORMS = Object.freeze({
  // government
  'A merchant they spoke against has started praising them in public, and will not say why.': form('{name}, whom they spoke against, has started praising them in public, and will not say why.'),
  'A decision they gave in haste has been quoted back to them as precedent, by someone they would never have given it to.': form('A decision they gave in haste has been quoted back to them as precedent, by {name}, to whom they would never have given it.'),
  'Someone repeated to them, word for word, a judgement they have not yet given.': form('{name} repeated to them, word for word, a judgement they have not yet given.'),
  'Someone they punished fairly has become well liked, and the story of the punishment is being retold without the reason.': form('{name}, whom they punished fairly, has become well liked, and the story of the punishment is being retold without the reason.'),
  // military
  'They lost a wager to someone who now wants payment as a closed eye on one particular night.': form('They lost a wager to {name}, who now wants payment as a closed eye on one particular night.'),
  'They owe their life to someone they have since been told to arrest.': form('They owe their life to {name}, whom they have since been told to arrest.'),
  'They accepted a horse as a gift from a man who has since been named in a matter they must look into.': form('They accepted a horse as a gift from {name}, who has since been named in a matter they must look into.'),
  'Someone has been generous to the people under their command and asks them only about the weather and the hours they keep.': form('{name} has been generous to the people under their command and asks them only about the weather and the hours they keep.'),
  // economy
  'A buyer has paid them in advance for a whole season of goods, far above the price, and will not say what the goods are for.': form('{name} has paid them in advance for a whole season of goods, far above the price, and will not say what the goods are for.'),
  'A rival has hired away their two best hands in one week, on wages the rival cannot afford for long.': form('{name} has hired away their two best hands in one week, on wages that cannot be afforded for long.', 'economy'),
  'A lender has bought the note on their shop and wants it settled by the end of the month.': form('{name} has bought the note on their shop and wants it settled by the end of the month.'),
  'A buyer who always haggled has begun paying whatever is asked, and looking over one shoulder while doing it.': form('{name}, who always haggled, has begun paying whatever is asked, and looking over one shoulder while doing it.'),
  'A rival has started praising their goods to everyone, loudly, and they cannot work out what it is costing them.': form('{name} has started praising their goods to everyone, loudly, and they cannot work out what it is costing them.'),
  'They have been asked to price a thing they are certain was stolen, by someone they cannot afford to refuse.': form('They have been asked to price a thing they are certain was stolen, by {name}, whom they cannot afford to refuse.'),
  'They have made something flawed for someone important, and it has not failed yet.': form('They have made something flawed for {name}, and it has not failed yet.', 'high'),
  // criminal
  'An honest official they have never managed to buy has started asking about one of their fronts by name.': form('{name}, whom they have never managed to buy, has started asking about one of their fronts by name.', 'government'),
  'They were paid to frighten someone who did not frighten, and who has since sent them a polite invitation.': form('They were paid to frighten {name}, who did not frighten, and who has since sent them a polite invitation.'),
  "They're protecting someone from something worse. The someone doesn't know and wouldn't thank them.": form("They're protecting {name}, who doesn't know it and wouldn't thank them, from something worse."),
  // magic
  'A rival has published a result they reached first and told no one about.': form('{name} has published a result they reached first and told no one about.', 'magic'),
  'Someone has paid in advance for an answer to a question they are afraid to look into.': form('{name} has paid in advance for an answer to a question they are afraid to look into.'),
  // other
  'A neighbour has accused them of moving a fence, and the neighbour has witnesses who were not there.': form('{name} has accused them of moving a fence, and has witnesses who were not there.'),
  'They told a lie to protect a friend, and the friend is now repeating it to people who matter.': form('They told a lie to protect {name}, who is now repeating it to people who matter.'),
  'A friend has asked them to swear to something they did not see, and has offered nothing for it, which worries them more.': form('{name} has asked them to swear to something they did not see, and has offered nothing for it, which worries them more.'),
  "They stood surety for a neighbour's loan, and the neighbour has stopped meeting their eye.": form('They stood surety for a loan to {name}, who has stopped meeting their eye.'),
  "A neighbour's quarrel with them has gone before the people who settle disputes, and the hearing is next week.": form("{name}'s quarrel with them has gone before the people who settle disputes, and the hearing is next week."),
  'They owe their life to someone who has now asked for one thing in return, and it is not a small thing.': form('They owe their life to {name}, who has now asked for one thing in return, and it is not a small thing.'),
  'Their name has been put forward for a duty they never asked for, by someone who wishes them ill.': form('Their name has been put forward for a duty they never asked for, by {name}, who wishes them ill.'),
  'They kept quiet when someone else took the blame for a thing they did, and that person has just come to ask them why.': form('{name} took the blame for a thing they did while they kept quiet, and has just come to ask them why.'),
  'Someone who did them a good turn asked only for their name in return, and has been using it.': form('{name} did them a good turn, asked only for their name in return, and has been using it.'),
  'People have begun asking their advice on a matter they know nothing about, because of something a friend said of them.': form('People have begun asking their advice on a matter they know nothing about, because of something {name} said of them.'),
  'They were given a fine thing in thanks, and have since seen its twin on someone who says theirs was stolen.': form('They were given a fine thing in thanks, and have since seen its twin on {name}, who says theirs was stolen.'),
  'A customer paid them with a ring that someone else has reported stolen.': form('A customer paid them with a ring that {name} has reported stolen.'),
});

/** the holders that take a name, of those whose line has a form: this many in every `SHARE_OF` */
const SHARE = 2;
const SHARE_OF = 3;

/** @typedef {{ id?: unknown, name?: unknown, category?: unknown, influence?: unknown, plotHooks?: unknown }} PersonCard */

/** @param {PersonCard} card @returns {string} the card's id, '' where it has none */
const idOf = (card) => (typeof card?.id === 'string' || typeof card?.id === 'number' ? String(card.id) : '');
/** @param {PersonCard} card @returns {string} */
const nameOf = (card) => (typeof card?.name === 'string' ? card.name.trim() : '');
/** @param {PersonCard} card @param {NamedWho} who */
const admits = (card, who) => who === 'any' || (who === 'high' ? card.influence === 'high' : card.category === who);
const key = (/** @type {string} */ text) => fnv1a32(text) >>> 0;
/** the lower key first, then the id: a total order @param {[number, string]} a @param {[number, string]} b */
const first = (a, b) => a[0] - b[0] || (a[1] < b[1] ? -1 : a[1] > b[1] ? 1 : 0);

/**
 * The named forms of one town, drawn from the maker's own whole record.
 * @param {{ _seed?: unknown, npcs?: ReadonlyArray<PersonCard> } | null | undefined} settlement the maker's own record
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
    /** each holder's wish: the first of its ranking @type {Array<{ holder: string, line: string, target: string, rank: [number, string] }>} */
    const wishes = [];
    for (const [holder, card] of people) {
      const line = Array.isArray(card.plotHooks) && typeof card.plotHooks[0] === 'string' ? card.plotHooks[0] : '';
      const shape = Object.hasOwn(NAMED_HOOK_FORMS, line) ? NAMED_HOOK_FORMS[line] : null;
      if (!shape || key(`${seed}::${holder}::named`) % SHARE_OF >= SHARE) continue;
      /** @type {[number, string] | null} */ let best = null;
      for (const [other, their] of people) {
        if (other === holder || nameOf(their) === nameOf(card) || !admits(their, shape.who)) continue;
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
