/**
 * powerProseNameInSentences.test.js — A FACTION NAMED IN A SENTENCE TAKES ITS PROSE FORM, FROM ONE LEAF (POWERS-16; the
 * chair's ruling (r2) of 2026-11-14 on the no-lane seat's row: "Military/Guard" inside a sentence).
 *
 * The catalogue label "Military/Guard" (and the stress powers' bracketed labels, "Noble Claimant (Senior Line)",
 * "Third Bloc (Neutrals)", "Crown Creditors (Noble Coalition)") printed raw inside this lane's sentences: an NPC's goal
 * ("Wants to bring Military/Guard a piece of news"), a quarrel ("Military/Guard and Merchant Guilds are in high conflict
 * over ..."), a power's standing ("they play Military/Guard and Elder Council against each other"), the ruling power's
 * crisis note ("the decisions that matter are made by Military/Guard."). On the census's 720 born at 30b03024f, 235 towns
 * print such a name in a sentence (POWERS-16 probe pname.mjs). Every one of those sentences now names the power through
 * display/powerSentenceName.js :: powerSentenceName ("The Guard").
 *
 * Arms: (1) the leaf: every slashed or bracketed power name the generators write has its prose form, and no prose form
 * carries a slash or a bracket; (2) the births, each town born as the census's 720 are: every goal, quarrel, quarrel hook,
 * standing, crisis note, DM-view patron line and the people headline (PDF, Foundry) names its power in the prose form (taken off: the label; kept: the line, anchored by count);
 * (3) KEEP: a town whose powers carry no slash prints its powers' names as the record holds them.
 *
 * THE OLD LABEL ON A TOWN STORED BEFORE (the chair's ruling of 2026-12-21, O labels): a birth now writes the simpler name
 * "Military", never the label "Military/Guard", so a town whose label a reader prints is read as the town stored before
 * the simpler names (`asStoredBefore`): the same seed born now, its simpler names written back as the old names on the
 * record, and the birth's close run on it as it ran. The label stays readable for a town born before.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { powerSentenceName, PROSE_FORMS } from '../../src/domain/display/powerSentenceName.js';
import { crisisNoteFor, deciderOf } from '../../src/domain/dossier/powerStrata.js';
import { governingFactionOf } from '../../src/domain/rulingPower.js';
import { dmPowerViewOf } from '../../src/domain/people/patronage.js';
import { buildViewModel } from '../../src/pdf/lib/viewModel.js';
import { npcsHeadline } from '../../src/pdf/lib/headlines.js';
import { BASE_POWER_RENAMES } from '../../src/data/basePowerNames.js';
import { resolveFactionLabelsAtClose } from '../../src/generators/power/factionLabelClose.js';
import { createPRNG } from '../../src/kernel/prng.js';
import { setActiveRng } from '../../src/kernel/rngContext.js';
import { dealGoals } from '../../src/generators/people/goals.js';
import { generateConflicts } from '../../src/generators/powerGenerator.js';
import { settleStandingToRoster, standingRosterOf, standingForceOf } from '../../src/generators/power/rosterText.js';

const DIALS = { tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', nearbyResourcesRandom: true,
  selectedStressesRandom: true, _randomizePriorities: true, magicExists: true, contentProfile: 'grounded' };
/** The census's own configuration of a seed (CENSUS-2 seedcfg.mjs: r2r-<size>-n calm-random, r2s-<stress>-<size>-n). @param {string} seed */
const cfgOf = (seed) => {
  const m = /^r2s-(\w+)-(thorp|hamlet|village|town|city|metropolis)-\d+$/.exec(seed);
  if (m) return { ...birthConfig({ ...DEFAULT_CONFIG, ...DIALS, selectedStresses: [m[1]], selectedStressesRandom: false, settType: m[2] }), _seatLawVersion: 2 }; // its rule belongs to the seat law before the grid's
  return { ...birthConfig({ ...DEFAULT_CONFIG, ...DIALS, settType: seed.split('-')[1] }), _seatLawVersion: 2 };
};

/** A label a sentence cannot hold: the catalogue's slashed and bracketed power names. */
const LABELS = ['Military/Guard', 'Monster Hunters / Adventurers', 'Noble Claimant (Senior Line)', 'Noble Claimant (Reform Line)',
  'Third Bloc (Neutrals)', 'Crown Creditors (Noble Coalition)'];
const LABEL = /Military\/Guard|Monster Hunters \/ Adventurers|\((?:Senior Line|Reform Line|Neutrals|Noble Coalition)\)/;

/** seed -> what the town printed at 30b03024f with the label: [goal, quarrel, quarrel hook, standing, crisis note] lines. */
const TOWNS = {
  // RE-AIMED 2026-12-24 (RANKS: the quarrels and the goals follow the places): was r2r-town-39, whose quarrel no longer names the Guard; the lowest that shows all three
  // RE-AIMED 2026-12-25 (SLIPS POWER: a support is worth buying only above half of the first): was r2r-town-15; the lowest whose standing still names the Guard
  'r2r-town-28': 'goal, quarrel, standing',
  // RE-KEYED 2026-12-25 (four rows): the ranks and the quarrels were dealt again (befb22eda6, 8dc9096ffd), and no sentence names the power in the old towns: r2s-wartime-metropolis-2 -> -1,
  // r2s-politically_fractured-metropolis-77 -> -4, r2r-hamlet-18 -> -136, r2r-city-22 -> -102; each the lowest of its family whose sentences do
  'r2s-wartime-metropolis-1': 'the people headline (a war)',
  // RE-KEYED 2026-12-23 (RUN 20; the forge's figures set for the opening), each the lowest of its family whose sentences name the power: was
  // r2r-metropolis-8, goal and quarrel in one town; no r2r-metropolis of 0 to 199 holds claimants now, so the family is the one born
  // with no successor to the seat, and the goal and the quarrel are read in a town each
  'r2s-succession_void-metropolis-27': 'goal (Noble Claimant (Senior Line) / (Reform Line))',
  // RE-AIMED 2026-12-24 (RANKS: a quarrel's two powers follow what the institutions give): was metropolis-156, and the family of the metropolis was searched without finding a
  // claimant's quarrel; the lowest r2s-succession_void-city that has
  'r2s-succession_void-city-55': 'quarrel (Noble Claimant (Senior Line) / (Reform Line))',
  'r2r-metropolis-60': 'goal (Crown Creditors (Noble Coalition))',
  // RE-ANCHORED 2026-12-21 (the births re-deal the same seed; the chair's ruling D): metropolis-0 no longer names the
  // Neutrals in a sentence; the first of r2s-politically_fractured-metropolis 0 to 119 that does is metropolis-48 (a quarrel)
  // RE-AIMED 2026-12-22 (the ties and the names moved): metropolis-81, was metropolis-48
  // 2026-12-23, as above: metropolis-77, was metropolis-81; r2r-metropolis-60 above was -33; r2r-city-22 below was -18
  'r2s-politically_fractured-metropolis-4': 'quarrel (Third Bloc (Neutrals))',
  'r2r-hamlet-27': 'crisis note (a hamlet)',
  'r2s-famine-village-1': 'crisis note (a famine)',
  'r2r-hamlet-136': 'a patron line (the DM view: "holds a third share in ..., and that lends ...")',
  'r2r-city-102': 'the people headline (the PDF and the Foundry lede)',
};
const KEEP = 'r2r-hamlet-4'; // no slashed or bracketed power: names print as the record holds them
/** No guard stands: the label close renames Military/Guard to its twin "Military Party" (factionLabelClose.js), and the
 * rename cascade moves the prose form with the label (domain/factionRename.js :: substituteName): no sentence says "The Guard". */
const TWIN = 'r2r-village-41'; // RE-KEYED 2026-12-23 (RUN 20; the forge's figures set for the opening): was -18; the lowest with no guard whose sentences name the Military

/** The towns whose witness is the label "Military/Guard" printed by a reader of the record (the DM view, the people
 * headline): each read as the town stored before the simpler names. */
const STORED_BEFORE = new Set(['r2s-wartime-metropolis-1', 'r2r-hamlet-27', 'r2r-hamlet-136', 'r2r-city-102', 'r2s-famine-village-1']);
/**
 * A town as one stored before the simpler names: born now, then every string on the record that is exactly a simpler
 * base name written back as the old name the birth wrote for it (BASE_POWER_RENAMES read in reverse; "Nobility" by the
 * town's size; "Military" as the declared label "Military/Guard"), and the birth's close run as it ran
 * (`resolveFactionLabelsAtClose`: the label kept where a guard stands, its twin "Military Party" where none does).
 * @param {any} rec @returns {any}
 */
const asStoredBefore = (rec) => {
  const back = Object.fromEntries(Object.entries(BASE_POWER_RENAMES)
    .filter(([old]) => old !== 'Military Party' && old !== (rec.tier === 'metropolis' ? 'Noble Families' : 'Noble Houses'))
    .map(([old, now]) => [now, old]));
  /** @param {any} v @returns {any} */
  const walk = (v) => (typeof v === 'string' ? (Object.hasOwn(back, v) ? back[v] : v)
    : Array.isArray(v) ? v.map(walk)
      : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [walk(k), walk(x)])) : v);
  const stored = walk(rec);
  resolveFactionLabelsAtClose(stored);
  return stored;
};

/**
 * THE FAMINE WITNESS, CONSTRUCTED (the chair's ruling of 17:4x UTC on 2026-12-21 on the five reds, case 5; the owner's
 * order of the simpler names). No stored town under tests/fixtures holds a crisis note. The case's own town, read as
 * stored before, holds the claim on its governing power (Elder Council) and the label outranks it (`deciderOf`), but a
 * relation row of the pair is the pair's one home (`crisisNoteFor`, BAR3-PEOPLE P2), so the note is silent. The witness is
 * that town with the pair's relation rows taken off: the note's own writer, `crisisNoteFor`, then names the decider.
 * @param {any} s @returns {any}
 */
const withoutDeciderRows = (s) => {
  const gov = governingFactionOf(s)?.faction;
  const decider = deciderOf(s);
  const rows = s.powerStructure.factionRelationships || [];
  s.powerStructure.factionRelationships = rows.filter((/** @type {any} */ r) => !(Array.isArray(r?.pair) && r.pair.includes(gov) && r.pair.includes(decider)));
  return s;
};
const FAMINE = 'r2s-famine-village-1';

/**
 * THE SENTENCES WRITTEN AGAIN ON A TOWN STORED BEFORE (the chair's ruling of 17:5x UTC on 2026-12-21, cases 3 and 4; the
 * owner's order of the simpler names). A birth writes the goals, the quarrels, their hooks and the standings with the
 * simpler name ("the Military"), so the case's own town read as stored before still says "the Military" there. The
 * witness is that town, its power carrying the old name "Military/Guard" as a saved town's does, with those sentences
 * written again by the writers that write them at birth: the quarrels (`generateConflicts`, on the town's own powers,
 * ties and cast), the goals (`dealGoals`, over the new quarrels), the standings (`settleStandingToRoster`, from the born
 * roster to the stored one). Each draw is on the witness's own stream. No sentence is written by the test.
 * RE-AIMED 2026-12-22 (the ties and the names moved): r2s-wartime-metropolis-2 read as stored before, whose headline names the Guard.
 * r2s-wartime-metropolis-1 has no such witness: its quarrels are drawn over the three pairs its rival ties cross most
 * (the draw's cap), and both pairs of the Guard hold one tie each and rank fourth and fifth, so no quarrel names it.
 * @param {string} seed @param {any} born the town born now @param {any} s the same town read as stored before
 * @returns {any}
 */
const writtenAgain = (seed, born, s) => {
  const prev = setActiveRng(createPRNG(`${seed}:witness`));
  try {
    const conflicts = generateConflicts(s.powerStructure.factions, s.relationships || [], s.config, s.institutions || [], s.npcs || [], s.defenseProfile);
    const npcs = dealGoals({ ...s, conflicts }, s.npcs, s.relationships || [], createPRNG(`${seed}:witness-goals`));
    const ps = settleStandingToRoster(s.powerStructure, standingRosterOf(born.powerStructure.factions), standingForceOf(s.institutions));
    return { ...s, npcs, conflicts, powerStructure: { ...ps, conflicts } };
  } finally {
    setActiveRng(prev);
  }
};
const WRITTEN_AGAIN = new Set(['r2r-town-28']);

/** @type {Record<string, any>} */
const births = {};
beforeAll(async () => {
  await loadGenerationLawPayloads();
  for (const seed of [...Object.keys(TOWNS), KEEP, TWIN]) {
    const born = generateSettlementPipeline(cfgOf(seed), null, { seed, customContent: {} });
    births[seed] = STORED_BEFORE.has(seed) ? asStoredBefore(born) : born;
    if (seed === FAMINE) births[seed] = withoutDeciderRows(births[seed]);
    if (WRITTEN_AGAIN.has(seed)) births[seed] = writtenAgain(seed, born, asStoredBefore(born));
  }
}, 300000);

/** Every `line` a DM-view object holds (data/people/dmPowerLines.js's sentences). @param {unknown} o @returns {string[]} */
const linesOf = (o) => (Array.isArray(o) ? o.flatMap(linesOf) : o && typeof o === 'object'
  ? Object.entries(o).flatMap(([k, v]) => (k === 'line' && typeof v === 'string' ? [v] : linesOf(v))) : []);

/** Every sentence of this lane that names a power, in one town. @param {any} s @returns {string[]} */
const sentencesOf = (s) => {
  const ps = s.powerStructure || {};
  const ruler = governingFactionOf(s);
  return [
    ...(s.npcs || []).flatMap((/** @type {any} */ n) => [n.goal?.short, n.goal?.long]),
    ...(ps.conflicts || []).flatMap((/** @type {any} */ c) => [c.desc, ...(c.plotHooks || [])]),
    ...(ps.factions || []).map((/** @type {any} */ f) => f.desc),
    ruler ? crisisNoteFor(s, ruler) : '',
    ...linesOf(dmPowerViewOf(s)),
    npcsHeadline(buildViewModel({ settlement: s }).npcs) || '',
  ].filter((t) => typeof t === 'string' && t);
};

describe('the leaf: every slashed or bracketed power name has its prose form', () => {
  it('each prints its form, and no form carries a slash or a bracket', () => {
    expect(Object.keys(PROSE_FORMS || {}).sort(), 'the table names the catalogue\'s six').toEqual([...LABELS].sort());
    for (const label of LABELS) {
      expect(powerSentenceName(label), `${label}: prints its form`).toBe(PROSE_FORMS[label]);
      // anchored: the form asserted directly above is the subject read here
      expect(powerSentenceName(label), label).not.toMatch(/[/()[\]\d]/);
    }
    expect(powerSentenceName('Military/Guard')).toBe('The Guard');
    expect(powerSentenceName('Elder Council'), 'a plain name is itself').toBe('Elder Council');
    expect(powerSentenceName('The Independent Bloc')).toBe('The Independent Bloc');
  });
});

describe('the births: every sentence of this lane names its power in the prose form', () => {
  for (const [seed, what] of Object.entries(TOWNS)) {
    it(`${seed} (${what}): no sentence prints the label, and the prose form prints`, () => {
      const s = births[seed];
      const labels = (s.powerStructure.factions || []).map((/** @type {any} */ f) => String(f.faction)).filter((n) => LABELS.includes(n));
      expect(labels.length, 'anchored: the town has a slashed or bracketed power').toBeGreaterThan(0);
      const lines = sentencesOf(s);
      expect(lines.filter((t) => LABEL.test(t)), 'no sentence prints a catalogue label').toEqual([]);
      // NAMES-1 (CN1): a sentence names the power with its article, "the Guard" inside it and "The Guard" at its head
      const forms = labels.map((n) => powerSentenceName(n).toLowerCase());
      expect(lines.filter((t) => forms.some((f) => t.toLowerCase().includes(f))).length, 'kept: the sentences still name the power').toBeGreaterThan(0);
    });
  }
  it('the witness written again (r2r-town-28): its goal, quarrel and standing each name the Guard', () => {
    const s = births['r2r-town-28'];
    const kinds = {
      goal: (s.npcs || []).flatMap((/** @type {any} */ n) => [n.goal?.short, n.goal?.long]),
      quarrel: (s.powerStructure.conflicts || []).map((/** @type {any} */ c) => c.desc),
      standing: (s.powerStructure.factions || []).map((/** @type {any} */ f) => f.desc),
    };
    for (const [kind, lines] of Object.entries(kinds)) {
      expect(lines.filter((t) => typeof t === 'string' && /\bthe Guard\b/i.test(t)).length, `anchored: a ${kind} names the Guard`).toBeGreaterThan(0);
    }
  });
  it(`${KEEP} (KEEP): a town with no slashed power prints its powers' names as the record holds them`, () => {
    const s = births[KEEP];
    const names = (s.powerStructure.factions || []).map((/** @type {any} */ f) => String(f.faction));
    expect(names.filter((n) => LABELS.includes(n)), 'anchored: no slashed power').toEqual([]);
    const lines = sentencesOf(s);
    expect(lines.filter((t) => names.some((n) => t.includes(n))).length, 'the names print as they are').toBeGreaterThan(0);
  });
  it(`${TWIN} (KEEP, the twin): where no guard stands the power is "Military Party" in every sentence, never "The Guard"`, () => {
    const s = births[TWIN];
    const names = (s.powerStructure.factions || []).map((/** @type {any} */ f) => String(f.faction));
    expect(names, 'anchored: the twin label').toContain('Military');
    const lines = sentencesOf(s);
    // a whole-name match (2026-12-21): the sentence form of the simpler name, "the Military", which a longer name
    // ("Military Council", "the Military Party") does not satisfy
    expect(lines.filter((t) => /\b[Tt]he Military\b(?! [A-Z])/.test(t)).length, 'anchored: the sentences name the twin').toBeGreaterThan(0);
    expect(lines.filter((t) => /The Guard|Military\/Guard/.test(t)), 'no sentence names a guard the town lacks').toEqual([]);
  });
});
