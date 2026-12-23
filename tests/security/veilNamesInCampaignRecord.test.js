/**
 * tests/security/veilNamesInCampaignRecord.test.js — A PLAYERS' RECORD AT REST NAMES NO HOUSE ITS PAGE HIDES AND NO POWER
 * STAMPED HIDDEN, WHATEVER WROTE THE STRING.
 *
 * The record scanned is the players' record at rest AS SERVED (SERVER-VEIL, unit 1): the owner's record and its
 * campaign's event log are written to the migration chain under PGlite and read back AS ANON through the gallery's
 * own read (`get_gallery_dossier`: the record through the public sanitizer, the log through the public chronicle
 * projection), then cut by the client's door at rest (`lib/gallery.js :: atRestDossier`: the public projection, then
 * the resting share veil, then the chronicle's veil), as every road to a players' page cuts it
 * (`servedRecordPglite.js`). WHOLE: the settlement and the chronicle the page reads beside it, every string of every
 * entry. The towns are not as
 * born: each is a campaign that has RUN — the product's own events applied as the product applies them
 * (`domain/events/applyEvent.js`, as tests/security/ledgerLeakChronicle.test.js applies them: each house the page hides
 * harmed, each hidden power struck, then a riot, a plague and a raid), then a year of the product's own campaign ticks
 * (`domain/worldPulse :: simulateCampaignWorldPulse`, committed). So the record holds text the campaign wrote, beside
 * the text the birth wrote, and the scan does not ask which wrote it.
 *
 * THE SCAN walks EVERY string at every depth. H is the names of the things hidden on any member of the campaign: a
 * house the veil hid whole (a house of the public projection the page at rest does not list) and a power stamped hidden,
 * each in EVERY FORM the product can print for it, taken from the product's own functions: its stored name, its display
 * name and its label (`domain/display/institutionDisplayName.js`, `domain/factionRefs.js`), and the label the event
 * registry prints for its target id (`domain/events/registry.js`'s own narration); whole words. A house's form is matched
 * exactly; a hidden POWER's form in ANY LETTER CASE. S is the same forms of what the member's own record at rest holds as
 * SHOWN, read from structure (a house row, a power row), never from a free-text string. In the member's own record (the
 * settlement) a string holding a name of H that is in S goes to a LISTED set, pinned by names and count (LISTED below),
 * unless it ALSO names another member town of the campaign (NAME PER PLACE): then it is a fault; a name of H not in S is
 * a fault. Anywhere else in what the page is served (the chronicle), any name of H is a fault.
 *
 * CONTROLS, so no arm is vacuous: each campaign's birth hides at least one house and at least one power; the owner's
 * record at the campaign's end names each of them; the campaign wrote strings the birth's record did not hold; the
 * scan, over a record of the same town that is clean, finds a hidden house's name planted in one free-text string; and a
 * namesake one member hides and another shows is listed on the member that shows it, and is a fault once that member
 * stamps it hidden too.
 *
 * CONSTRUCTED, beside the campaigns: a hand-built town whose chronicle holds a line naming its power stamped hidden.
 *
 * THE CAMPAIGNS (seeded searches, recorded): one birth per tier, settType and seed as listed in CAMPAIGNS, each
 * `birthConfig({ ...DEFAULT_CONFIG, settType, priorityCriminal: 80, selectedStressesRandom: false,
 * selectedStresses: ['infiltrated'] })`.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { chainDb } from './migrationChainPglite.js';
import { atRestOfRoad, servedRoads } from './servedRecordPglite.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { applyEvent } from '../../src/domain/events/applyEvent.js';
import { buildTargetOptions, institutionTargets } from '../../src/domain/events/targetRosters.js';
import { simulateCampaignWorldPulse } from '../../src/domain/worldPulse/index.js';
import { ensureRegionalGraph } from '../../src/domain/region/index.js';
import { institutionDisplayName, institutionHouseLabel } from '../../src/domain/display/institutionDisplayName.js';
import { factionDisplayNameOf } from '../../src/domain/factionRefs.js';
import { EVENT_REGISTRY } from '../../src/domain/events/registry.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget — never tune to a measured boot (see pgliteHookTimeoutRatchet.test.js)
const NOW = '2026-01-01T00:00:00.000Z';
const TICKS = 12;
/** The LISTED set per campaign (a name of H that the member shows, in its own record), pinned by names and count. */
const LISTED = Object.freeze({ village: [], town: [], city: [], metropolis: [] });
const json = (v) => JSON.parse(JSON.stringify(v));

/** One birth per tier; each hides at least one house and one power at rest (asserted below). */
const CAMPAIGNS = Object.freeze([
  { settType: 'village', seed: 'veil-scan-village-0' },
  { settType: 'town', seed: 'veil-scan-town-18' },
  // RE-KEYED 2026-12-23 from veil-scan-city, which stamps no hidden power under the older law now (3d53e4737e, what stands where): the lowest veil-scan-city-# that does
  { settType: 'city', seed: 'veil-scan-city-10' },
  { settType: 'metropolis', seed: 'veil-scan-metropolis' },
]);

/** The chain's readers (`servedRecordPglite.js :: servedRoads`), booted once below. @type {any} */
let W = null;
/**
 * What the page at rest is served of a saved settlement and its chronicle: the gallery's read as anon, cut by the door. With a chronicle, a shared
 * map's member. RE-AIMED (CHRONICLE 1, D; the owner's word of 2026-12-23, "Chronicles does not show in shared"): was the gallery's read, which serves no
 * chronicle now; the member's is the one read that still does, by the same two passes and the same door.
 */
const served = async (s, chronicle = []) => (chronicle.length ? atRestOfRoad('member', (await W.roads(s, chronicle)).member) : W.atRest(s));
/** The players' record at rest of a saved settlement, as served. */
const atRest = async (s) => (await served(s)).settlement;

/** Every string of a value at every depth, with the kind of field that carries it (array positions collapsed). */
function stringsOf(v, kind = '', out = []) {
  if (typeof v === 'string') out.push({ kind, text: v });
  else if (Array.isArray(v)) for (const x of v) stringsOf(x, `${kind}[]`, out);
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) stringsOf(x, kind ? `${kind}.${k}` : k, out);
  return out;
}

/** The houses the page at rest hides whole, and the powers the owner's record stamps hidden. */
async function hiddenOf(s) {
  const shown = new Set(((await atRest(s)).institutions || []).map((h) => h?.name));
  const houses = (toPublicSafe(s).institutions || []).map((h) => h?.name).filter((n) => typeof n === 'string' && n.trim() && !shown.has(n));
  const powers = (s.powerStructure?.factions || []).filter((f) => f && f.hidden === true && typeof f.faction === 'string' && f.faction.trim()).map((f) => f.faction);
  return { houses: [...new Set(houses)], powers: [...new Set(powers)] };
}

/** The label the event registry prints for a target id: its own narration of a target, the sentence's frame removed. */
const ADD_FRAME = /^A new (.*) was established\.$/;
const registryLabelOf = (targetId) => ADD_FRAME.exec(EVENT_REGISTRY.ADD_INSTITUTION.narrate({ type: 'ADD_INSTITUTION', targetId }))?.[1] ?? '';
const formsList = (xs) => [...new Set(xs.filter((n) => typeof n === 'string' && n.trim()))];
/** Every form the product prints for a house row: its stored name, its display name, its label, its registry label. */
const houseFormsOf = (h) => formsList([h?.name, institutionDisplayName(h), institutionHouseLabel(h), registryLabelOf(h?.id || h?.name)]);
/** Every form the product prints for a power row: its stored name, its display name, its registry label. */
const powerFormsOf = (f) => formsList([f?.faction, factionDisplayNameOf(f), registryLabelOf(f?.id || f?.faction || f?.name)]);

/** H in every printed form: the forms of each house the page at rest hides and of each power stamped hidden. */
async function hiddenFormsOf(s) {
  const hidden = await hiddenOf(s);
  const houses = (toPublicSafe(s).institutions || []).filter((h) => hidden.houses.includes(h?.name)).flatMap(houseFormsOf);
  const powers = (s.powerStructure?.factions || []).filter((f) => f && f.hidden === true && hidden.powers.includes(f.faction)).flatMap(powerFormsOf);
  return { houses: formsList([...hidden.houses, ...houses]), powers: formsList([...hidden.powers, ...powers]) };
}

/** S: every printed form of what a member's record at rest holds as SHOWN, from structure only (its house rows, its power rows). */
function shownNamesOf(rec) {
  return new Set([...(rec?.institutions || []).flatMap(houseFormsOf), ...(rec?.powerStructure?.factions || []).flatMap(powerFormsOf)]);
}

/** The number of rows (records in a list) at each collapsed path of a value. */
function rowsOf(v, kind = '', out = {}) {
  if (Array.isArray(v)) for (const x of v) { if (x && typeof x === 'object' && !Array.isArray(x)) out[`${kind}[]`] = (out[`${kind}[]`] || 0) + 1; rowsOf(x, `${kind}[]`, out); }
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) rowsOf(x, kind ? `${kind}.${k}` : k, out);
  return out;
}

const escape = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** A whole-word, exact-name matcher (no letter or digit on either side). */
const wordsOf = (name) => new RegExp(`(?<![\\p{L}\\p{N}])${escape(name)}(?![\\p{L}\\p{N}])`, 'gu');
/** The same, in any letter case (a hidden power's name). */
const anyCaseOf = (name) => new RegExp(`(?<![\\p{L}\\p{N}])${escape(name)}(?![\\p{L}\\p{N}])`, 'giu');

/**
 * The scan of what the page is served (`atRestDossier`'s output, whole). `named`: the faults; `listed`: a name of H that
 * is in S, in the member's own record, in a string that names no other member town of the campaign (`otherTowns`).
 */
function scan(dossier, hidden, otherTowns = []) {
  const H = [...hidden.houses.map((name) => [name, wordsOf]), ...hidden.powers.map((name) => [name, anyCaseOf])];
  const S = shownNamesOf(dossier?.settlement);
  const faults = [];
  const listed = [];
  for (const { kind, text } of stringsOf(dossier)) {
    const own = kind === 'settlement' || kind.startsWith('settlement.');
    for (const [name, matcher] of H) {
      if (!matcher(name).test(text)) continue;
      const elsewhere = otherTowns.some((town) => wordsOf(town).test(text));
      (own && S.has(name) && !elsewhere ? listed : faults).push(`${kind} :: ${name} :: ${text}`);
    }
  }
  return { named: faults, listed };
}

/** The campaign: the product's events, then a year of the product's ticks. */
function runCampaign(s0, hidden) {
  let live = s0;
  let applied = 0;
  const log = [];
  const event = (type, targetId, payload = {}) => {
    const r = applyEvent({ settlement: live, systemState: null, event: { id: `${type}-${applied}`, type, targetId, payload, cause: 'world_event' }, now: NOW });
    if (r.veto) return;
    live = json(r.nextSettlement);
    log.push({ id: `e${applied}`, ...json(r.logEntry) });
    applied += 1;
  };
  const houses = institutionTargets(live);
  const powers = buildTargetOptions(live, 'factions');
  for (const name of hidden.houses) {
    const id = houses.find((o) => o.name === name)?.id || name;
    event('DAMAGE_INSTITUTION', id);
    event('IMPAIR_INSTITUTION', id);
  }
  for (const name of hidden.powers) {
    const id = powers.find((o) => o.name === name)?.id || name;
    event('IMPAIR_FACTION', id, { severity: 0.6 });
    event('EXPOSE_CORRUPTION', id);
    event('KILL_LEADER', id);
  }
  event('STARTED_RIOT', '');
  event('PLAGUE', '');
  event('RAID_OR_MONSTER_ATTACK', '');
  let campaign = {
    id: 'veil-scan', name: 'Veil scan', settlementIds: ['home'],
    worldState: { rngSeed: s0.name, tick: 1, simulationRules: { infoMode: 'full' }, calendar: { elapsedWeeks: 30 } },
    regionalGraph: ensureRegionalGraph({ updatedAt: NOW, edges: [] }, { now: NOW }),
    wizardNews: { currentTick: 1, entries: [] },
  };
  let save = { id: 'home', name: live.name, phase: 'canon', settlement: live, campaignState: { phase: 'canon', eventLog: [], locks: {} } };
  let ticked = 0;
  for (let t = 0; t < TICKS; t++) {
    const r = simulateCampaignWorldPulse({ campaign, saves: [save], interval: 'one_month', now: NOW, commit: true });
    const update = (r.settlementUpdates || []).find((u) => String(u.saveId) === 'home');
    if (update) { save = { ...save, settlement: json(update.settlement) }; ticked += 1; }
    campaign = { ...campaign, worldState: r.worldState, regionalGraph: r.regionalGraph || campaign.regionalGraph };
  }
  return { owner: save.settlement, applied, ticked, log };
}

/** @type {Record<string, any>} */
const RUN = {};
/** Per campaign, the sentences naming a house the page hides that its twin made neutral (NOT VACUOUS across the four, below). */
const HELD = {};
beforeAll(async () => { W = await servedRoads((await chainDb()).db); }, PGLITE_BOOT_TIMEOUT_MS);
beforeAll(async () => {
  await loadGenerationLawPayloads();
  for (const { settType, seed } of CAMPAIGNS) {
    // the older law: a settlement saved under it may hold a hidden power of the forge's own; one of today holds none
    const born = json(generateSettlementPipeline({ ...birthConfig({ ...DEFAULT_CONFIG, settType, priorityCriminal: 80, selectedStressesRandom: false, selectedStresses: ['infiltrated'] }), _seatLawVersion: 2 }, null, { seed, customContent: {} }));
    const hidden = await hiddenOf(born);
    const run = runCampaign(born, hidden);
    RUN[settType] = { born, hidden, ...run, record: await atRest(run.owner), bornRecord: await atRest(born), dossier: await served(run.owner, run.log), hiddenAtEnd: await hiddenOf(run.owner), formsAtEnd: await hiddenFormsOf(run.owner) };
  }
}, 600000);

describe('a players\' record at rest names no house its page hides and no power stamped hidden, whatever wrote the string', () => {
  for (const { settType, seed } of CAMPAIGNS) {
    describe(`${settType} (${seed}), a campaign that has run`, () => {
      it('NOT VACUOUS: the page hides a house and a power, the owner\'s record names each, and the campaign wrote strings the birth did not', () => {
        const r = RUN[settType];
        expect(r.hidden.houses.length, 'a house the page at rest hides').toBeGreaterThan(0);
        expect(r.hidden.powers.length, 'a power stamped hidden').toBeGreaterThan(0);
        const today = json(generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType, priorityCriminal: 80, selectedStressesRandom: false, selectedStresses: ['infiltrated'] }), null, { seed, customContent: {} }));
        expect(today.powerStructure.factions.filter((f) => f.hidden), 'a settlement of today holds no hidden power').toEqual([]);
        expect(r.applied, 'the product applied the campaign\'s events').toBeGreaterThanOrEqual(2 * r.hidden.houses.length + 3);
        expect(r.ticked, 'every tick wrote the town').toBe(TICKS);
        const owner = stringsOf(r.owner).map((x) => x.text);
        for (const name of [...r.hiddenAtEnd.houses, ...r.hiddenAtEnd.powers]) {
          expect(owner.some((t) => wordsOf(name).test(t)), `the owner's record names ${name}`).toBe(true);
        }
        const before = new Set(stringsOf(r.bornRecord).map((x) => x.text));
        expect(stringsOf(r.record).filter((x) => !before.has(x.text)).length, 'strings the campaign wrote').toBeGreaterThan(0);
        expect(stringsOf(r.record).length).toBeGreaterThan(500);
      });
      it('HOUSES: no string of the players\' record at rest names a house its page hides, and every row that held one stays', async () => {
        const r = RUN[settType];
        const { named, listed } = scan(r.dossier, { houses: r.formsAtEnd.houses, powers: [] });
        expect(listed, 'the LISTED set (pinned by names and count)').toEqual(LISTED[settType]);
        expect(named).toEqual([]);
        // the row that held a withheld string stays: the owner's record with every sentence naming such a house made neutral
        // (the twin) is served with the same rows, list for list, as the record at rest
        const neutral = (v) => {
          if (typeof v === 'string') return r.formsAtEnd.houses.some((h) => v !== h && wordsOf(h).test(v)) ? 'a neutral sentence' : v;
          if (Array.isArray(v)) return v.map(neutral);
          return v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, neutral(x)])) : v;
        };
        const twin = await atRest(neutral(r.owner));
        HELD[settType] = stringsOf(twin).filter((x) => x.text === 'a neutral sentence').length;
        expect(rowsOf(r.record), 'the rows of the record at rest, list for list').toEqual(rowsOf(twin));
      });
      it('every string of the players\' record at rest is free of every hidden name', () => {
        const r = RUN[settType];
        expect(r.dossier.chronicle.length, 'the page is served the campaign\'s chronicle').toBeGreaterThan(0);
        const { named, listed } = scan(r.dossier, r.formsAtEnd);
        expect(listed, 'the LISTED set (pinned by names and count)').toEqual(LISTED[settType]);
        expect(named).toEqual([]);
      });
    });
  }
  it('NOT VACUOUS: across the four campaigns, the record at rest would have held sentences naming a house its page hides', () => {
    expect(Object.keys(HELD).sort(), 'every campaign\'s HOUSES arm ran').toEqual(CAMPAIGNS.map((c) => c.settType).sort());
    expect(Object.values(HELD).reduce((a, b) => a + b, 0)).toBeGreaterThan(0);
  });
  it('CONTROL: over a clean record of the same town, the scan finds a hidden house\'s name planted in one free-text string', async () => {
    const r = RUN.town;
    const clean = json(await served(r.born));
    expect(scan(clean, r.hidden).named, 'the birth\'s record at rest is clean').toEqual([]);
    const planted = json(clean);
    const target = stringsOf(planted).find((x) => /\s/.test(x.text) && x.text.length > 40);
    expect(target, 'a free-text string').toBeTruthy();
    const plant = (v) => {
      if (Array.isArray(v)) return v.map(plant);
      if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, plant(x)]));
      return v === target.text ? `${v} The ${r.hidden.houses[0]} keeps its books here.` : v;
    };
    expect(scan(plant(planted), r.hidden).named.length).toBeGreaterThan(0);
  });
  it('CONTROL: a namesake one member hides and another shows is listed on the member that shows it, and is a fault once that member stamps it hidden', async () => {
    const hider = { name: 'Quayside', tier: 'town', institutions: [{ name: 'Smuggling network', category: 'criminal', catalogId: 'inst.smuggling_network' }] };
    const H = await hiddenOf(hider);
    expect(H.houses, 'the first member hides the house').toEqual(['Smuggling network']);
    const shower = (stamped) => ({
      name: 'Ferrywater', tier: 'town',
      institutions: [stamped ? { name: 'Smuggling network', category: 'criminal', catalogId: 'inst.smuggling_network' } : { name: 'Smuggling network', category: 'economy' }, { name: 'Harbour mill', category: 'economy' }],
      powerStructure: { factions: [{ faction: 'Town Council', category: 'civic', power: 50, isGoverning: true, desc: 'The council meets above the Smuggling network.' }] },
    });
    const open = scan(await served(shower(false)), H);
    expect(open.named, 'shown on this member: no fault').toEqual([]);
    expect(open.listed.length, 'shown on this member: listed').toBeGreaterThan(0);
    const both = { houses: [...H.houses, ...(await hiddenOf(shower(true))).houses], powers: [] };
    const stampedServed = json(await served(shower(true)));
    expect(scan(stampedServed, both).named, 'stamped hidden on this member too: the veil withholds the string').toEqual([]);
    // the scan's reading of the same string, put back on the member that now hides the house: a fault
    const planted = json(stampedServed);
    planted.settlement.powerStructure.factions[0].desc = 'The council meets above the Smuggling network.';
    expect(scan(planted, both).named.length, 'stamped hidden on this member too: a fault').toBeGreaterThan(0);
  });
  it('CONTROL, NAME PER PLACE: a string listed on the member that shows the name is a fault once it also names another member town', async () => {
    const H = await hiddenOf({ name: 'Quayside', tier: 'town', institutions: [{ name: 'Smuggling network', category: 'criminal', catalogId: 'inst.smuggling_network' }] });
    const shower = (desc) => ({
      name: 'Ferrywater', tier: 'town',
      institutions: [{ name: 'Smuggling network', category: 'economy' }, { name: 'Harbour mill', category: 'economy' }],
      powerStructure: { factions: [{ faction: 'Town Council', category: 'civic', power: 50, isGoverning: true, desc }] },
    });
    const here = scan(await served(shower('The council meets above the Smuggling network.')), H, ['Quayside']);
    expect(here.named, 'it names this member\'s own house alone: no fault').toEqual([]);
    expect(here.listed, 'the house row\'s own name and the sentence: listed').toEqual([
      'settlement.institutions[].name :: Smuggling network :: Smuggling network',
      'settlement.powerStructure.factions[].desc :: Smuggling network :: The council meets above the Smuggling network.',
    ]);
    const there = scan(await served(shower('The council meets above the Smuggling network of Quayside.')), H, ['Quayside']);
    expect(there.listed, 'the house row\'s own name stays listed').toEqual(['settlement.institutions[].name :: Smuggling network :: Smuggling network']);
    expect(there.named).toEqual(['settlement.powerStructure.factions[].desc :: Smuggling network :: The council meets above the Smuggling network of Quayside.']);
  });
  it('CONTROL, EVERY PRINTED FORM: a hidden house\'s display name and its registry label, and a hidden power\'s name in another letter case, are found', async () => {
    const town = {
      name: 'Quayside', tier: 'town',
      institutions: [{ id: 'inst.back_room', name: 'Multiple criminal factions', category: 'criminal' }, { name: 'Harbour mill', category: 'economy' }],
      powerStructure: { factions: [{ faction: 'Town Council', category: 'civic', power: 50, isGoverning: true }, { faction: 'The Quiet Hand', category: 'other', power: 15, hidden: true }] },
    };
    const forms = await hiddenFormsOf(town);
    expect(forms.houses, 'the stored name, the display name and the registry label').toEqual(['Multiple criminal factions', 'Rival gangs', 'Back room']);
    const clean = json(await served(town));
    expect(scan(clean, forms).named, 'the record at rest of the town is clean').toEqual([]);
    for (const plant of ['The Rival gangs keep their books here.', 'The Back room keeps its books here.', 'the quiet hand keeps its books here.']) {
      const planted = json(clean);
      planted.settlement.history = { ...(planted.settlement.history || {}), historicalCharacter: plant };
      expect(scan(planted, forms).named, plant).toHaveLength(1);
    }
  });
});

describe('CONSTRUCTED: the chronicle the page is served names no power stamped hidden', () => {
  it('a hand-built town whose chronicle names its power stamped hidden and a house its page hides', async () => {
    const town = {
      name: 'Quayside', tier: 'town',
      institutions: [{ name: 'Smuggling network', category: 'criminal', catalogId: 'inst.smuggling_network' }, { name: 'Harbour mill', category: 'economy' }],
      powerStructure: { factions: [{ faction: 'Town Council', category: 'civic', power: 50, isGoverning: true }, { faction: 'The Quiet Hand', category: 'other', power: 15, hidden: true, desc: 'Its presence is not known.' }] },
    };
    const hidden = await hiddenOf(town);
    expect(hidden).toEqual({ houses: ['Smuggling network'], powers: ['The Quiet Hand'] });
    const chronicle = [
      { id: 'c1', appliedAt: NOW, narrativeSummary: 'The Smuggling network was damaged.' },
      { id: 'c2', appliedAt: NOW, narrativeSummary: 'The Quiet Hand lost standing.' },
      { id: 'c3', appliedAt: NOW, narrativeSummary: 'The Harbour mill was damaged.' },
    ];
    const d = await served(town, chronicle);
    expect(d.chronicle.map((e) => e.narrativeSummary), 'the control line is served').toContain('The Harbour mill was damaged.');
    expect(scan(d, hidden).named).toEqual([]);
  });
});

describe('CONSTRUCTED: a string naming a house the page hides is withheld whole, in every form the product prints for it', () => {
  /** A hand-built town hiding two houses whole; `shown` names the house it shows. */
  const quay = (shown) => ({
    name: 'Quayside', tier: 'town',
    institutions: [{ id: 'inst.back_room', name: 'Multiple criminal factions', category: 'criminal' }, { name: 'Fence (word of mouth)', category: 'criminal' }, { name: shown, category: 'economy' }],
    powerStructure: { factions: [
      { faction: 'Town Council', category: 'civic', power: 40, isGoverning: true, desc: 'The council fears the Multiple criminal factions.' },
      { faction: 'Dock Guild', category: 'economy', power: 30, desc: 'The Rival gangs tax the docks.' },
      { faction: 'Ferry Ward', category: 'civic', power: 20, desc: 'The Back room keeps the ferry tolls.' },
      { faction: 'Net Makers', category: 'economy', power: 5, desc: 'A Fence buys their stolen nets.' },
      { faction: 'Harbour Watch', category: 'civic', power: 5, desc: 'The Fences of the old quay are mended.' },
    ] },
    history: { historicalEvents: [{ type: 'economic', name: 'The Toll War', description: 'Tolls doubled.', yearsAgo: 5, severity: 'major', lastingEffects: ['Harbour tolls doubled', 'The Rival gangs still collect'] }] },
  });
  const descOf = (rec) => Object.fromEntries((rec.powerStructure?.factions || []).map((f) => [f.faction, f.desc]));
  it('the stored name, the display name, the label and the registry label: each sentence is withheld whole, its row stays', async () => {
    const town = quay('Harbour mill');
    expect((await hiddenOf(town)).houses, 'the page hides both houses').toEqual(['Multiple criminal factions', 'Fence (word of mouth)']);
    const rec = (await served(town)).settlement;
    expect(descOf(rec), 'every row stays; each sentence naming a hidden house is absent; a word that only begins with a form stays').toEqual({ 'Town Council': undefined, 'Dock Guild': undefined, 'Ferry Ward': undefined, 'Net Makers': undefined, 'Harbour Watch': 'The Fences of the old quay are mended.' });
    expect(rec.history.historicalEvents[0].lastingEffects, 'a list keeps its other entries').toEqual(['Harbour tolls doubled']);
    expect(scan(await served(town), await hiddenFormsOf(town)).named).toEqual([]);
  });
  it('a form a shown house also carries is the page\'s own: its sentences stay', async () => {
    const rec = (await served(quay('Rival gangs'))).settlement;
    expect(descOf(rec)).toEqual({ 'Town Council': undefined, 'Dock Guild': 'The Rival gangs tax the docks.', 'Ferry Ward': undefined, 'Net Makers': undefined, 'Harbour Watch': 'The Fences of the old quay are mended.' });
    expect(rec.history.historicalEvents[0].lastingEffects).toEqual(['Harbour tolls doubled', 'The Rival gangs still collect']);
  });
  /** SERVER-VEIL unit 5: a hidden house's name stands inside a shown house's own longer name. */
  const bazaar = (shown) => ({
    name: 'Quayside', tier: 'town',
    institutions: [{ name: 'Black market', category: 'criminal' }, { name: shown, category: 'economy' }, { name: 'Harbour mill', category: 'economy' }],
    powerStructure: { factions: [
      { faction: 'Town Council', category: 'civic', power: 40, isGoverning: true, desc: 'The council taxes the Black market bazaar.' },
      { faction: 'Dock Guild', category: 'economy', power: 30, desc: 'The Black market buys stolen nets.' },
      { faction: 'Ferry Ward', category: 'civic', power: 30, desc: 'The Black market bazaar and the Black market trade at night.' },
    ] },
  });
  it('A SHOWN HOUSE KEEPS ITS OWN NAME: a hidden name inside a shown house\'s longer name withholds nothing; on its own it is withheld', async () => {
    const town = bazaar('Black market bazaar');
    expect((await hiddenOf(town)).houses, 'the page hides the one house').toEqual(['Black market']);
    const rec = (await served(town)).settlement;
    expect(rec.institutions.map((h) => h.name), 'the shown house keeps its own name and its row').toEqual(['Black market bazaar', 'Harbour mill']);
    expect(descOf(rec), 'the shown house\'s name stays; a sentence that names the hidden house on its own is withheld whole').toEqual({
      'Town Council': 'The council taxes the Black market bazaar.', 'Dock Guild': undefined, 'Ferry Ward': undefined,
    });
    expect(scan(await served(town), await hiddenFormsOf(town)).named.filter((f) => !f.includes('Black market bazaar')), 'no string names the hidden house on its own').toEqual([]);
  });
  it('CONTROL: with no shown house of the longer name, every string naming the hidden house is withheld', async () => {
    const rec = (await served(bazaar('Fish market'))).settlement;
    expect(rec.institutions.map((h) => h.name)).toEqual(['Fish market', 'Harbour mill']);
    expect(descOf(rec)).toEqual({ 'Town Council': undefined, 'Dock Guild': undefined, 'Ferry Ward': undefined });
  });
  it('CONTROL: the same town with nothing hidden serves every sentence', async () => {
    const open = quay('Harbour mill');
    open.institutions = open.institutions.slice(2);
    const rec = (await served(open)).settlement;
    expect(descOf(rec)).toEqual(Object.fromEntries(open.powerStructure.factions.map((f) => [f.faction, f.desc])));
    expect(rec.history.historicalEvents[0].lastingEffects).toHaveLength(2);
  });
});

