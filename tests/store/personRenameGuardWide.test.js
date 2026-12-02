/** @vitest-environment jsdom */
/**
 * tests/store/personRenameGuardWide.test.js — POINT 124d, K12-S25, K12-S26, K12-S27 (the fourteenth chair's rulings of
 * 05:4x-05:52 UTC on 2026-12-02, on READER 124d's sixth reading of 412d798ac: four stoppers).
 *
 * THE GUARD, WIDENED: A NEW NAME MUST BE NEW TO THIS TOWN. A person's rename (and a new person's name) is refused, the record and
 * the AI copy untouched, when
 *   (a) TEXT: any form the cascade would run for N as an old name at the next rename (N, its stripped possessive, its bare base,
 *       its given name and surname alone: `personRename.js :: personFormsOf`, the shields' own printer) stands whole-word in the
 *       town's record or the save's AI copy (the stoppers: a SERVICE's name, "Hospitality"; a HISTORY EVENT's name, "The
 *       Religious Conflict"); the person's OWN present forms excepted;
 *   (b) BOTH DIRECTIONS (K12-S27): the form sets of N and of another card's current name intersect ("Peiyun Yang (the smith)"
 *       while "Peiyun Yang" lives: his name is a form of the new one);
 *   (c) LOOKUPS (K12-S25): a lookup that finds a person by name folds N onto another card (case; every kind of white space,
 *       doubled, no-break, tab; look-alike punctuation; accents): `localNpcId`, `findNpc`, the slugs;
 *   and the holder tests the cascade consults (`personNameHolders`: people, houses, powers, quarters, services, the town, every
 *   stored name). NOT refused: a name new to the town; the person's own present name and its case variants.
 */
import { beforeAll, describe, expect, it, vi } from 'vitest';
vi.mock('../../src/lib/saves.js', () => ({ saves: { update: vi.fn(() => Promise.resolve()), isConfigured: false } }));
import { useStore } from '../../src/store/index.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { npcRenameChanges } from '../../src/domain/factionRename.js';
import { localNpcId, buildDossierEntityIndex } from '../../src/domain/dossier/entityLinks.js';
import { findNpc } from '../../src/domain/events/mutateHelpers.js';
import { personNamingCollision } from '../../src/domain/personRename.js';
import { refusedThenAsTheLine } from '../helpers/refusedRenameLegacyRoad.js';

/** @type {Record<string, any>} */ const born = {};
beforeAll(async () => {
  await loadGenerationLawPayloads();
  born.hamlet139 = generateSettlementPipeline(birthConfig({ settType: 'hamlet' }), null, { seed: 'dp-hamlet-139', customContent: {} });
  born.hamlet118 = generateSettlementPipeline(birthConfig({ settType: 'hamlet' }), null, { seed: 'dp-hamlet-118', customContent: {} });
  born.town2 = generateSettlementPipeline(birthConfig({ settType: 'town' }), null, { seed: 'dp-town-2', customContent: {} });
}, 120_000);
/** @param {any} v */ const clone = (v) => JSON.parse(JSON.stringify(v));
const S = () => useStore.getState();
let seq = 0; let SAVE = '';
/** @param {any} rec @param {any} [ai] */
function open(rec, ai = clone(rec)) {
  seq += 1; SAVE = `save-wide-${seq}`;
  const e = { id: SAVE, name: rec.name, tier: rec.tier, settlement: clone(rec), campaignState: { phase: 'draft', eventLog: [], systemState: {}, editedAt: null }, timestamp: '2020-01-01T00:00:00.000Z', aiData: { narrativeMode: 'narrated', aiSettlement: ai, aiDailyLife: null } };
  useStore.setState((s) => { s.savedSettlements = [e]; }); S().hydrateFromSave(e);
}
const idx = (/** @type {any} */ rec, /** @type {string} */ n) => rec.npcs.findIndex((/** @type {any} */ c) => c.name === n);
const snap = () => JSON.stringify({ r: S().settlement, s: S().savedSettlements, a: S().aiSettlement });
/** the store refuses `to` for `from`, nothing moves; returns the refusal @param {any} rec @param {string} from @param {string} to */
async function refused(rec, from, to) {
  open(rec);
  const before = snap();
  const out = await S().renameNPC(idx(S().settlement, from), to);
  expect(out && typeof out === 'object' && out.refused, `"${from}" to "${to}": refused`).toBeTruthy();
  expect(snap(), `"${to}": nothing moved`).toBe(before);
  return out.refused;
}
const DAIRY = 'Fang Sun (the dairy farmer)'; const STABLE = 'Fang Sun (the stable keeper)';

describe('(a) TEXT: a name the town\'s text already uses (the reader\'s stoppers)', () => {
  it('stopper 1: a SERVICE\'s name ("Hospitality", C dp-hamlet-139), the store and the library', async () => {
    const svc = Object.values(born.hamlet139.availableServices || {}).flat().map((x) => x?.name).find((n) => n === 'Hospitality');
    expect(svc, 'the premise: the lodging service').toBe('Hospitality');
    const r = await refused(born.hamlet139, DAIRY, 'Hospitality');
    expect(r.name).toBe('Hospitality');
    expect(npcRenameChanges(clone(born.hamlet139), DAIRY, 'Hospitality').refused).toBeTruthy();
  });
  it('stopper 2: a HISTORY EVENT\'s name ("The Religious Conflict", C dp-hamlet-118)', async () => {
    expect(JSON.stringify(born.hamlet118).includes('The Religious Conflict'), 'the premise').toBe(true);
    await refused(born.hamlet118, 'Itzel Hau (the alewife)', 'The Religious Conflict');
  });
  it('a word the town\'s prose uses that is no entity\'s name, and a surname a living person carries', async () => {
    const word = ['Harvest', 'Watch', 'Market', 'Council', 'Power'].find((w) => new RegExp(`(?<![\\p{L}])${w}(?![\\p{L}])`, 'u').test(JSON.stringify(born.hamlet139)));
    expect(word, 'the premise: a capitalised prose word').toBeTruthy();
    expect((await refused(born.hamlet139, DAIRY, String(word))).kind).toBe('text');
    await refused(born.hamlet139, DAIRY, 'Odalric Yang'); // Peiyun Yang's surname alone stands in the text
  });
  it('the AI copy\'s own text counts too (a name only the narration used)', async () => {
    const ai = clone(born.hamlet139); ai.thesis = 'The Ashen Pact still binds the valley.';
    open(born.hamlet139, ai);
    const out = await S().renameNPC(idx(S().settlement, DAIRY), 'The Ashen Pact');
    expect(out?.refused?.kind).toBe('text');
  });
});

describe('(b) BOTH DIRECTIONS (K12-S27, the reader\'s fourth stopper)', () => {
  it('"Wen Wang" to "Peiyun Yang (the smith)" while "Peiyun Yang" lives: refused (his name is the new name\'s base); "Peiyun Yang" to "Peiyun Yang (the miller)": his own base, allowed where no one else carries it', async () => {
    await refused(born.hamlet139, 'Wen Wang', 'Peiyun Yang (the smith)');
    open(born.hamlet139);
    expect(await S().renameNPC(idx(S().settlement, 'Peiyun Yang'), 'Peiyun Yang (the miller)')).toBe(true);
  });
  it('another\'s full name minus its bracket, and another\'s base plus a new bracket: refused', async () => {
    await refused(born.hamlet139, 'Wen Wang', 'Fang Sun');
    await refused(born.hamlet139, 'Wen Wang', 'Fang Sun (the cook)');
  });
});

describe('(c) LOOKUPS (K12-S25, the reader\'s third stopper): no lookup may fold the new name onto another card', () => {
  it('case, doubled space, no-break space, tab, curly apostrophe, en dash: each refused, x\'s sentence', async () => {
    for (const to of [STABLE.toLowerCase(), STABLE.toUpperCase(), STABLE.replace(' ', '  '), STABLE.replace(' ', ' '), STABLE.replace(' ', '\t')]) {
      const r = await refused(born.hamlet139, DAIRY, to);
      expect(r, JSON.stringify(to)).toMatchObject({ held: true, holder: STABLE, kind: 'person' });
    }
    const town = clone(born.hamlet139); town.npcs.push({ id: 'n-x', name: "Aoife O'Brien-Kelly", role: 'cook' });
    for (const to of ['Aoife O’Brien-Kelly', 'Aoife O\'Brien–Kelly']) expect((await refused(town, DAIRY, to)).holder).toBe("Aoife O'Brien-Kelly");
  });
  it('the person\'s OWN case variant is allowed', async () => {
    open(born.hamlet139);
    expect(await S().renameNPC(idx(S().settlement, DAIRY), DAIRY.toLowerCase())).toBe(true);
  });
  it('a town an earlier line left with two cards one lookup cannot tell apart stays loadable, and each is renamable away', async () => {
    open(born.hamlet139);
    await refusedThenAsTheLine(useStore, idx(S().settlement, DAIRY), STABLE.toLowerCase());
    const index = buildDossierEntityIndex(S().settlement);
    expect(localNpcId(index, STABLE), 'the line\'s key cannot tell them apart (first card wins)').toBeTruthy();
    expect(await S().renameNPC(idx(S().settlement, STABLE.toLowerCase()), 'Odalric Venn')).toBe(true);
    expect(await S().renameNPC(idx(S().settlement, STABLE), 'Brannoc Hale')).toBe(true);
    expect(findNpc(S().settlement, 'odalric venn')?.name).toBe('Odalric Venn');
  });
});

describe('the naming doors take the same guard (a new person standing in the town)', () => {
  it('a service\'s name, a case variant, another\'s base with a new bracket: refused; a fresh name: not', () => {
    for (const n of ['Hospitality', STABLE.toUpperCase(), 'Peiyun Yang (the smith)']) expect(personNamingCollision(born.hamlet139, n), n).toBeTruthy();
    expect(personNamingCollision(born.hamlet139, 'Odalric Venn')).toBe(null);
  });
});
