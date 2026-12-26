/**
 * linesThatFit.test.js: each line of a person and of a tie beside the people it speaks of (`domain/people/linesThatFit.js`), on
 * small settlements made for the case: a stored one says the line that fits and its record stands as it was; the maker's words
 * are never touched; what fits already is handed back as it is.
 */
import { describe, expect, test } from 'vitest';
import { NPC_FACTION_LOYALTY, REVERSED_TIE, STRESS_ECONOMIC_EFFECTS } from '../../../src/data/npcData.js';
import { hasCustomers, holdsPost, makesThings, sameWork, sellsWares, yearsBetween } from '../../../src/data/people/workOf.js';
import { LINES_SAID_BEFORE } from '../../../src/data/people/linesSaidBefore.js';
import { GOAL_FAMILY_LINES, GOAL_RESERVE_LINES } from '../../../src/data/people/goalFamilies.js';
import { RARE_SECRET_ROWS } from '../../../src/data/rareSecrets.js';
import { STRESS_INSTITUTION_EFFECTS } from '../../../src/data/stressInstitutionEffects.js';
import { TITLE_SECRETS } from '../../../src/data/people/titleSecretsPresentations.js';
import { rareRowOf } from '../../../src/generators/people/rareSecrets.js';
import { toPublicSafe } from '../../../src/domain/display/publicSafe.js';
import { openOwnWords } from '../../../src/domain/editKit/ownWords.js';
import { MAKERS_WORDS } from '../../../src/domain/display/makersWords.js';
import { collectSeedFailures, expectNoSeedFailures } from '../../helpers/seedFailures.js';
import { peopleLinesThatFit, withPeopleShown } from '../../../src/domain/people/linesThatFit.js';
import { rootsOf } from '../../../src/domain/voices/roots.js';
import { bondsOf } from '../../../src/domain/voices/bonds.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { placeFaults } from '../../helpers/placesHold.js';

const person = (id, title, category, age, more = {}) => ({
  id, name: `${id[0].toUpperCase()}${id.slice(1)} Weber`, gender: 'female', title, role: title, category, physical: { age, feature: 'bitten fingernails' },
  personality: { dominant: 'patient', flaw: null, modifier: null }, institution: { kind: 'house', key: title, family: title, title }, memberships: [{ power: 'Artisans', rank: null, share: 1 }],
  plotHooks: ['They found a purse and kept it. The owner has started asking around.'], secret: { what: 'Has used false weights in the shop for years', stakes: 'x' }, ...more,
});
const smith = person('ada', 'the master smith', 'other', 'early forties', { name: 'Ada Schmidt' });
const lord = person('berta', 'the lord', 'other', 'late thirties', { name: 'Berta Hofer' });
const tie = (key, index, a, b, more = {}) => {
  const kind = STRESS_ECONOMIC_EFFECTS[key];
  return { id: `tie_${a.id}`, from: a.id, to: b.id, type: kind.type, typeName: kind.label, strength: 'x', npc1Name: a.name, npc2Name: b.name, npc1Role: a.role, npc2Role: b.role,
    archetypeKey: key, proseVariant: index, description: 'old', tension: 'old', ...more };
};
const town = (npcs, relationships = [], more = {}) => ({
  id: 'fit-1', name: 'Fit', tier: 'town', config: { settType: 'town', culture: 'germanic', tradeRouteAccess: 'road' }, history: { age: 200 }, institutions: [{ name: 'Blacksmiths (3-10)', category: 'Crafts' }],
  powerStructure: { governingName: 'Council', factions: [{ faction: 'Council', category: 'government', isGoverning: true }, { faction: 'Artisans', category: 'crafts' }] }, npcs, relationships, ...more,
});
const saidOf = (s) => peopleLinesThatFit(s).relationships[0];
/** A settlement whose first person came not long ago (`came`), or whose people are all from here, by its name alone. */
const townWhere = (npcs, relationships, came) => {
  for (let i = 0; i < 4000; i += 1) {
    const s = town(npcs, relationships, { id: `fit-${i}` });
    const roots = rootsOf(s);
    const lately = npcs.map((c) => { const r = roots.get(c.id); return /^came-(grown|young)$/.test(r.kind) && r.years <= 2; });
    if (came ? lately[0] && !lately[1] : roots.size === npcs.length && [...roots.values()].every((r) => !/^came/.test(r.kind))) return s;
  }
  throw new Error('no such settlement in 4000');
};

describe('what a person does', () => {
  test('one work is one trade, not one category', () => {
    const judge = person('c', 'the chief magistrate', 'government', 'late fifties');
    const toll = person('d', 'the toll-keeper', 'government', 'late fifties');
    expect(sameWork(judge, toll)).toBe(false);
    expect(sameWork(judge, person('e', 'the magistrate', 'government', 'late fifties'))).toBe(true);
    expect(sameWork(person('f', 'the innkeeper', 'other', 'late fifties'), person('g', 'the alewife', 'other', 'late fifties'))).toBe(true);
    expect([holdsPost(toll), holdsPost(smith), hasCustomers(smith), hasCustomers(judge), makesThings(smith), sellsWares(person('h', 'the innkeeper', 'other', 'late fifties'))])
      .toEqual([true, false, true, false, true, false]);
    expect(yearsBetween(smith, lord)).toBe(3);
    expect(yearsBetween(smith, { physical: {} })).toBe(null);
  });
});

describe('a tie says what its two can bear', () => {
  test('two trades never trained together, share no clients and want no post of one another', () => {
    for (const [index, field, refused] of [[4, 'description', 'trained together'], [3, 'description', 'same contracts'], [5, 'description', 'position'], [6, 'description', 'client'], [4, 'tension', 'fill the post']]) {
      const s = townWhere([smith, lord], [tie('peer_rivalry', index, smith, lord)], false);
      expect(saidOf(s)[field]).toContain('Ada Schmidt');
      expect(saidOf(s)[field]).not.toContain(refused); // anchored: the same line names the first of the two
    }
    const other = person('carla', 'the smith', 'other', 'early forties', { name: 'Carla Vogt' });
    expect(STRESS_ECONOMIC_EFFECTS.peer_rivalry.desc(smith, other, 4)).toBe('Ada Schmidt and Carla Vogt trained together and have competed ever since.');
  });
  test('a mentor is the elder of the two, whichever of them holds the tie', () => {
    const pupil = person('emil', 'the smith', 'other', 'early twenties', { name: 'Emil Vogt' });
    const s = townWhere([pupil, smith], [tie('mentor_legacy', 2, pupil, smith)], false);
    expect(saidOf(s)).toMatchObject({ from: 'emil', to: 'ada', type: 'mentor_student', proseVariant: REVERSED_TIE + 2 });
    expect(saidOf(s).description).toMatch(/^Ada Schmidt taught Emil Vogt everything/);
  });
  test('one who came not long ago has no years behind them here', () => {
    const s = townWhere([lord, smith], [tie('old_debt', 1, lord, smith)], true);
    expect(saidOf(s).description).not.toMatch(/Years ago|ever since/); // anchored: the line below
    expect(saidOf(s).description).toContain('Berta Hofer');
  });
  test('a favour never asked back is not asked back in the same breath', () => {
    const s = townWhere([smith, lord], [tie('old_debt', 8, smith, lord)], false);
    expect(saidOf(s).description).toBe('Berta Hofer once spoke up for Ada Schmidt, which cost the lord something. Ada Schmidt was never asked for anything in return until this season.');
  });
  test('the record stands as it was, and the maker\'s words are never touched', () => {
    const old = tie('peer_rivalry', 4, smith, lord, { description: 'Ada Schmidt and Berta Hofer trained together and have competed ever since.' });
    const s = townWhere([smith, lord], [old], false);
    const before = JSON.stringify(s);
    expect(withPeopleShown(s).relationships[0].description).toContain('the better of the two');
    expect(JSON.stringify(s)).toBe(before);
    const theirs = { ...s, [MAKERS_WORDS]: [old.description] };
    expect(withPeopleShown(theirs).relationships[0].description).toBe(old.description);
    const told = { ...s, relationships: [{ ...old, description: 'Told anew.' }] };
    expect(withPeopleShown(told, { narrated: true }).relationships[0].description).toBe('Told anew.');
  });
  test('what fits already comes back as the same object', () => {
    const once = peopleLinesThatFit(townWhere([smith, lord], [tie('peer_rivalry', 4, smith, lord)], false));
    expect(peopleLinesThatFit(once)).toBe(once);
  });
});

describe('a person\'s own lines fit them', () => {
  const one = (more, houses) => { const s = townWhere([person('ada', 'the toll-keeper', 'government', 'early sixties', { name: 'Ada Schmidt', ...more })], [], false); return peopleLinesThatFit(houses ? { ...s, institutions: houses } : s).npcs[0]; };
  test('a hook of another trade, of a spouse who is not there, of a betrothal over an old person', () => {
    for (const hook of ['Someone repeated to them, word for word, a judgement they have not yet given.', 'Someone is paying their workers to say what is made and who it is for.',
      'A promise of marriage made for them as a child has been remembered by the other family.', 'The shrine has been sealed since someone began leaving offerings there that should not be possible.']) {
      const now = one({ plotHooks: [hook] }).plotHooks[0];
      expect(now).not.toBe(hook); // anchored: the next line is one of the lists' own
      expect(Object.values(NPC_FACTION_LOYALTY).flat().map((l) => (typeof l === 'string' ? l : l.text))).toContain(now);
    }
    const s = town([person('ada', 'the toll-keeper', 'government', 'early sixties', { plotHooks: ['Their spouse has been paying someone every month for years.'] })]);
    expect(peopleLinesThatFit(s).npcs[0].plotHooks[0] === s.npcs[0].plotHooks[0]).toBe(bondsOf(s).get('ada')?.present?.kind === 'wed');
  });
  test('a secret of another office, and one told with another power\'s name', () => {
    const cobbler = { title: 'the cobbler', role: 'the cobbler', category: 'other', institution: { kind: 'house', key: 'Cobbler', family: 'Cobbler', title: 'the cobbler' } };
    expect(one({ ...cobbler, secret: { what: 'Has been embezzling civic funds to pay a debt of their own, owed to the same creditors', stakes: 'x' } }).secret.what).not.toMatch(/civic funds/); // anchored: the row below keeps it
    expect(one({ secret: { what: 'Has been embezzling civic funds to pay a debt of their own, owed to the same creditors', stakes: 'x' } }).secret.what).toMatch(/civic funds/);
    expect(one({ ...cobbler, secret: { what: 'Sold commercial information that Religion considers confidential to a foreign merchant house, to cover an interest payment', stakes: 'x' } }).secret.what)
      .toBe('Sold commercial information that the Artisans consider confidential to a foreign merchant house, to cover an interest payment');
  });
  test('a secret a final card says of "herself" is read as its list has it', () => {
    const newcomer = (own) => ({ what: `Is ${own} a newcomer, arrived a decade ago under a false history that the current upheaval is threatening to expose`, stakes: 'x' });
    const young = { physical: { age: 'early twenties', feature: 'bitten fingernails' } };
    for (const own of ['themselves', 'herself']) {
      const said = one({ ...young, secret: newcomer(own) }).secret.what;
      expect(said).toMatch(/^[A-Z]/);
      expect(said).not.toMatch(/a newcomer/); // anchored: the same card, ten years older, keeps it on the next line
      expect(one({ secret: newcomer(own) }).secret.what).toBe(newcomer(own).what);
    }
  });
  test('looks, and the guild where none stands', () => {
    expect(one({ physical: { age: 'early sixties', feature: 'a full beard, very neatly trimmed' } }).physical.feature).not.toMatch(/beard/); // anchored: it holds another feature
    expect(one({ physical: { age: 'early sixties', feature: 'a full beard, very neatly trimmed' } }).physical.feature).toBeTruthy();
    const limit = 'Must deal with the guild on anything that touches prices or wages.';
    expect(one({ activeConstraint: limit }).activeConstraint).toBe('Must deal with the traders here on anything that touches prices or wages.');
    expect(one({ activeConstraint: limit }, [{ name: "Cobbler's guild", category: 'Crafts' }]).activeConstraint).toBe(limit);
  });
  test('every want said anew is a line of its list today, and its old words print the new ones', () => {
    const lines = JSON.stringify([GOAL_FAMILY_LINES, GOAL_RESERVE_LINES]);
    for (const [was, now] of Object.entries(LINES_SAID_BEFORE.wants)) {
      expect(lines).toContain(JSON.stringify(now).slice(1, -1));
      expect(one({ goal: { short: was, long: '' } }).goal.short).toBe(now);
    }
    const named = (/** @type {string} */ line) => line.replace(/\{(\w+)\}/g, (_, slot) => `the ${slot} of Aston`);
    for (const [was, now] of LINES_SAID_BEFORE.wantsOfSomebody) {
      expect(lines).toContain(JSON.stringify(now).slice(1, -1));
      expect(one({ goal: { short: '', long: named(was) } }).goal.long).toBe(named(now));
    }
  });
  test('a want that sends to the first of the faith is said of that person themselves', () => {
    const bless = (/** @type {string} */ who) => ({ short: `Get ${who} to bless the house before the next new moon.`, long: '' });
    expect(one({ name: 'Ada Marsh', goal: bless('Ada Marsh') }).goal.short).toBe('Bless their own house before the next new moon.');
    expect(one({ name: 'Ada Marsh', goal: bless('Odo Reed') }).goal.short).toBe(bless('Odo Reed').short);
  });
  test('a secret and a hook stored in words since said anew print the new ones, and are lines of their lists today', () => {
    const lines = JSON.stringify([STRESS_INSTITUTION_EFFECTS, TITLE_SECRETS, RARE_SECRET_ROWS, NPC_FACTION_LOYALTY]);
    for (const [key, map] of /** @type {const} */ ([['what', LINES_SAID_BEFORE.secrets], ['stakes', LINES_SAID_BEFORE.stakes]])) {
      for (const [was, now] of Object.entries(map)) {
        expect(lines).toContain(JSON.stringify(now).slice(1, -1));
        const card = one({ secret: { what: 'Keeps a second set of books', stakes: 'Nobody has asked yet', [key]: was } });
        if (key === 'stakes' || !/emergency stores/.test(was)) expect(card.secret[key]).toBe(now);
      }
    }
    for (const [was, now] of Object.entries(LINES_SAID_BEFORE.hooks)) {
      expect(lines).toContain(JSON.stringify(now).slice(1, -1));
      expect(one({ plotHooks: [was] }).plotHooks).toEqual([now]);
    }
    const old = { what: 'Went out alone and killed the thing that used to take the sheep', stakes: 'It had a mate' };
    expect(rareRowOf(old)?.row.key).toBe('killedTheBeast');
  });
});

describe('a tie the record remembers another way', () => {
  test('follows the line it now says, so that a later change of the places moves no word of it', async () => {
    await loadGenerationLawPayloads();
    // its tie keeps its kind, was written the other way round, and says another line at the birth's end
    const s = generateSettlementPipeline(birthConfig({ settType: 'town' }), null, { seed: 'pf-town-36', customContent: {} });
    expect((s.townPlaces?.ties ?? []).length, 'the record remembers a tie').toBeGreaterThan(0);
    expect(placeFaults(s)).toEqual([]);
  }, 60000);
});

describe('what the second readers found (2026-12-25)', () => {
  const one = (more) => peopleLinesThatFit(townWhere([person('ada', 'the toll-keeper', 'government', 'early sixties', { name: 'Ada Schmidt', ...more })], [], false)).npcs[0];
  test("a reader's copy says the ties in the maker's own words: nobody's sex is served, and no sentence is made anew without it", async () => {
    await loadGenerationLawPayloads();
    let ties = 0;
    for (const settType of ['hamlet', 'town', 'city']) {
      const s = generateSettlementPipeline(birthConfig({ settType }), null, { seed: `reader-${settType}`, customContent: {} });
      const maker = new Map(withPeopleShown(s).relationships.map((r) => [r.id, `${r.description} ${r.tension}`]));
      const copy = toPublicSafe(s, { full: false });
      expect(copy.npcs.every((c) => !c.gender)).toBe(true);
      const served = { ...copy, relationships: s.relationships };
      for (const r of withPeopleShown(served).relationships) { ties += 1; expect(`${r.description} ${r.tension}`).toBe(maker.get(r.id)); }
    }
    expect(ties).toBeGreaterThan(50);
  }, 60000);
  test('a second reading of a birth says the same as the first', async () => {
    await loadGenerationLawPayloads();
    const moved = collectSeedFailures(['rdr-metropolis-2', 'rdr-metropolis-6', 'rdr-city-6', 'rdr-town-3'], (seed) => {
      const s = generateSettlementPipeline(birthConfig({ settType: seed.split('-')[1] }), null, { seed, customContent: {} });
      expect(peopleLinesThatFit(s), seed).toBe(s);
    });
    expectNoSeedFailures(moved, 'nothing moves at a second reading');
  }, 60000);
  test("the maker's words for a tie stand on a served copy", () => {
    const words = 'Ada and Berta were sworn sisters once.';
    const stored = town([smith, lord], [tie('peer_rivalry', 2, smith, lord, { description: `\ue000${words}` })]);
    const { settlement } = openOwnWords(stored);
    expect(settlement[MAKERS_WORDS]).toEqual([words]);
    expect(withPeopleShown(settlement).relationships[0].description).toBe(words);
  });
  test("a secret written in the card's own editor stands, whatever it says", () => {
    const what = 'Has embezzled for three years from the place they run';
    const young = { physical: { age: 'early twenties', feature: 'bitten fingernails' }, secret: { what, stakes: 'x' } };
    expect(one(young).secret.what).not.toBe(what); // anchored: the same card with the mark of the editor keeps it on the next lines
    for (const path of ['secret.what', 'secret.stakes']) expect(one({ ...young, _userEdits: { [path]: { value: what, originalValue: 'y' } } }).secret.what).toBe(what);
    expect(one({ ...young, _userEdits: { 'secret.what': { picked: true } } }).secret.what).toBe(what);
  });
  test('no two rows of a kind say the same where the two do not share a work', () => {
    for (const [key, kind] of Object.entries(STRESS_ECONOMIC_EFFECTS)) {
      for (const side of ['desc', 'tension']) {
        const twins = kind[side].lines.map((row) => (typeof row?.twin === 'function' ? row.twin(smith, lord) : null)).filter(Boolean);
        expect(new Set(twins).size, `${key} ${side}`).toBe(twins.length);
      }
    }
  });
});
