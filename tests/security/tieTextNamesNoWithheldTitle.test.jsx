/** @vitest-environment jsdom */
/**
 * tests/security/tieTextNamesNoWithheldTitle.test.jsx — A TIE'S TEXT NAMES NO WITHHELD TITLE (VEIL-CURE 2, unit 1).
 *
 * The guarantee: on a players' record at rest (`lib/gallery.js :: atRestDossier`, the record every players' road is built
 * on), a tie's free text (`relationships[].description`, `relationships[].tension`) that names a role or title the record
 * withholds from one of that tie's own people (any letter case, whole words, a leading "the" dropped, five letters or more)
 * is withheld whole: the key is absent and the tie's row stays with its other keys. Never a mask word, never an emptied
 * string. A role or title that a shown card of the same record also prints is the page's own and is not withheld. Held on
 * births of all six sizes with and without the criminal dial, and on two towns run forward through the product's events
 * and a year of its ticks, each record stamped (`withPublicProse`) and unstamped.
 *   - GUARANTEE, per record: no served tie's text names a withheld title of its own end; and every tie of the owner's
 *     record whose text names one is served with its row and without that key;
 *   - NOT VACUOUS: across the set, the owner's ties name a withheld title of their own end, and none of those ties is served;
 *   - CONTROL: a shown person's title still prints, on the card and in the tie's text, by name.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { atRestDossier } from '../../src/lib/gallery.js';
import { withPublicProse } from '../../src/domain/display/publicProse.js';
import { composePublicProse } from '../../src/components/new/publicProseCompose.js';
import { applyEvent } from '../../src/domain/events/applyEvent.js';
import { buildTargetOptions, institutionTargets } from '../../src/domain/events/targetRosters.js';
import { simulateCampaignWorldPulse } from '../../src/domain/worldPulse/index.js';
import { ensureRegionalGraph } from '../../src/domain/region/index.js';

const SIZES = Object.freeze(['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis']);
const RUNS = Object.freeze([['city', 'veil-cure-2-run-city'], ['metropolis', 'veil-cure-2-run-metropolis']]);
/**
 * THE NEXT SEEDS (JOIN CURES 4, 2026-12-14, the chair's word: THE FLOOR STAYS TEN). The trunk's engine step moved the births
 * and the set's naming ties fell from ten to nine. The set gains the next seed, in the file's own order (the sizes in order,
 * plain then criminal, each seed's second round `-2`), whose owner's ties name a withheld title that is served: the
 * hamlet's criminal second (one tie; the five before it name none). Every seed above stays; no assertion and no floor moved.
 */
const MORE = Object.freeze([['hamlet', 80, 'veil-cure-2-hamlet-crim-2']]);
const TEXT_KEYS = Object.freeze(['description', 'tension']);
const NOW = '2026-01-01T00:00:00.000Z';
const json = (v) => JSON.parse(JSON.stringify(v));
const escape = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** A whole-word matcher in any letter case. */
const anyCaseOf = (term) => new RegExp(`(?<![\\p{L}\\p{N}])${escape(term)}(?![\\p{L}\\p{N}])`, 'iu');
/** A role or title as the page would name a person by it: a leading "the" dropped; five letters or more, else none. */
const termOf = (value) => {
  if (typeof value !== 'string') return null;
  const t = value.trim().replace(/^the\s+/i, '');
  return (t.match(/\p{L}/gu) || []).length >= 5 ? t : null;
};
const printed = (card, key) => !!card && typeof card[key] === 'string' && card[key].trim() !== '';
const tieKey = (t) => `${t.from}|${t.to}|${t.type}`;

/** The product's events on each house the page hides and each power stamped hidden, a riot, a plague, a raid, a year. */
function runForward(s0) {
  const shown = new Set((atRestDossier({ name: s0.name, tier: s0.tier, data: s0 }).settlement.institutions || []).map((h) => h?.name));
  const hiddenHouses = (s0.institutions || []).map((h) => h?.name).filter((n) => typeof n === 'string' && n.trim() && !shown.has(n));
  const hiddenPowers = (s0.powerStructure?.factions || []).filter((f) => f?.hidden === true && typeof f.faction === 'string').map((f) => f.faction);
  let live = s0; let applied = 0;
  const event = (type, targetId, payload = {}) => {
    const r = applyEvent({ settlement: live, systemState: null, event: { id: `${type}-${applied}`, type, targetId, payload, cause: 'world_event' }, now: NOW });
    if (r.veto) return;
    live = json(r.nextSettlement); applied += 1;
  };
  const houses = institutionTargets(live); const powers = buildTargetOptions(live, 'factions');
  for (const name of hiddenHouses) { const id = houses.find((o) => o.name === name)?.id || name; event('DAMAGE_INSTITUTION', id); event('IMPAIR_INSTITUTION', id); }
  for (const name of hiddenPowers) { const id = powers.find((o) => o.name === name)?.id || name; event('IMPAIR_FACTION', id, { severity: 0.6 }); event('KILL_LEADER', id); }
  event('STARTED_RIOT', ''); event('PLAGUE', ''); event('RAID_OR_MONSTER_ATTACK', '');
  let campaign = { id: 'veil-cure-2', name: 'Veil cure 2', settlementIds: ['home'], worldState: { rngSeed: s0.name, tick: 1, simulationRules: { infoMode: 'full' }, calendar: { elapsedWeeks: 30 } }, regionalGraph: ensureRegionalGraph({ updatedAt: NOW, edges: [] }, { now: NOW }), wizardNews: { currentTick: 1, entries: [] } };
  let save = { id: 'home', name: live.name, phase: 'canon', settlement: live, campaignState: { phase: 'canon', eventLog: [], locks: {} } };
  for (let t = 0; t < 12; t++) {
    const r = simulateCampaignWorldPulse({ campaign, saves: [save], interval: 'one_month', now: NOW, commit: true });
    const update = (r.settlementUpdates || []).find((u) => String(u.saveId) === 'home');
    if (update) save = { ...save, settlement: json(update.settlement) };
    campaign = { ...campaign, worldState: r.worldState, regionalGraph: r.regionalGraph || campaign.regionalGraph };
  }
  return { owner: save.settlement, applied };
}

/**
 * The record's withheld titles, by person: each role or title the owner's card holds that the players' card does not
 * print, unless a shown card of the players' record prints the same words (the page's own).
 */
function withheldTitlesOf(owner, players) {
  const cards = new Map((players.npcs || []).map((c) => [c.id, c]));
  const pagesOwn = new Set((players.npcs || []).flatMap((c) => ['role', 'title'].filter((k) => printed(c, k)).map((k) => termOf(c[k])?.toLowerCase())).filter(Boolean));
  /** @type {Map<string, string[]>} */
  const out = new Map();
  for (const card of owner.npcs || []) {
    if (!card || typeof card.id !== 'string' || !card.id) continue;
    for (const key of ['role', 'title']) {
      const term = termOf(card[key]);
      if (!term || printed(cards.get(card.id), key) || pagesOwn.has(term.toLowerCase())) continue;
      out.set(card.id, [...new Set([...(out.get(card.id) || []), term])]);
    }
  }
  return out;
}

/** Every served tie text that names a withheld title of its own end (the guarantee's faults). */
function faultsOf(label, owner, players) {
  const withheld = withheldTitlesOf(owner, players);
  const faults = [];
  for (const tie of players.relationships || []) {
    for (const end of [tie.from, tie.to]) {
      for (const term of withheld.get(end) || []) {
        for (const key of TEXT_KEYS) if (typeof tie[key] === 'string' && anyCaseOf(term).test(tie[key])) faults.push(`${label}: ${key} names "${term}": ${tie[key]}`);
      }
    }
  }
  return faults;
}

/** The owner's ties whose text names a withheld title of their own end, each with its served row (or null). */
function namingTiesOf(owner, players) {
  const withheld = withheldTitlesOf(owner, players);
  const served = new Map((players.relationships || []).map((t) => [tieKey(t), t]));
  const out = [];
  for (const tie of owner.relationships || []) {
    for (const key of TEXT_KEYS) {
      if (typeof tie[key] !== 'string') continue;
      const terms = [tie.from, tie.to].flatMap((end) => withheld.get(end) || []).filter((term) => anyCaseOf(term).test(tie[key]));
      if (terms.length) out.push({ tie, key, row: served.get(tieKey(tie)) || null });
    }
  }
  return out;
}

/** @type {Array<{ label: string, owner: any, players: any }>} */
const RECORDS = [];
/** @type {Record<string, number>} the product's events each town run forward applied */
const APPLIED = {};
beforeAll(async () => {
  await loadGenerationLawPayloads();
  const owners = [];
  for (const settType of SIZES) {
    for (const dial of [null, 80]) {
      const seed = `veil-cure-2-${settType}-${dial ? 'crim' : 'plain'}`;
      owners.push({ seed, owner: json(generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType, ...(dial ? { priorityCriminal: dial } : {}) }), null, { seed, customContent: {} })) });
    }
  }
  for (const [settType, dial, seed] of MORE) {
    owners.push({ seed, owner: json(generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType, ...(dial ? { priorityCriminal: dial } : {}) }), null, { seed, customContent: {} })) });
  }
  for (const [settType, seed] of RUNS) {
    const born = json(generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType, priorityCriminal: 80, selectedStressesRandom: false, selectedStresses: ['infiltrated'] }), null, { seed, customContent: {} }));
    const { owner, applied } = runForward(born);
    APPLIED[seed] = applied;
    owners.push({ seed, owner });
  }
  for (const { seed, owner } of owners) {
    for (const [state, data] of [['unstamped', owner], ['stamped', withPublicProse(structuredClone(owner), composePublicProse(owner))]]) {
      const players = atRestDossier({ id: 'm', public_slug: 'm', name: owner.name, tier: owner.tier, data }).settlement;
      RECORDS.push({ label: `${seed} (${state})`, owner, players });
    }
  }
}, 600000);

describe('a tie\'s text on the players\' record at rest names no role or title the record withholds from its own people', () => {
  it('GUARANTEE: no served tie\'s description or tension names a withheld title of its own end, in any letter case', () => {
    expect(RECORDS.length).toBe((SIZES.length * 2 + MORE.length + RUNS.length) * 2);
    expect(RECORDS.flatMap((r) => faultsOf(r.label, r.owner, r.players))).toEqual([]);
  });

  it('WITHHELD WHOLE: each owner\'s tie whose text names one is served with its row, without that key (never emptied)', () => {
    const bad = [];
    for (const r of RECORDS) {
      for (const { tie, key, row } of namingTiesOf(r.owner, r.players)) {
        if (!row) continue;
        if (Object.hasOwn(row, key)) bad.push(`${r.label}: ${tieKey(tie)} keeps ${key} as ${JSON.stringify(row[key])}`);
        if (!(row.from === tie.from && row.to === tie.to && row.type === tie.type)) bad.push(`${r.label}: ${tieKey(tie)} row lost its ends`);
      }
      for (const tie of r.players.relationships || []) for (const key of TEXT_KEYS) {
        if (Object.hasOwn(tie, key) && (typeof tie[key] !== 'string' || tie[key].trim() === '')) bad.push(`${r.label}: ${tieKey(tie)} serves an emptied ${key}`);
      }
    }
    expect(bad).toEqual([]);
  });

  it('NOT VACUOUS: the owners\' ties name a withheld title of their own end, on births and on a town run forward, and none of those ties is served', () => {
    // The old premise (such ties are served) is ended by the stronger standing guarantee: a tie with a withheld end is withheld whole.
    const naming = RECORDS.filter((r) => r.label.endsWith('(unstamped)')).map((r) => ({ label: r.label, ties: namingTiesOf(r.owner, r.players) }));
    expect(Object.entries(APPLIED).filter(([, n]) => !(n > 0)), 'every town run forward applied the product\'s events').toEqual([]);
    expect(Object.keys(APPLIED).sort()).toEqual(RUNS.map(([, seed]) => seed).sort());
    const total = naming.reduce((n, r) => n + r.ties.length, 0);
    expect(total).toBeGreaterThanOrEqual(10);
    expect(naming.filter((r) => r.ties.length > 0).length).toBeGreaterThanOrEqual(3);
    expect(naming.flatMap((r) => r.ties.filter((x) => x.row).map((x) => `${r.label}: ${tieKey(x.tie)}`))).toEqual([]);
  });

  it('CONTROL: a shown person\'s title prints by name, on the card and in the tie\'s text (veil-cure-2-town-plain, Pramoda son of Malhana, "the magistrate")', () => {
    // RE-AIMED 2026-12-23 (81215189b0 re-dealt the town's ties): was Shūra, "the potter", whose one tie of today names no title; Gopāl's rivalry names his.
    // RE-KEYED BY IDENTITY 2026-12-23 (3d53e4737e, what stands where, re-dealt the town's ties): was Gopāl son of Hamsarāja, "the innkeeper", whom no tie names by his title
    // now; the first tie served today that names a shown person's title is Gauraka's rivalry.
    // RE-KEYED 2026-12-25: Gauraka from Hosahatta, "the boatwright" -> Pramoda son of Malhana, "the magistrate": the quarrels are chosen from people at odds
    // (conflict-people, 01b5382cea), and no tie names the boatwright by title now; the first tie served today that names a shown person's title is Pramoda's alliance.
    // The person's tie is one the page serves by default: a tie of debt or of leverage starts hidden (the veil's unit 2).
    for (const state of ['unstamped', 'stamped']) {
      const r = RECORDS.find((x) => x.label === `veil-cure-2-town-plain (${state})`);
      const card = (r.players.npcs || []).find((c) => c.name === 'Pramoda son of Malhana');
      expect(card?.title).toBe('the magistrate');
      expect(card?.role).toBe('the magistrate');
      const ties = (r.players.relationships || []).filter((t) => t.from === card.id || t.to === card.id);
      expect(ties.some((t) => TEXT_KEYS.some((k) => typeof t[k] === 'string' && t[k].includes('the magistrate')))).toBe(true);
      expect(faultsOf(r.label, r.owner, r.players)).toEqual([]);
    }
  });
});
