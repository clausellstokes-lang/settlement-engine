/**
 * @vitest-environment jsdom
 *
 * tests/components/seatWordsOnce.test.jsx — COHERENCE-POWERS-5 (REVIEW-POWERS-2 at e86d069be, N5–N7; the chair's
 * ruling to the fifth seat): the words the seat's rows print, read on the rendered page.
 *
 * N5 — the DM block counts no rulers. It had a title over them that did not agree with its names (the review: "The ruling
 * three of Household Council / Head · Philippos Bryennios" and nothing else; the census row 16a); since 2026-12-25 the list
 * of the powers alone says who the first three are (the owner's words: each fact once), so no such title stands, and a ruler
 * stands in the block only under the criminals they answer to, once, with their place in the ruling power.
 *
 * N6 — the holder's own house's Connection row names the office the holder holds, as the seat row does (the review:
 * "Connection: Headman Cosij Chan" on the Fishing community, "Elder Cosij Chan, the boat-headman" two rows down).
 *
 * N7 — the seat row never doubles an office word ("the boat-headman and Headman", "the priest and Elder Priest"); and the
 * keeper of an empty seat has one title on the tab: where the DM block names the keeper, it gives them the seat row's
 * caretaker form and no second word for the office ("Acting Household Elder Asuka Yang … keeps the seat meanwhile" beside
 * "Steward · Asuka Yang").
 *
 * Births through birthConfig with the census's dials (DEFAULT_CONFIG and the browser's random dials, the review's own
 * seeds); the Power tab rendered as the DM reads it.
 */
import { beforeAll, afterEach, describe, expect, it } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import PowerTab from '../../src/components/new/tabs/PowerTab.jsx';
import InstitutionsTab from '../../src/components/new/tabs/InstitutionsTab.jsx';
import { rulingChainOf } from '../../src/domain/dossier/powerStrata.js';
import { dmPowerViewOf } from '../../src/domain/people/patronage.js';
import { keeperPlace, patronPlace } from '../../src/data/people/dmPowerLines.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { officeAsHeld } from '../../src/data/officeHolderForms.js'; // CULTURE-TRUE 127 (127-33): the one print door

afterEach(cleanup);

const DIALS = Object.freeze({
  tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat',
  nearbyResourcesRandom: true, selectedStressesRandom: true, _randomizePriorities: true,
  magicExists: true, contentProfile: 'grounded',
});
const TIERS = Object.freeze(['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis']);
const CRISES = Object.freeze(['under_siege', 'famine', 'occupied', 'politically_fractured', 'indebted', 'recently_betrayed',
  'infiltrated', 'plague_onset', 'succession_void', 'monster_pressure', 'insurgency', 'religious_conversion',
  'slave_revolt', 'wartime', 'mass_migration']);

/** The census's cfgFor (docs/chair/2026-11-12/probes/SECOND-WAVE-CENSUS/births.mjs), so a review town is the review's. */
function born(seed) {
  let m = seed.match(/^r2r-(\w+)-(\d+)$/);
  const cfg = m
    ? birthConfig({ ...DEFAULT_CONFIG, ...DIALS, settType: m[1] })
    : (m = seed.match(/^r2s-(\w+)-(thorp|hamlet|village|town|city|metropolis)-(\d+)$/))
      && birthConfig({ ...DEFAULT_CONFIG, ...DIALS, selectedStresses: [m[1]], selectedStressesRandom: false, settType: m[2] });
  if (!cfg) throw new Error(seed);
  return generateSettlementPipeline(cfg, null, { seed, customContent: {} });
}

/** The Power tab as the DM reads it. @param {any} s */
const powerTab = (s) => render(<PowerTab powerStructure={s.powerStructure} settlement={s} narrativeNote={null} />).container;

/** A title that counts the rulers, or says who leads them: the list of the powers says it, the block does not. */
const COUNTS_RULERS = /The ruling (?:three|two) of |Who leads |No one stands at the head of /;
/** What the block says of one person beneath the criminals they answer to. @param {Element} panel @param {string} name @returns {string[]} */
const rowsNaming = (panel, name) => [...panel.querySelectorAll('[data-testid="dm-answers-group"] p')].map((r) => (r.textContent || '').trim()).filter((t) => t.startsWith(name));

/** N5's misses on one rendered tab, and how many captured rulers it read. @param {any} s @param {string} key @param {{ rulers: number }} read */
function n5MissesOf(s, key, read) {
  const panel = powerTab(s).querySelector('[data-testid="who-runs-this-town"]');
  cleanup();
  const view = dmPowerViewOf(s);
  if (!panel || !view) return !panel && !view ? [] : [`${key}: the block ${panel ? 'stands without' : 'is missing beside'} its view`];
  const out = COUNTS_RULERS.test(panel.textContent || '') ? [`${key}: the block counts its rulers`] : [];
  for (const f of view.rulingThree) {
    const rows = rowsNaming(panel, f.name);
    if (!f.answersTo) { if (rows.length && !view.answers.some((g) => g.handlers.some((h) => h.id === f.id))) out.push(`${key}: ${f.name}, who answers to nobody, stands under the criminals`); continue; }
    read.rulers += 1;
    const place = f.rank === 'steward' ? keeperPlace(view.ruler) : patronPlace(f.rank, view.ruler);
    if (rows.length !== 1 || !rows[0].includes(`, ${place}`)) out.push(`${key}: ${f.name} (${place}) reads ${JSON.stringify(rows)}`);
  }
  return out;
}

/** N6's misses on one rendered Institutions tab: every Connection row naming the holder opens on the office held. */
function n6MissesOf(s, key) {
  const name = rulingChainOf(s).npc?.name;
  const holder = name ? (s.npcs || []).find((c) => c.name === name) : null;
  // CULTURE-TRUE 127 (127-33): the office as the page prints it, through the one print door (her stored title's form), never a
  // second reading of the stored word
  // 127-35: an office is a role that is neither the title nor the house's face (cardPowers.js :: cardOfficeOf's pair): a 127 face's
  // role is its face word beside a minted title, and holds no office
  const office = holder && holder.institution?.kind === 'house' && holder.role !== holder.title && holder.role !== holder.institution?.title ? officeAsHeld(holder) : null;
  if (!office) return [];
  const c = render(<InstitutionsTab settlement={s} />).container;
  const rows = [...c.querySelectorAll('[data-testid="institution-face"]')].map((r) => r.textContent || '').filter((t) => new RegExp(`(?<!\\p{L})${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?!\\p{L})`, 'u').test(t)); // RE-AIMED 2026-12-21 by NAMES WIRE 3 (the owner's order to quadruple the pools): the holder's WHOLE name (was a part of a word too: "Teicuh" in another person's "Teicuhton")
  cleanup();
  return rows.filter((t) => !t.startsWith(`Connection: ${office} ${name}`)).map((t) => `${key}: "${t}" (the seat: ${office})`);
}

/** N7's doubled word: the house title's last word is the office's last word. @param {string} words "the T and O" */
const doubled = (words) => {
  const m = String(words).match(/^(the .+?) and (.+)$/);
  return !!m && m[1].toLowerCase().split(/[\s-]+/).pop() === m[2].toLowerCase().split(/\s+/).pop();
};
/** N7's misses on one rendered Power tab: the seat row the page prints. */
function n7MissesOf(s, key) {
  const npc = rulingChainOf(s).npc;
  if (!npc) return [];
  const text = powerTab(s).textContent || '';
  cleanup();
  const out = [];
  if (!text.includes(`${npc.name}, ${npc.role}`)) out.push(`${key}: the seat row does not print "${npc.name}, ${npc.role}"`);
  if (doubled(npc.role)) out.push(`${key}: the seat row doubles an office word: "${npc.name}, ${npc.role}"`);
  return out;
}

/**
 * N7's keeper: where the DM block names the keeper (they answer to criminals), it gives them the words the seat row prints before
 * their name, and no other word for the office. @param {any} s @param {string} key @param {{ keepers: number }} read
 */
function keeperMissesOf(s, key, read) {
  const line = rulingChainOf(s).absence?.line || '';
  const m = line.match(/(?:\.|^) ?([^.]*?) keeps the seat meanwhile\.$/);
  const keeper = dmPowerViewOf(s)?.rulingThree.find((f) => f.rank === 'steward');
  if (!m || !keeper) return [];
  const panel = powerTab(s).querySelector('[data-testid="who-runs-this-town"]');
  cleanup();
  const rows = panel ? rowsNaming(panel, keeper.name) : [];
  if (!keeper.answersTo) return rows.length ? [`${key}: the keeper answers to nobody, and stands under the criminals: "${rows[0]}"`] : [];
  read.keepers += 1;
  const form = m[1].slice(0, m[1].length - keeper.name.length).trim();
  if (rows.length !== 1) return [`${key}: ${rows.length} rows name the keeper of "${m[1]}"`];
  return form && rows[0].startsWith(`${keeper.name}, ${form}, who keeps `) && !/steward of/i.test(rows[0]) ? [] : [`${key}: the DM block says "${rows[0]}", the seat row "${m[1]}"`];
}

describe('COHERENCE-POWERS-5 — the seat\'s words on the page (REVIEW-POWERS-2 N5–N7)', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); }, 60_000);

  it('N5: the review\'s town — no title counts its rulers', () => {
    expect(n5MissesOf(born('r2s-famine-thorp-0'), 'r2s-famine-thorp-0', { rulers: 0 })).toEqual([]);
  }, 120_000);

  it('N5: at every size, random and under every crisis — no title counts the rulers; one who answers to criminals stands under them once, with their place', () => {
    const misses = []; const read = { rulers: 0 };
    for (const t of TIERS) {
      for (let i = 0; i < 4; i++) misses.push(...n5MissesOf(born(`r2r-${t}-${i}`), `r2r-${t}-${i}`, read));
      for (const x of CRISES) misses.push(...n5MissesOf(born(`r2s-${x}-${t}-0`), `r2s-${x}-${t}-0`, read));
    }
    expect(misses).toEqual([]);
    expect(read.rulers, 'some of these rulers answer to criminals').toBeGreaterThan(5);
  }, 900_000);

  it('N6: the review\'s town — the holder\'s own house names the office held, not another office word', () => {
    expect(n6MissesOf(born('r2r-thorp-0'), 'r2r-thorp-0')).toEqual([]);
  }, 120_000);

  it('N6: at every size, random and under every crisis — every Connection row naming the holder opens on the office held', () => {
    const misses = [];
    for (const t of TIERS) {
      for (let i = 0; i < 4; i++) misses.push(...n6MissesOf(born(`r2r-${t}-${i}`), `r2r-${t}-${i}`));
      for (const x of CRISES) misses.push(...n6MissesOf(born(`r2s-${x}-${t}-0`), `r2s-${x}-${t}-0`));
    }
    expect(misses).toEqual([]);
  }, 900_000);

  it('N7: the review\'s towns — the seat row prints each office word once', () => {
    const misses = [];
    for (const seed of ['r2r-hamlet-1', 'r2r-hamlet-13', 'r2r-hamlet-4']) misses.push(...n7MissesOf(born(seed), seed));
    expect(misses).toEqual([]);
  }, 120_000);

  it('N7: at every size, random and under every crisis — the seat row never doubles an office word', () => {
    const misses = [];
    for (const t of TIERS) {
      for (let i = 0; i < 8; i++) misses.push(...n7MissesOf(born(`r2r-${t}-${i}`), `r2r-${t}-${i}`));
      for (const x of CRISES) misses.push(...n7MissesOf(born(`r2s-${x}-${t}-0`), `r2s-${x}-${t}-0`));
    }
    expect(misses).toEqual([]);
  }, 900_000);

  it('N7: the review\'s towns — the keeper of the empty seat has one title on the tab', () => {
    const misses = []; const read = { keepers: 0 };
    // the last three: keepers who answer to criminals, so the DM block names them
    for (const seed of ['r2s-succession_void-thorp-0', 'r2s-succession_void-town-0', 'r2r-village-56', 'r2s-succession_void-village-33', 'r2s-succession_void-city-10', 'r2s-succession_void-metropolis-42']) misses.push(...keeperMissesOf(born(seed), seed, read));
    expect(misses).toEqual([]);
    expect(read.keepers).toBeGreaterThan(0);
  }, 120_000);

  it('N7: every succession at every size — the DM block gives the keeper the seat row\'s caretaker form', () => {
    const misses = []; const read = { keepers: 0 };
    for (const t of TIERS) for (let i = 0; i < 12; i++) misses.push(...keeperMissesOf(born(`r2s-succession_void-${t}-${i}`), `r2s-succession_void-${t}-${i}`, read));
    expect(misses).toEqual([]);
    expect(read.keepers, 'one of these keepers answers to criminals').toBeGreaterThan(0);
  }, 900_000);
});
