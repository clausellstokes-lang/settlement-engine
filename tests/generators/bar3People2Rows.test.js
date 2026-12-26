/**
 * bar3People2Rows.test.js — BAR3-PEOPLE-2 (REVIEW-BAR-3 and the wide read; the chair's directions P1, P4 and P6 of
 * 2026-11-15 and its grant PG1, vetoable by the owner), on births:
 *   THE PAIR HAS ONE DEBT (P1, C35097): an old-debt tie (debtor first) whose second card's own secret says it owes the
 *   first is written with the two exchanged (`npcData.js :: secretOwes`); the index is not moved.
 *   A POWER'S NAME IN A SECRET IS ITS SENTENCE NAME (P4, C5844): the crisis secret's {faction} slot reads
 *   `powerSentenceName.js`, never the roster's label "Military/Guard".
 *   A PERSONAL HONORIFIC THAT NAMES A SEX TAKES THE HOLDER'S FORM (P6, C33899, C35020): "Dairyman", "Goodman", "Tollman",
 *   "Brother Hospitaller", "Merchant Prince" are a man's; a woman takes "Dairy Farmer", "Goodwife", "Toll-Keeper",
 *   "Sister Hospitaller", "Merchant Princess". An office's title (Lord Mayor) is the office's and is untouched.
 *   NO FLAW ITS OWN TEMPERAMENT DENIES, AND THE FLAW STANDS (P7, the chair's ruling P7a: C7806, C7914): a temperament that
 *   is the plain contrary of the card's flaw takes the next of its own pool that admits the flaw
 *   (`npcData.js :: temperamentAdmitting`); every draw stands, the flaw and all it feeds as drawn.
 * RED AT THE BASE (52f0a1684): every refused pair; KEEP pairs green before and after.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { cardHonorificOf } from '../../src/domain/people/cardDoor.js';
import { FACE_HONORIFICS } from '../../src/data/faceHonorifics.js';
import { FLAWS_DENIED_BY_TEMPERAMENT, NPC_PERSONALITY_TRAITS } from '../../src/data/npcData.js';
// RE-KEYED 2026-12-23 (RUN 14; the forge's figures were set for the opening, and every seed deals another settlement): read by `npcData.js :: secretOwes` on the two cards over 400 seeds a family: the exchanged debts r2r-hamlet-49 -> r2r-town-270 (no hamlet of 400 holds one; the towns 270 346) and r2r-village-96 -> 246 (the one village); the agreeing debts r2r-village-298 -> r2r-town-120 (no village of 400 holds one) and r2r-hamlet-223 -> 32 (32 184 294); the military's sentence name r2s-famine-village-3 -> 2; the pair of the good humour and the wrath r2r-town-12 -> 51 (its town now born beside the others)
// RE-PICKED 2026-12-23 (every major power for every settlement, 81215189b0), read by `npcData.js :: secretOwes` on the two cards: r2r-village-13 -> r2r-village-96 (the lowest exchanged debt of 400), r2r-village-181 -> r2r-village-298 (the lowest that holds this line), r2r-village-3 -> r2r-hamlet-223 (no r2r-village of 400 holds this line with a debtor whose own secret agrees)

const DIALS = { tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', nearbyResourcesRandom: true, selectedStressesRandom: true, _randomizePriorities: true, magicExists: true, contentProfile: 'grounded' };
/** the census's 720 shapes (r2r-, r2s-) @param {string} seed */
function born(seed) {
  const plain = seed.match(/^r2r-(\w+)-\d+$/);
  const stressed = seed.match(/^r2s-(\w+)-(thorp|hamlet|village|town|city|metropolis)-\d+$/);
  if (!plain && !stressed) throw new Error(`no shape for ${seed}`);
  const cfg = plain ? { ...DEFAULT_CONFIG, ...DIALS, settType: plain[1] }
    : { ...DEFAULT_CONFIG, ...DIALS, selectedStresses: [stressed?.[1]], selectedStressesRandom: false, settType: stressed?.[2] };
  return generateSettlementPipeline(birthConfig(cfg), null, { seed, customContent: {} });
}

/** [town, the text that must not print in the ties and secrets, what prints in its place] */
const ROWS = /** @type {Array<[string, string, string]>} */ ([
  // RE-AIMED 2026-12-22 by NAMES WIRE 4 (the merge of the names lane into the new births): the lowest r2r-hamlet whose debtor's own secret exchanges this same line (was r2s-religious_conversion-village-0, Wilhelm Hoffmann and Roswitha Becker)
  // RE-KEYED 2026-12-25 (the lanes joined): was r2r-town-270, whose two are tied no more by a debt; the lowest village above it whose debt the debtor's own secret turns about
  ['r2r-village-437', 'Aza Uotmar still owes Sigebrecht Saargrunder for an old kindness', 'Sigebrecht Saargrunder still owes Aza Uotmar for an old kindness'],
  // RE-AIMED BY THE NEW KINDS (TIES 3, the chair's ruling of 14:24 UTC on 2026-12-21): r2s-mass_migration-thorp-2's debt is
  // now dealt another kind, and no r2s-mass_migration-thorp of 800 holds an exchanged debt; the witness moves to the lowest
  // exchanged debt of r2r-village (Ljubica Kovalev's own secret says she owes Hristina Popov; was Ivana Sidorov and Kateryna Kozlov)
  // RE-AIMED BY THE GROWN HEADS (TIES 3, the chair's ruling (a) of 2026-12-21, change (iii)): the same pair, its debt now drawn at another index
  // MEASURED ON THE WORDS BASE (the ties lane and the names lanes both moved this witness): the same town holds the claim on the merged tree, under new names, on another line of the pool
  // RE-AIMED 2026-12-22 by NAMES WIRE 4 (the merge of the names lane into the new births): the same exchanged tie, its two cards under their new names, another line of its pool
  // RE-KEYED 2026-12-25: r2r-village-246 -> 443, the forge moved on 2026-12-24 and 2026-12-25 and the two of 246 owe each other nothing now; the next exchanged debt after 437 (437 443 728 of 900)
  ['r2r-village-443', 'Merebodo Stahl nursed Behhilt Sigihelm through a winter fever', 'Behhilt Sigihelm nursed Merebodo Stahl through a winter fever'],
  // BAR3-CLOSE-SWEEP-A (2026-11-15): re-keyed at the joined line (98363cb84) where two declared cures meet: the places
  // branch's b7bf413a7 (H1, BAR3-PLACES-HANDBACK: "made worse by decisions taken by {faction}") rewords the famine secret,
  // the people branch's a2f332ec (P4) fills its {faction} slot with the power's sentence name; both show here
  // RE-KEYED 2026-12-25: r2s-famine-village-2 -> 3, the secret of 2 names the Manor now; the lowest whose secret names the Military (3 4 12 of 100)
  ['r2s-famine-village-3', 'decisions taken by Military/Guard', 'decisions taken by the Military'], // NAMES-2 (CN1): the article (NAMES-1 moved the text; this pin was left)
]);
/** KEEP: [town, a true line that must still print] */
const KEEP = /** @type {Array<[string, string]>} */ ([
  // RE-AIMED BY THE NEW KINDS (TIES 3, the owner's order of 2026-12-21): r2r-village-29's debt is now dealt Patron and
  // Client; no r2r-village of 600 prints the fine line where the debtor's secret agrees, so the claim moves to the lowest
  // r2r-village whose debt line the debtor's own secret agrees with (was Lofn Halfdarson and Thorstein Ljotsson)
  // RE-AIMED BY THE GROWN HEADS (TIES 3, the chair's ruling (a) of 2026-12-21, change (iii)): the same pair, its debt now drawn at another index
  // MEASURED ON THE WORDS BASE (the ties lane and the names lanes both moved this witness): the lowest of its family that holds the claim on the merged tree (was r2r-village-23 on the ties lane)
  // RE-KEYED 2026-12-25: r2r-town-120 -> r2r-hamlet-163, the forge moved on 2026-12-24 and 2026-12-25 and the two of 120 are tied no more; the lowest that prints this line with a debtor whose own secret agrees
  ['r2r-hamlet-163', 'Hadebert owes Josefine a great deal, and they have never spoken of it.'], // the debtor's own secret agrees
  // RE-AIMED 2026-12-22 by NAMES WIRE 4 (the merge of the names lane into the new births): the same town's one old debt, never exchanged
  // RE-KEYED 2026-12-25: r2r-hamlet-32 -> r2r-village-4, the two of 32 are kin now; the lowest that prints this line with a debtor whose own secret agrees
  ['r2r-village-4', 'Years ago Ishọla Adigun did Idowu Ariyọ a favour too large to repay'], // the debtor's own secret agrees
  // BAR3-CLOSE-SWEEP-A (2026-11-15): the same famine secret in the places branch's b7bf413a7 words (H1), P4's sentence name
  ['r2r-village-24', 'decisions taken by the Elders'], // a name with no slash is its own sentence name; NAMES-2 (CN1): the article (NAMES-1 moved the text; this pin was left)
]);
/** P6: [town, card, the honorific refused, the honorific it takes] */
const HONORIFICS = /** @type {Array<[string, string, string, string]>} */ ([
  ['r2r-hamlet-2', 'Ix Zacbeliz Cen', 'Dairyman', 'Dairy Farmer'], // RE-AIMED 2026-12-21 by NAMES WIRE 3 (the owner's order to quadruple the pools): the same card, was Xochitl; the same card by id (`npc_dairy_farmer`), renamed by the Mesoamerican-inspired row (NAME FORMS D 4, N-96 (a); was Zipna Caan)
  // NAME FORMS B 4: the same card (the city's luxury merchant) renamed by the Greek-inspired row (was "Xenodoche Kataphloron");
  // RE-AIMED 2026-12-21 by NAMES WIRE 3 (the owner's order to quadruple the pools): the same card again; was Theodora of Filopchorio
  ['r2r-city-3', 'Niko of Kerampagos', 'Merchant Prince', 'Merchant Princess'],
]);
/** P7: [town, card, the flaw (it stands), the temperament refused, the temperament it holds] */
const TEMPERAMENTS = /** @type {Array<[string, string, string, string, string]>} */ ([
  ['r2r-town-25', 'Sulochanā daughter of Gayāpāla', 'corrupt', 'incorruptible', 'warm-hearted'], // RE-AIMED 2026-12-21 by NAMES WIRE 3 (the owner's order to quadruple the pools): the town's one card of this flaw and temperament (npc_town_watch); was Hemavati Naidu
  ['r2r-town-12', 'Jālida al-Tawīla', 'cruel', 'merciful', 'tenacious'], // RE-AIMED 2026-12-21 by NAMES WIRE 3 (the owner's order to quadruple the pools): the same card, was Jamila the Lame; RE-PINNED 2026-12-14 (NAME FORMS C 3, the Arabic-inspired row): the same card, npc_mills_2_5, its flaw and temperament as drawn; was Ola al-Amin
]);
/** KEEP P7: [town, card, temperament, flaw] a pair that is no contrary stands as drawn */
const KEEP_PAIRS = /** @type {Array<[string, string, string, string]>} */ ([
  ['r2r-town-25', 'Janakarāja son of Kshemadeva', 'scholarly', 'suspicious'], // RE-AIMED 2026-12-21 by NAMES WIRE 3 (the owner's order to quadruple the pools): the town's one card of this pair (npc_barracks); was Lakshmana Chaudhary
  ['r2r-town-51', 'Nandag Bheag', 'plain-dealing', 'wrathful'], // 2026-12-26: was good-humoured, which a wrathful person is not dealt any more (`people/contraryTraits.js`, one table for births and for what is offered); RE-AIMED 2026-12-21 by NAMES WIRE 3 (the owner's order to quadruple the pools): the same card, was Maymuna al-Sulamiyya; RE-PINNED 2026-12-14 (NAME FORMS C 3, the Arabic-inspired row): the same card, npc_veiled_c6491bd2b633dd93, as drawn; was Shahd al-Kindi
  ['r2r-town-51', 'Éigneachán mac Comán', 'perceptive', 'paranoid'], // RE-AIMED 2026-12-25 (SLIPS PEOPLE): births ask the one table of contraries, on which good-humoured and wrathful stand; another pair of the same town, drawn so, that is on it nowhere
]);

/** @type {Record<string, any>} */
const towns = {};
beforeAll(async () => {
  await loadGenerationLawPayloads();
  const seeds = new Set([...ROWS.map((r) => r[0]), ...KEEP.map((r) => r[0]), ...HONORIFICS.map((r) => r[0]), ...TEMPERAMENTS.map((r) => r[0]), ...KEEP_PAIRS.map((r) => r[0])]);
  for (const seed of seeds) towns[seed] = born(seed);
}, 600000);

/** the ties' text and the secrets, as one string @param {any} s */
const said = (s) => JSON.stringify({ relationships: s.relationships, secrets: (s.npcs || []).map((/** @type {any} */ n) => n.secret ?? null) });
/** @param {any} s @param {string} name */
const card = (s, name) => (s.npcs || []).find((/** @type {any} */ n) => n.name === name);

describe('BAR3-PEOPLE-2 · one debt, a sentence name, the holder\'s honorific, (P1, P4, P6, P7)', () => {
  for (const [seed, refused, instead] of ROWS) {
    it(`${seed}: not "${refused.slice(0, 48)}…"; what prints instead`, () => {
      const text = said(towns[seed]);
      expectAbsentWithAnchor(text, refused, instead, `${seed}: the refused claim; the same slot's true text`);
      expect(text).toContain(instead);
    });
  }
  for (const [seed, kept] of KEEP) {
    it(`KEEP ${seed}: "${kept.slice(0, 48)}…" still prints`, () => {
      expect(said(towns[seed])).toContain(kept);
    });
  }
  for (const [seed, name, refused, instead] of HONORIFICS) {
    it(`${seed}: ${name} is no ${refused}; she is the ${instead}`, () => {
      const c = card(towns[seed], name);
      expect(c?.gender).toBe('female');
      const honorific = cardHonorificOf(c, towns[seed]);
      expectAbsentWithAnchor([honorific], refused, instead, `${seed}: ${name}'s honorific`);
      expect(honorific).toBe(instead);
    });
  }
  it('P6: every gendered personal honorific gives a woman no word that names a man; an office stays the office\'s', () => {
    for (const [title, form, plain] of /** @type {Array<[string, string, string]>} */ ([['the dairy farmer', 'Dairyman', 'Dairy Farmer'], ['the toll-keeper', 'Tollman', 'Toll-Keeper'], ['the luxury merchant', 'Merchant Prince', 'Merchant']])) {
      const pool = FACE_HONORIFICS[title];
      expectAbsentWithAnchor(pool.filter((h) => typeof h === 'string'), form, plain, `${title}: no plain-string ${form}; the pool's neutral word`);
      expect(pool.some((h) => typeof h === 'object' && h.male === form), title).toBe(true);
    }
    expect(FACE_HONORIFICS['the mayor']).toContain('Lord Mayor');
    // CULTURE-TRUE 127 (the chair's 127-2, D1 and A9; re-pointed by meaning): the eldest householder's "Goodman" and the
    // hospitaller's "Brother Hospitaller" are gone from their pools altogether (English and one order's forms), so P6 holds
    // there more strictly: neither pool names a sex at all, in any form, and each keeps a plain word for every holder
    for (const [title, gone] of /** @type {Array<[string, string]>} */ ([['the eldest householder', 'Goodman'], ['the hospitaller', 'Brother Hospitaller']])) {
      const pool = FACE_HONORIFICS[title];
      expect(pool.every((h) => typeof h === 'string'), `${title}: every form a plain word`).toBe(true);
      expectAbsentWithAnchor(pool, gone, pool[0], `${title}: no "${gone}"`);
    }
  });
  for (const [seed, name, flaw, refused, held] of TEMPERAMENTS) {
    it(`${seed}: ${name} keeps the flaw "${flaw}" and is no longer "${refused}"; holds "${held}"`, () => {
      const p = card(towns[seed], name)?.personality ?? {};
      expect(p.flaw).toBe(flaw);
      expectAbsentWithAnchor([String(p.dominant)], refused, held, `${seed}: ${name}'s temperament`);
      expect(p.dominant).toBe(held);
    });
  }
  for (const [seed, name, dominant, flaw] of KEEP_PAIRS) {
    it(`KEEP ${seed}: ${name}'s ${dominant} / ${flaw} stands as drawn`, () => {
      const p = card(towns[seed], name)?.personality ?? {};
      expect([p.dominant, p.flaw]).toEqual([dominant, flaw]);
    });
  }
  // 2026-12-25, a real fault cured (`nameMaker.js :: romanName`): a Latin noblewoman's whole name is her family's pair, and a claimant to an empty seat was handed a family without asking
  // whether a woman of the town bears it: the Manor's own lady and her rival were both "Valeria Ursa". The four towns of 840 births where it stood
  it('no two people of a settlement bear one name, a claimant and the lady of the house among them', () => {
    const claimants = [];
    for (const [seed, name] of [['r2s-succession_void-village-48', 'Valeria Ursa'], ['r2s-succession_void-village-157', 'Valeria Ursa'], ['r2s-succession_void-town-171', 'Aemilia Calva'], ['r2r-village-595', 'Postumia Corda']]) {
      const people = born(seed).npcs.map((/** @type {any} */ n) => [String(n.id), String(n.name)]);
      claimants.push(...people.filter(([id]) => /^npc_crisis_succession_void_/.test(id)));
      expect(people.filter(([, n]) => n === name).length, `${seed}: one ${name}`).toBe(1);
      expect(new Set(people.map(([, n]) => n)).size, `${seed}: as many names as people`).toBe(people.length);
    }
    expect(claimants.length, 'two claimants stand in each').toBe(8);
  });
  it('P7: the table lists only the pools\' own words', () => {
    for (const [temperament, denied] of Object.entries(FLAWS_DENIED_BY_TEMPERAMENT)) {
      expect(NPC_PERSONALITY_TRAITS.positive, temperament).toContain(temperament);
      for (const flaw of denied) expect(NPC_PERSONALITY_TRAITS.negative, `${temperament} / ${flaw}`).toContain(flaw);
    }
  });
});
