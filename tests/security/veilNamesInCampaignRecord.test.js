/**
 * tests/security/veilNamesInCampaignRecord.test.js — A PLAYERS' RECORD AT REST NAMES NO HOUSE ITS PAGE HIDES AND NO POWER
 * STAMPED HIDDEN, WHATEVER WROTE THE STRING.
 *
 * The record scanned is the players' record at rest: the record the players' page at rest and the players' files are
 * cut from (`lib/gallery.js :: atRestDossier`: the public projection, then the resting share veil), WHOLE: the
 * settlement and the chronicle the gallery's page reads beside it (the campaign's own event log, through the veil's
 * chronicle pass), every string of every entry. The towns are not as
 * born: each is a campaign that has RUN — the product's own events applied as the product applies them
 * (`domain/events/applyEvent.js`, as tests/security/ledgerLeakChronicle.test.js applies them: each house the page hides
 * harmed, each hidden power struck, then a riot, a plague and a raid), then a year of the product's own campaign ticks
 * (`domain/worldPulse :: simulateCampaignWorldPulse`, committed). So the record holds text the campaign wrote, beside
 * the text the birth wrote, and the scan does not ask which wrote it.
 *
 * THE SCAN walks EVERY string at every depth. H is the names of the things hidden on any member of the campaign: a
 * house the veil hid whole (a house of the public projection the page at rest does not list) and a power stamped hidden
 * (its real name), each by its exact name, whole words. S is the exact names the member's own record at rest holds as
 * SHOWN, read from structure (a house row, a power row), never from a free-text string. In the member's own record (the
 * settlement) a string holding a name of H that is in S goes to a LISTED set, pinned by names and count (LISTED below);
 * a name of H not in S is a fault. Anywhere else in what the page is served (the chronicle), any name of H is a fault.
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
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { atRestDossier } from '../../src/lib/gallery.js';
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { applyEvent } from '../../src/domain/events/applyEvent.js';
import { buildTargetOptions, institutionTargets } from '../../src/domain/events/targetRosters.js';
import { simulateCampaignWorldPulse } from '../../src/domain/worldPulse/index.js';
import { ensureRegionalGraph } from '../../src/domain/region/index.js';

const NOW = '2026-01-01T00:00:00.000Z';
const TICKS = 12;
/** The LISTED set per campaign (a name of H that the member shows, in its own record), pinned by names and count. */
const LISTED = Object.freeze({ village: [], town: [], city: [], metropolis: [] });
const json = (v) => JSON.parse(JSON.stringify(v));

/** One birth per tier; each hides at least one house and one power at rest (asserted below). */
const CAMPAIGNS = Object.freeze([
  { settType: 'village', seed: 'veil-scan-village-0' },
  { settType: 'town', seed: 'veil-scan-town-18' },
  { settType: 'city', seed: 'veil-scan-city' },
  { settType: 'metropolis', seed: 'veil-scan-metropolis' },
]);

const rowOf = (s) => ({ id: 'veil-scan', public_slug: 'veil-scan', name: s.name, tier: s.tier, data: s });
/** The players' record at rest of a saved settlement. */
const atRest = (s) => atRestDossier(rowOf(s)).settlement;

/** Every string of a value at every depth, with the kind of field that carries it (array positions collapsed). */
function stringsOf(v, kind = '', out = []) {
  if (typeof v === 'string') out.push({ kind, text: v });
  else if (Array.isArray(v)) for (const x of v) stringsOf(x, `${kind}[]`, out);
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) stringsOf(x, kind ? `${kind}.${k}` : k, out);
  return out;
}

/** The houses the page at rest hides whole, and the powers the owner's record stamps hidden. */
function hiddenOf(s) {
  const shown = new Set((atRest(s).institutions || []).map((h) => h?.name));
  const houses = (toPublicSafe(s).institutions || []).map((h) => h?.name).filter((n) => typeof n === 'string' && n.trim() && !shown.has(n));
  const powers = (s.powerStructure?.factions || []).filter((f) => f && f.hidden === true && typeof f.faction === 'string' && f.faction.trim()).map((f) => f.faction);
  return { houses: [...new Set(houses)], powers: [...new Set(powers)] };
}

/** S: the exact names a member's record at rest holds as SHOWN, from structure only (its house rows, its power rows). */
function shownNamesOf(rec) {
  const names = [...(rec?.institutions || []).map((h) => h?.name), ...(rec?.powerStructure?.factions || []).map((f) => f?.faction)];
  return new Set(names.filter((n) => typeof n === 'string' && n.trim()));
}

const escape = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** A whole-word, exact-name matcher (no letter or digit on either side). */
const wordsOf = (name) => new RegExp(`(?<![\\p{L}\\p{N}])${escape(name)}(?![\\p{L}\\p{N}])`, 'gu');

/**
 * The scan of what the page is served (`atRestDossier`'s output, whole). `named`: the faults; `listed`: a name of H that
 * is in S, in the member's own record.
 */
function scan(dossier, hidden) {
  const H = [...new Set([...hidden.houses, ...hidden.powers])];
  const S = shownNamesOf(dossier?.settlement);
  const named = [];
  const listed = [];
  for (const { kind, text } of stringsOf(dossier)) {
    const own = kind === 'settlement' || kind.startsWith('settlement.');
    for (const name of H) {
      if (!wordsOf(name).test(text)) continue;
      (own && S.has(name) ? listed : named).push(`${kind} :: ${name} :: ${text}`);
    }
  }
  return { named, listed };
}
/** What the page at rest is served of a saved settlement and its chronicle. */
const served = (s, chronicle = []) => atRestDossier({ ...rowOf(s), chronicle });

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
beforeAll(async () => {
  await loadGenerationLawPayloads();
  for (const { settType, seed } of CAMPAIGNS) {
    const born = json(generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType, priorityCriminal: 80, selectedStressesRandom: false, selectedStresses: ['infiltrated'] }), null, { seed, customContent: {} }));
    const hidden = hiddenOf(born);
    const run = runCampaign(born, hidden);
    RUN[settType] = { born, hidden, ...run, record: atRest(run.owner), dossier: served(run.owner, run.log), hiddenAtEnd: hiddenOf(run.owner) };
  }
}, 600000);

describe('a players\' record at rest names no house its page hides and no power stamped hidden, whatever wrote the string', () => {
  for (const { settType, seed } of CAMPAIGNS) {
    describe(`${settType} (${seed}), a campaign that has run`, () => {
      it('NOT VACUOUS: the page hides a house and a power, the owner\'s record names each, and the campaign wrote strings the birth did not', () => {
        const r = RUN[settType];
        expect(r.hidden.houses.length, 'a house the page at rest hides').toBeGreaterThan(0);
        expect(r.hidden.powers.length, 'a power stamped hidden').toBeGreaterThan(0);
        expect(r.applied, 'the product applied the campaign\'s events').toBeGreaterThanOrEqual(2 * r.hidden.houses.length + 3);
        expect(r.ticked, 'every tick wrote the town').toBe(TICKS);
        const owner = stringsOf(r.owner).map((x) => x.text);
        for (const name of [...r.hiddenAtEnd.houses, ...r.hiddenAtEnd.powers]) {
          expect(owner.some((t) => wordsOf(name).test(t)), `the owner's record names ${name}`).toBe(true);
        }
        const before = new Set(stringsOf(atRest(r.born)).map((x) => x.text));
        expect(stringsOf(r.record).filter((x) => !before.has(x.text)).length, 'strings the campaign wrote').toBeGreaterThan(0);
        expect(stringsOf(r.record).length).toBeGreaterThan(500);
      });
      it('every string of the players\' record at rest is free of every hidden name', () => {
        const r = RUN[settType];
        expect(r.dossier.chronicle.length, 'the page is served the campaign\'s chronicle').toBeGreaterThan(0);
        const { named, listed } = scan(r.dossier, r.hiddenAtEnd);
        expect(listed, 'the LISTED set (pinned by names and count)').toEqual(LISTED[settType]);
        expect(named).toEqual([]);
      });
    });
  }
  it('CONTROL: over a clean record of the same town, the scan finds a hidden house\'s name planted in one free-text string', () => {
    const r = RUN.town;
    const clean = json(served(r.born));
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
  it('CONTROL: a namesake one member hides and another shows is listed on the member that shows it, and is a fault once that member stamps it hidden', () => {
    const hider = { name: 'Quayside', tier: 'town', institutions: [{ name: 'Smuggling network', category: 'criminal', catalogId: 'inst.smuggling_network' }] };
    const H = hiddenOf(hider);
    expect(H.houses, 'the first member hides the house').toEqual(['Smuggling network']);
    const shower = (stamped) => ({
      name: 'Ferrywater', tier: 'town',
      institutions: [stamped ? { name: 'Smuggling network', category: 'criminal', catalogId: 'inst.smuggling_network' } : { name: 'Smuggling network', category: 'economy' }, { name: 'Harbour mill', category: 'economy' }],
      powerStructure: { factions: [{ faction: 'Town Council', category: 'civic', power: 50, isGoverning: true, desc: 'The council meets above the Smuggling network.' }] },
    });
    const open = scan(served(shower(false)), H);
    expect(open.named, 'shown on this member: no fault').toEqual([]);
    expect(open.listed.length, 'shown on this member: listed').toBeGreaterThan(0);
    const stamped = scan(served(shower(true)), { houses: [...H.houses, ...hiddenOf(shower(true)).houses], powers: [] });
    expect(stamped.named.length, 'stamped hidden on this member too: a fault').toBeGreaterThan(0);
  });
});

describe('CONSTRUCTED: the chronicle the page is served names no power stamped hidden', () => {
  it('a hand-built town whose chronicle names its power stamped hidden and a house its page hides', () => {
    const town = {
      name: 'Quayside', tier: 'town',
      institutions: [{ name: 'Smuggling network', category: 'criminal', catalogId: 'inst.smuggling_network' }, { name: 'Harbour mill', category: 'economy' }],
      powerStructure: { factions: [{ faction: 'Town Council', category: 'civic', power: 50, isGoverning: true }, { faction: 'The Quiet Hand', category: 'other', power: 15, hidden: true, desc: 'Its presence is not known.' }] },
    };
    const hidden = hiddenOf(town);
    expect(hidden).toEqual({ houses: ['Smuggling network'], powers: ['The Quiet Hand'] });
    const chronicle = [
      { id: 'c1', appliedAt: NOW, narrativeSummary: 'The Smuggling network was damaged.' },
      { id: 'c2', appliedAt: NOW, narrativeSummary: 'The Quiet Hand lost standing.' },
      { id: 'c3', appliedAt: NOW, narrativeSummary: 'The Harbour mill was damaged.' },
    ];
    const d = served(town, chronicle);
    expect(d.chronicle.map((e) => e.narrativeSummary), 'the control line is served').toContain('The Harbour mill was damaged.');
    expect(scan(d, hidden).named).toEqual([]);
  });
});
