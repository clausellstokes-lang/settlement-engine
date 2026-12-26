/**
 * titleKeyDoor127.test.js — CULTURE-TRUE 127 (the thirteenth chair's rulings 127-17 (3), (4), (7) and 127-18 of 2026-11-30, on
 * reader 127's FINAL F3, F6, F9 and its addendum): A RULE THAT READS A PERSON'S ROLE OR TITLE BY ITS PRINTED WORDS READS IT
 * THROUGH THE FACE-KEY DOOR. 127 prints a face's holder form ("the senior priestess" of "the dean", "the overseer" of "the
 * reeve"); a rule (an archetype, a crisis slot, a tier, a faction lock, a class) that read those words answered differently
 * than for the face (every bishop became a ruler by "chief"; a hospitaller could not fill the healer slot). THE DOORS
 * (`data/holderTitleForms.js`): `titleWordKey(text)` (each of 127's printed forms reads as its face; every other word, an
 * older holder form included, unchanged), `cultureTrueFaceOfRole` / `cultureTrueFaceOfTitle` (127's faces ONLY, so an older
 * form, "the lady" of "the lord", "the chief" of "the headman", answers as before 127).
 *   (1) the door itself; the import-free leaf's copy of 127's faces equal to the table's;
 *   (2) THE GUARD: every line of src that tests a person's `.role` / `.title` by words, directly or through a variable bound
 *       from it (60 lines), reads it through a door, or is listed below with its reason (shrink-only: a row whose file no
 *       longer reads reds, a count that grows reds). MUTANTS M12, M14, M15 of reader 127 (each a door reverted to the printed
 *       role) red here;
 *   (3) the rules, each way: the campaign archetype (worldPulse/npcAgency.js), the hook's origin (hookEscalation.js), the crisis holder (M12), and the older forms unmoved (sovereignOf, F6).
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, test } from 'vitest';
import { CULTURE_TRUE_127_FACES, HOLDER_TITLE_FORMS, cultureTrueFaceOfRole, cultureTrueFaceOfTitle, titleWordKey } from '../../src/data/holderTitleForms.js';
import { inferRoleArchetype } from '../../src/domain/worldPulse/npcAgency.js';
import { deriveHookOrigin } from '../../src/domain/hookEscalation.js';
import { crisisHolderAdmits } from '../../src/data/stressInstitutionEffects.js';
import { SOVEREIGN_WORDS, sovereignOf } from '../../src/domain/facts/sovereign.js';
import { FACE_HONORIFICS } from '../../src/data/faceHonorifics.js';
import { FACES_127, OFFICE_HOLDER_FORMS, PAIRS_127, WOMAN_TITLES, officeAsHeld } from '../../src/data/officeHolderForms.js';
import { copiedRoleAsHeld, roleSearchWordsOf } from '../../src/data/copiedRoleAsHeld.js';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';
import { disambiguateNPCDisplayNames } from '../../src/generators/npcDisplayNames.js';
import { extractFullContext } from '../../src/generators/aiLayer.js';

/** every (face, form) pair of 127 */
const PAIRS = CULTURE_TRUE_127_FACES.flatMap((face) => Object.values(HOLDER_TITLE_FORMS[face]).filter((f) => f !== face).map((form) => [face, form]));

describe('127-17 (1): the door', () => {
  test('each of 127\'s forms reads as its face; an older form and every other word as it stands', () => {
    expect(PAIRS.length).toBeGreaterThanOrEqual(9);
    for (const [face, form] of PAIRS) expect(titleWordKey(form), form).toBe(face);
    expect(titleWordKey('Ayla, The Senior Priestess of the shrine')).toBe('Ayla, the dean of the shrine');
    expect(titleWordKey('the camp overseer')).toBe('the camp overseer');
    expect(titleWordKey('the lady')).toBe('the lady');
    expect(titleWordKey(undefined)).toBe('');
    expect(cultureTrueFaceOfRole({ role: 'the lady', institution: { title: 'the lord' } })).toBe('the lady');
    expect(cultureTrueFaceOfTitle({ title: 'the chief', institution: { title: 'the headman' } })).toBe('the chief');
    expect(cultureTrueFaceOfTitle({ title: 'the overseer', institution: { title: 'the reeve' } })).toBe('the reeve');
  });
  test('the import-free sovereign leaf reads exactly 127\'s faces whose own word is a sovereign word, and no other face', () => {
    const src = readFileSync('src/domain/facts/sovereign.js', 'utf8');
    const m = /const CULTURE_TRUE_127_SOVEREIGN_FACE = \/(.+)\/;/.exec(src);
    expect(m, 'the leaf\'s face test').toBeTruthy();
    const re = new RegExp(/** @type {RegExpExecArray} */ (m)[1]);
    expect(CULTURE_TRUE_127_FACES.filter((f) => re.test(f))).toEqual(CULTURE_TRUE_127_FACES.filter((f) => SOVEREIGN_WORDS.test(f)));
    expect(CULTURE_TRUE_127_FACES.filter((f) => re.test(f)).length, 'anti-vacuity: the reeve\'s three').toBe(3);
    const others = [...new Set([...Object.keys(HOLDER_TITLE_FORMS), ...Object.keys(FACE_HONORIFICS)])].filter((f) => !CULTURE_TRUE_127_FACES.includes(f));
    expect(others.length, 'anti-vacuity: the older faces').toBeGreaterThan(50);
    expect(others.filter((f) => re.test(f)), 'an older face the leaf would read').toEqual([]);
  });
  test('first paint reads no forms table: nothing reachable from src/main.jsx by static imports imports data/holderTitleForms.js', () => {
    const RE = /(?:^|[;\s])import\s+(?:[^'"()]*?\sfrom\s+)?['"]([^'"]+)['"]|export\s+[^'"()]*?\sfrom\s+['"]([^'"]+)['"]/gm;
    /** @param {string} from @param {string} spec @returns {string | null} */
    const res = (from, spec) => { if (!spec.startsWith('.')) return null; const b = join(from, '..', spec); for (const c of [b, `${b}.js`, `${b}.jsx`, join(b, 'index.js')]) { try { if (statSync(c).isFile()) return c; } catch { /* next */ } } return null; };
    const seen = new Set(['src/main.jsx']); const queue = ['src/main.jsx'];
    while (queue.length) { const f = /** @type {string} */ (queue.shift()); for (const m of readFileSync(f, 'utf8').matchAll(RE)) { const r = res(f, m[1] || m[2]); if (r && !seen.has(r)) { seen.add(r); queue.push(r); } } }
    expect(seen.size, 'anti-vacuity: the static walk reaches the store').toBeGreaterThan(50);
    expect(seen.has(join('src', 'domain', 'entities', 'npcs.js')), 'anti-vacuity: the importance reader is in first paint').toBe(true);
    expect(seen.has(join('src', 'data', 'holderTitleForms.js'))).toBe(false);
  });
});

/**
 * THE LISTED READS (shrink-only), each with its reason: a person's role/title tested by words that hold none of 127's forms or
 * faces (so the form and the face answer alike: measured, roleClass's classifiers 0 differ face against form), a read of an
 * older form kept as before 127 (F6), or a read that is no person's title at all. A NEW word-test of a role or a title, in any
 * file, reds here until it reads through the door or is listed with its reason.
 */
const EXEMPT = Object.freeze({
  // 2026-12-26, each read at its line
  'src/domain/people/linesThatFit.js': { count: 2, reason: 'inert: the lord, the lady and the monarch stand in the pattern side by side; and whether a role begins "the ", as every face and every form does' },
  // 2026-12-22, the program's builds since, each read at its line
  'src/components/townPages/TownPersonPage.jsx': { count: 1, reason: 'the maker\'s own choice: whether the card\'s role is one of the list\'s rows (the row prints in its words, a typed one as typed)' },
  'src/domain/dossier/dossierSearch.js': { count: 1, reason: 'the search over the printed words: the words the page shows are what it must find' },
  'src/domain/seat/readerFace.js': { count: 3, reason: 'inert: TRADE_TITLE (guildmaster, kingpin, crime, thief) holds none of 127\'s words' },
  'src/domain/townEdit/personAttribute.js': { count: 1, reason: 'not a test: the title names the pool of lines the page offers (`titlePoolName`)' },
  'src/foundry/journalPages.js': { count: 1, reason: 'a title already inside the printed name is not printed twice; form and face alike' },
  'src/generators/people/nameMaker.js': { count: 1, reason: 'inert: elder, eldest, headman: "the elder priest" and "the elder priestess" alike' },
  // 2026-12-25, three more, each read at its line
  'src/domain/summary/tonightPressing.js': { count: 1, reason: 'inert: the officers of a force ("the watch captain", "of the garrison") hold none of 127\'s words' },
  'src/domain/summary/tonightSheet.js': { count: 1, reason: 'CLERGY answers yes to every form of the bishop, the priest and the elder priest as to their faces; the dean\'s forms answer yes where "the dean" does not, and he is found by his category on the next line' },
  'src/generators/power/ownLines.js': { count: 1, reason: 'asked last of all: a place with a bishop has a house of worship, which has answered before it; the priest\'s forms answer as the face does' },
  'src/components/new/npcComponents.jsx': { count: 1, reason: 'NPC_ROLE_ARCHETYPES holds role KEYS ("Mayor"), never a face or a form' },
  'src/components/new/tabs/peopleView.js': { count: 1, reason: 'the proving twin of npcComponents.jsx (the people\'s roll, JOIN CURES 4): NPC_ROLE_ARCHETYPES holds role KEYS ("Mayor"), never a face or a form' },
  'src/data/people/personMention.js': { count: 1, reason: 'inert: /^the\\s/ and role-to-role equality (every face and every form begins "the ")' },
  'src/domain/coherence/readerBattery.js': { count: 1, reason: 'inert: ENFORCEMENT_ROLE (Guard, Watch, Captain …) holds none of 127\'s words' },
  'src/domain/crisis/crisisCast.js': { count: 1, reason: 'not a title: a cast row\'s role ("brunt")' },
  'src/domain/crisis/crisisHooks.js': { count: 1, reason: 'not a title: a cast row\'s role against the slot\'s role (the holder\'s own office is read through the door on the next line)' },
  'src/domain/display/viabilityFilter.js': { count: 1, reason: 'not a person: an item\'s title' },
  'src/domain/display/dossierViewModel.js': { count: 1, reason: 'not a person: an import entry\'s title ("Imports …")' },
  'src/domain/dossier/seatHolder.js': { count: 1, reason: 'inert: TITLE_WORDS (Governor, Mayor, Elder): "the elder priest" and "the elder priestess" alike' },
  'src/domain/events/factionResponses.js': { count: 1, reason: 'inert: a DM\'s assigned role tested for captain|commander|sheriff' },
  'src/domain/entities/npcs.js': { count: 3, reason: 'inert, and in first paint (so it imports no forms table): inferImportance returns the card\'s stamped importance before it reads a role, and every born card carries one (C 900 + V 900: 53,609 cards, 0 without); the role is read only for a DM\'s own person (no face) or a save older than the stamp (its words older than 127\'s forms)' },
  'src/domain/facts/magic.js': { count: 1, reason: 'inert: MAGE_ROLE (mage, wizard, sorcerer …)' },
  'src/domain/roles/roleClass.js': { count: 3, reason: 'inert: exact role keys (ROLE_CLASS, SEAT_ROLE), case-sensitive HOLDS_OFFICE, and a class compared to "other"; measured 0 differ face against form' },
  'src/domain/worldPulse/envoyCasting.js': { count: 1, reason: 'inert: the envoy words (envoy, legate, steward, council, mayor, lord, lady …) hold none of 127\'s words' },
  'src/generators/economy/foodBalance.js': { count: 1, reason: 'not a person: a warning\'s title' },
  'src/generators/generationCoherence.js': { count: 1, reason: 'not a person: an import entry\'s title ("Imports …")' },
  'src/generators/generationContext.js': { count: 2, reason: 'inert: the sea words (fisher, ship\'s captain, sailor) and MAGIC_ROLE_PATTERN' },
  'src/generators/people/castPowers.js': { count: 1, reason: 'F6, an older form as before 127: ofTheLine holds "the lord" and "the monarch", no face of 127' },
});

describe('127-17 / 127-18 (2): THE GUARD: no rule reads a person\'s printed role or title outside the door', () => {
  test('every such line reads through a door, or is listed with its reason (the list shrinks with the code)', () => {
    const READ = /\b[\w$]+(?:\?\.|\.)(?:role|title)\b(?!\s*[:(])|\brosterRoleOf\(/;
    const DOOR = /cultureTrueFaceOf|faceOfRole|faceOfTitle|titleWordKey|CULTURE_TRUE_127_SOVEREIGN_FACE|\binstitution\??\.title\b/; // the last: the face key itself, read off the card
    // 127-20: also a bound title or role COMPARED THROUGH A HELPER (`lastWordOf(title) === lastWordOf(office)`, cardPowers.js)
    const TESTV = (/** @type {string} */ v) => new RegExp(String.raw`\b${v}\b\s*(?:\?\.|\.)(?:includes|match|startsWith|endsWith|search)\(|\.(?:test|exec)\(\s*${v}\b|\b${v}\s*===\s*['"]|\b[\w$]+\(\s*${v}\s*\)\s*[!=]==|[!=]==\s*[\w$]+\(\s*${v}\s*\)`);
    /** @param {string} dir @returns {string[]} */
    const files = (dir) => readdirSync(dir).flatMap((f) => { const p = join(dir, f); return statSync(p).isDirectory() ? files(p) : /\.(js|jsx)$/.test(f) ? [p] : []; });
    /** @type {Record<string, number>} */ const found = {}; let doored = 0;
    for (const f of files('src')) {
      if (f === join('src', 'data', 'holderTitleForms.js')) continue; // the doors themselves
      const L = readFileSync(f, 'utf8').split('\n'); /** @type {Array<[number, string]>} */ const bound = [];
      L.forEach((l, i) => {
        const c = l.replace(/\s\/\/ .*$/, '').trim(); if (c.startsWith('*') || c.startsWith('//')) return;
        const b = /(?:const|let|var)\s+([\w$]+)\s*=\s*(.*)$/.exec(c);
        if (b && READ.test(b[2])) { if (DOOR.test(b[2])) doored += 1; else bound.push([i, b[1]]); }
        const direct = READ.test(c) && /\.(?:test|exec|match|includes|startsWith|endsWith|search)\(/.test(c);
        const viaVar = bound.some(([at, v]) => i > at && i <= at + 60 && TESTV(v).test(c));
        if (!(direct || viaVar)) return;
        if (DOOR.test(c)) { doored += 1; return; } // the test itself reads through a door (directly, or keying a bound read on the face)
        found[f] = (found[f] ?? 0) + 1;
      });
    }
    expect(doored, 'anti-vacuity: the door\'s reads are seen').toBeGreaterThanOrEqual(8);
    const extra = Object.entries(found).filter(([f, n]) => (EXEMPT[f]?.count ?? 0) < n).map(([f, n]) => `${f}: ${n} read(s), listed ${EXEMPT[f]?.count ?? 0}`);
    const stale = Object.entries(EXEMPT).filter(([f, e]) => (found[f] ?? 0) !== e.count).map(([f, e]) => `${f}: listed ${e.count}, found ${found[f] ?? 0}`);
    expect(extra, 'a rule reading printed words outside the door').toEqual([]);
    expect(stale, 'a listed row the code no longer holds (shrink the list)').toEqual([]);
  });
});

describe('127-17 (3): the rules answer for 127\'s forms as for their faces; the older forms as before', () => {
  test('the campaign archetype and a hook\'s origin, form against face', () => {
    for (const [face, form] of PAIRS) {
      expect(inferRoleArchetype({ role: form, title: form }), form).toBe(inferRoleArchetype({ role: face, title: face }));
      expect(deriveHookOrigin(`Ask ${form} about the stores.`), form).toBe(deriveHookOrigin(`Ask ${face} about the stores.`));
    }
    expect(inferRoleArchetype({ role: 'the chief priest', title: 'the chief priest' })).not.toBe('ruler'); // F3: every bishop had become a ruler by "chief"
  });
  test('the crisis holder admits a reeve in her form (M12) and keeps the woman headman as before (F7)', () => {
    expect(crisisHolderAdmits({ roles: ['reeve'] }, { role: 'the overseer', title: 'the overseer', institution: { kind: 'house', title: 'the reeve' } })).toBe(true);
    expect(crisisHolderAdmits({ roles: ['headman'] }, { role: 'the chief', title: 'the chief', institution: { kind: 'house', title: 'the headman' } })).toBe(false);
  });
  test('F6: an older holder form gives the answer it gave before 127 (the woman lord is no sovereign word by her face)', () => {
    const lady = { role: 'the lady', title: 'the lady', institution: { kind: 'power', title: 'the lord' } };
    expect(sovereignOf({ npcs: [lady] })).toBe(sovereignOf({ npcs: [{ role: 'the lady', title: 'the lady' }] }));
    const reeve = { role: 'the overseer', title: 'the overseer', institution: { kind: 'house', key: 'Village reeve', title: 'the reeve' } };
    expect(sovereignOf({ npcs: [reeve] })).toBe(true); // 127's own face still read (U3 (i))
  });
});

describe('127-33: THE ONE PRINT DOOR OF A PERSON\'S OFFICE (officeHolderForms.js :: officeAsHeld): from the STORED title, never `gender`', () => {
  test('its women\'s titles are EXACTLY the woman\'s forms of 127\'s faces (the forms table is not in first paint; the door is)', () => {
    const want = CULTURE_TRUE_127_FACES.map((face) => HOLDER_TITLE_FORMS[face].female).filter(Boolean).sort();
    expect(want.length, 'anti-vacuity').toBeGreaterThanOrEqual(2);
    expect(Object.keys(WOMAN_TITLES).sort()).toEqual(want);
  });
  test('every office with a woman\'s form, for every face\'s woman\'s title: her form; else the base word; `gender` read nowhere', () => {
    const offices = Object.keys(OFFICE_HOLDER_FORMS);
    expect(offices.length, 'anti-vacuity: the office table holds a form').toBeGreaterThanOrEqual(1);
    for (const office of offices) {
      for (const [face, woman] of CULTURE_TRUE_127_FACES.filter((f) => HOLDER_TITLE_FORMS[f].female).map((f) => [f, HOLDER_TITLE_FORMS[f].female])) {
        const card = (/** @type {string} */ title, /** @type {unknown} */ gender) => ({ role: office, title, gender, institution: { kind: 'house', key: 'Parish church', title: face } });
        expect(officeAsHeld(card(woman, undefined)), `${face}: ${woman}`).toBe(OFFICE_HOLDER_FORMS[office].female);
        expect(officeAsHeld(card(woman, 'male')), `${face}: her title, never a gender`).toBe(OFFICE_HOLDER_FORMS[office].female);
        expect(officeAsHeld(card(face, 'female')), `${face}: a title that holds no sex (a saved town), whatever the gender`).toBe(office);
        // a copy of her role (a tie row) prints by its person, found by id, else by name
        expect(copiedRoleAsHeld([card(woman, undefined)].map((c) => ({ ...c, id: 'p1', name: 'Ayla Varn' })), { id: 'p1' }, office)).toBe(OFFICE_HOLDER_FORMS[office].female);
        expect(copiedRoleAsHeld([card(woman, undefined)].map((c) => ({ ...c, id: 'p1', name: 'Ayla Varn' })), { name: 'Ayla Varn' }, office)).toBe(OFFICE_HOLDER_FORMS[office].female);
        expect(copiedRoleAsHeld([], { id: 'p1', name: 'Ayla Varn' }, office), 'a copy whose person is not found prints as stored').toBe(office);
      }
      // a woman's title of a face outside 127's ("the high priestess" of "the high priest") keeps the office as written
      expect(officeAsHeld({ role: office, title: 'the high priestess', institution: { title: 'the high priest' } })).toBe(office);
    }
    expect(officeAsHeld({ role: 'Lord Mayor', title: 'the priestess', institution: { title: 'the priest' } }), 'an office with no woman\'s form').toBe('Lord Mayor');
    expectAbsentWithAnchor(readFileSync('src/data/officeHolderForms.js', 'utf8'), 'gender', 'Object.hasOwn(WOMAN_TITLES, c.title)', 'the door reads her stored title, no gender');
  });
});

describe('127-35: a 127 face\'s ROLE keeps the face word; the door prints her title; every printable form maps back for a rule', () => {
  /** every form the door can print, WRITTEN HERE (the veto list's words; an oracle independent of src's tables, 127-34 (b)) -> the word a rule must read */
  const PRINTED_TO_KEY = Object.freeze({
    'Elder Priestess': 'Elder Priest', 'the senior priestess': 'the dean', 'the senior priest': 'the dean', 'the chief priestess': 'the bishop',
    'the chief priest': 'the bishop', 'the keeper of the sick': 'the hospitaller', 'the overseer': 'the reeve', 'the granary keeper': 'the granary reeve',
    'the peat-master': 'the peat-reeve', 'the priestess': 'the priest', 'the elder priestess': 'the elder priest',
  });
  test('FACES_127 is EXACTLY 127\'s faces of the forms table (the leaf is in first paint; the table is not)', () => {
    expect(Object.keys(FACES_127).sort()).toEqual([...CULTURE_TRUE_127_FACES].sort());
  });
  test('127-36: PAIRS_127 is EXACTLY the (face, form) pairs 127 mints', () => {
    const want = CULTURE_TRUE_127_FACES.flatMap((face) => Object.values(HOLDER_TITLE_FORMS[face]).filter((f) => f !== face).map((form) => `${face}|${form}`));
    expect(Object.keys(PAIRS_127).sort()).toEqual([...new Set(want)].sort());
  });
  test('127-36: the door prints in a role\'s place ONLY a form 127 mints on the card\'s own face (a DM\'s typed title never)', () => {
    const card = (/** @type {string} */ face, /** @type {string} */ title, /** @type {string} */ gender) => ({ role: face, title, gender, institution: { kind: 'house', key: 'House', title: face } });
    // (a) a title the DM typed free, a woman and a man: the role prints
    expect(officeAsHeld(card('the priest', 'Mother Superior', 'female'))).toBe('the priest');
    expect(officeAsHeld(card('the dean', 'Father Abbot', 'male'))).toBe('the dean');
    // (b) one of 127's forms typed by hand: on the card's own face it prints as a born holder's; on another face's card the role prints
    expect(officeAsHeld(card('the dean', 'the senior priestess', 'female'))).toBe('the senior priestess');
    expect(officeAsHeld(card('the priest', 'the senior priestess', 'female'))).toBe('the priest');
    expect(officeAsHeld(card('the reeve', 'the chief priest', 'male'))).toBe('the reeve');
    // (c) a title the DM emptied: the role, never a blank
    expect(officeAsHeld(card('the priest', '', 'female'))).toBe('the priest');
    expect(officeAsHeld({ role: 'the priest', institution: { title: 'the priest' } })).toBe('the priest');
    // the office: a free title holds no sex, so the base office
    expect(officeAsHeld({ role: 'Elder Priest', title: 'Mother Superior', institution: { title: 'the priest' } })).toBe('Elder Priest');
  });
  test('the door: a 127 face\'s role prints as her stored title; an older form\'s role, and a title that is the face, as stored', () => {
    for (const face of CULTURE_TRUE_127_FACES) for (const form of Object.values(HOLDER_TITLE_FORMS[face]).filter((f) => f !== face)) {
      const card = { role: face, title: form, institution: { kind: 'house', key: 'House', title: face } };
      expect(officeAsHeld(card), `${face}: ${form}`).toBe(form);
      expect(officeAsHeld({ ...card, title: face }), `${face}: a title that is the face`).toBe(face);
      expect(roleSearchWordsOf(card), `${face}: a search finds her by both words`).toEqual([form, face]);
    }
    expect(officeAsHeld({ role: 'the ferryman', title: 'the ferry keeper', institution: { title: 'the ferryman' } }), 'an older form is no 127 face: as stored').toBe('the ferryman');
  });
  test('(4) every form the door can print maps back to its key through the title door (the door\'s own tables AND the table written here)', () => {
    /** @type {Array<[string, string]>} */ const fromSrc = [
      ...Object.entries(OFFICE_HOLDER_FORMS).flatMap(([office, f]) => Object.values(f).map((form) => /** @type {[string, string]} */ ([form, office]))),
      ...CULTURE_TRUE_127_FACES.flatMap((face) => Object.values(HOLDER_TITLE_FORMS[face]).filter((f) => f !== face).map((form) => /** @type {[string, string]} */ ([form, face]))),
    ];
    expect(fromSrc.length, 'anti-vacuity').toBeGreaterThanOrEqual(10);
    for (const [form, key] of [...fromSrc, ...Object.entries(PRINTED_TO_KEY)]) {
      expect(titleWordKey(form), form).toBe(key);
      expect(titleWordKey(`Ask ${form} about the stores.`), form).toBe(`Ask ${key} about the stores.`);
    }
    expect(Object.fromEntries(fromSrc), 'the table written here is the door\'s own, form for form').toEqual({ ...PRINTED_TO_KEY });
  });
});

// 127-40 (READER 127-5's M19, M20): two printers the render arm reached and no test did. Each now pinned by an assertion; each RED with
// its mutant (M19: the qualifier composed from the stored `role`; M20: the template narrator handed `n.role`).
describe('127-40: the display-name qualifier and the template narrator print the role as she holds it', () => {
  const dean = Object.freeze({ id: 'd1', name: 'Alfhild Leidolfsson', gender: 'female', role: 'the dean', title: 'the senior priestess', institution: { title: 'the dean' }, influence: 'high' });
  const office = Object.freeze({ id: 'o1', name: 'Eadgyth Klein', gender: 'female', role: 'Elder Priest', title: 'the priestess', institution: { title: 'the priest' }, influence: 'high' });
  test('M19: a woman dean sharing her name is qualified by her form, the office holder by hers', () => {
    const named = disambiguateNPCDisplayNames([dean, { ...dean, id: 'd2', role: 'the miller', title: 'the miller', institution: { title: 'the miller' } }, office, { ...office, id: 'o2', role: 'the miller', title: 'the miller', institution: { title: 'the miller' } }]);
    expect(named.map((n) => n.name)).toEqual(['Alfhild Leidolfsson (the senior priestess)', 'Alfhild Leidolfsson (the miller)', 'Eadgyth Klein (Elder Priestess)', 'Eadgyth Klein (the miller)']);
  });
  test('M20: the template narrator is handed her form', () => {
    expect(extractFullContext({ npcs: [dean, office] }).keyNPCs).toEqual(['Alfhild Leidolfsson (the senior priestess)', 'Eadgyth Klein (Elder Priestess)']);
  });
});
