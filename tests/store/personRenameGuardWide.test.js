/** @vitest-environment jsdom */
/**
 * tests/store/personRenameGuardWide.test.js — POINT 124d, K12-S25, K12-S26, K12-S27, K12-S28 (the fourteenth chair's rulings of
 * 05:4x-06:00 UTC on 2026-12-02, on READER 124d's sixth reading of 412d798ac: four stoppers).
 *
 * THE GUARD, WIDENED: A NEW NAME MUST BE NEW TO THIS TOWN. A person's rename (and a new person's name) is refused, the record and
 * the AI copy untouched, when
 *   (a) TEXT: a step the cascade would run for N as an old name at the next rename (N; its stripped possessive where it holds a
 *       bracket: `personRename.js :: personRewriteFormsOf`), with the rule's own shields, moves a word of the town's record or
 *       the save's AI copy (the stoppers: a SERVICE's name, "Hospitality"; a HISTORY EVENT's name, "The Religious Conflict"; a
 *       prose word); a form the person's OWN present name has excepted (K12-S28 (1));
 *   (b) BOTH DIRECTIONS (K12-S27; K12-S28 (2)): one symmetric predicate, `personCardsCollide`: a form either card's next rename
 *       would rewrite is a form the cascade consults for the other ("Peiyun Yang (the smith)" while "Peiyun Yang" lives);
 *   (c) LOOKUPS (K12-S25): a lookup that finds a person by name folds N onto another card (case; every kind of white space,
 *       doubled, no-break, tab; look-alike punctuation; accents): `localNpcId`, `findNpc`, the slugs;
 *   and the holder tests the cascade consults (`personOtherHolders`: houses, powers, quarters, services, the town; every stored
 *   name). NOT refused: a name new to the town; the person's own present name and its case variants; THE FAMILY CASE (K12-S28
 *   (2): a living person's surname or given name beside a new word, never rewritten alone by a rename, so it closes no name);
 *   another's base with a new bracket (the born towns' own shape; the chain in the chair's record holds it).
 */
import { beforeAll, describe, expect, it, vi } from 'vitest';
vi.mock('../../src/lib/saves.js', () => ({ saves: { update: vi.fn(() => Promise.resolve()), isConfigured: false } }));
import { useStore } from '../../src/store/index.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { applyNpcRenameToSettlement, npcRenameChanges } from '../../src/domain/factionRename.js';
import { localNpcId, buildDossierEntityIndex } from '../../src/domain/dossier/entityLinks.js';
import { findNpc } from '../../src/domain/events/mutateHelpers.js';
import { goalKeyedTo, personCardsCollide, personFormsOf, personLookupKey, personNameRefusal, personNameRewrite, personNamingCollision, personRewriteFormsOf, PERSON_COPY_TEXT_HOMES } from '../../src/domain/personRename.js';
import { computePendingSuccession } from '../../src/store/settlementSliceHelpers.js';
import { rekeyBacksLine } from '../../src/domain/userEditLines.js';
import { slugifyEntity } from '../../src/domain/dossier/entityLinks.js';
import { foldSearchText } from '../../src/domain/dossier/dossierSearch.js';
import { slugify as kernelSlugify } from '../../src/kernel/slugify.js';
import { slugify as registrySlugify } from '../../src/lib/customRegistry.js';
import { galleryMemberKey } from '../../src/domain/display/publicSafe.js';
import { refusedThenAsTheLine } from '../helpers/refusedRenameLegacyRoad.js';
import { nameTakenLine, namingTakenLine } from '../../src/components/edit/personNameRefusal.js';

/** @type {Record<string, any>} */ const born = {};
beforeAll(async () => {
  await loadGenerationLawPayloads();
  born.hamlet139 = generateSettlementPipeline(birthConfig({ settType: 'hamlet' }), null, { seed: 'dp-hamlet-139', customContent: {} });
  born.hamlet118 = generateSettlementPipeline(birthConfig({ settType: 'hamlet' }), null, { seed: 'dp-hamlet-118', customContent: {} });
  born.town2 = generateSettlementPipeline(birthConfig({ settType: 'town' }), null, { seed: 'dp-town-2', customContent: {} });
  born.hamlet170 = generateSettlementPipeline(birthConfig({ settType: 'hamlet' }), null, { seed: 'dp-hamlet-170', customContent: {} }); // K12-S41, re-picked (NAME FORMS D 4)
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
    // the same card by id (`npc_alehouse`), renamed by the Mesoamerican-inspired row (NAME FORMS D 4, N-96 (a); was Itzel Hau (the alewife))
    await refused(born.hamlet118, 'Eleven House', 'The Religious Conflict');
  });
  it('a word the town\'s prose uses that is no entity\'s name', async () => {
    const word = ['Harvest', 'Watch', 'Market', 'Council', 'Power'].find((w) => new RegExp(`(?<![\\p{L}])${w}(?![\\p{L}])`, 'u').test(JSON.stringify(born.hamlet139)));
    expect(word, 'the premise: a capitalised prose word').toBeTruthy();
    expect((await refused(born.hamlet139, DAIRY, String(word))).kind).toBe('text');
  });
  it('THE FAMILY CASE STAYS OPEN (K12-S28 (2)): a living person\'s surname or given name with a new other word; the next rename never rewrites a word alone', async () => {
    for (const to of ['Odalric Yang', 'Peiyun Venn']) {
      open(born.hamlet139);
      expect(await S().renameNPC(idx(S().settlement, DAIRY), to), to).toBe(true);
    }
    expect(personNamingCollision(born.hamlet139, 'Odalric Yang')).toBe(null);
  });
  it('his own present form is no hit (K12-S28 (1)): "Li Yang" to "Li Chen", and the put-back', async () => {
    open(born.town2);
    const liId = S().settlement.npcs.find((/** @type {any} */ n) => n.name === 'Li Yang').id;
    expect(await S().renameNPC(idx(S().settlement, 'Li Yang'), 'Li Chen')).toBe(true);
    // the AI copy follows by the save's ordered cosmetic pass (`aiSlice.js :: applyCosmeticRename`); the put-back reads it after
    await vi.waitFor(() => expect(S().aiSettlement.npcs.find((/** @type {any} */ n) => n.id === liId).name).toBe('Li Chen'));
    expect(await S().renameNPC(idx(S().settlement, 'Li Chen'), 'Li Yang')).toBe(true);
    await vi.waitFor(() => expect(JSON.stringify(S().aiSettlement)).toBe(JSON.stringify(born.town2)));
    expect(JSON.stringify(S().settlement)).toBe(JSON.stringify(born.town2));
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
  it('another\'s full name minus its bracket: refused; another\'s base plus a new bracket: ALLOWED (K12-S28 (2): a base is never rewritten; the born towns hold that shape)', async () => {
    await refused(born.hamlet139, 'Wen Wang', 'Fang Sun');
    open(born.hamlet139);
    expect(await S().renameNPC(idx(S().settlement, 'Wen Wang'), 'Fang Sun (the cook)')).toBe(true);
  });
  it('ONE SYMMETRIC PREDICATE (K12-S27): personCardsCollide(a, b) === personCardsCollide(b, a), each direction alone', () => {
    const pairs = [['Peiyun Yang (the smith)', 'Peiyun Yang'], ['Fang Sun', STABLE], ['Odalric Yang', 'Peiyun Yang'], ['Fang Sun (the cook)', STABLE], ['Yang', 'Peiyun Yang']];
    const want = [true, true, false, false, true];
    pairs.forEach(([a, b], i) => {
      expect(personCardsCollide(a, b), `${a} / ${b}`).toBe(want[i]);
      expect(personCardsCollide(b, a), `${b} / ${a}`).toBe(want[i]);
    });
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
  it('a service\'s name, a case variant, a name whose base is another\'s whole name: refused; a fresh name: not', () => {
    for (const n of ['Hospitality', STABLE.toUpperCase(), 'Peiyun Yang (the smith)']) expect(personNamingCollision(born.hamlet139, n), n).toBeTruthy();
    expect(personNamingCollision(born.hamlet139, 'Odalric Venn')).toBe(null);
  });
});

describe('THE DM\'s SENTENCES, as printed (K12-S28 (3); the reverse door\'s own, on the veto list)', () => {
  it('a text hit, the reverse door, and x\'s form sentence, at a rename and at a naming', async () => {
    const word = await refused(born.hamlet118, 'Eleven House', 'The Religious Conflict'); // the same card by id (`npc_alehouse`; NAME FORMS D 4, N-96 (a); was Itzel Hau (the alewife))
    expect(nameTakenLine(word, 'the name')).toBe('The Religious Conflict already appears in this settlement\'s text, so the name is unchanged.');
    expect(namingTakenLine(word)).toBe('The Religious Conflict already appears in this settlement\'s text, so the new person needs another name.');
    const reverse = await refused(born.hamlet139, 'Wen Wang', 'Peiyun Yang (the smith)');
    expect(reverse).toMatchObject({ holder: 'Peiyun Yang', readsAs: true });
    expect(nameTakenLine(reverse, 'Name')).toBe('Peiyun Yang would also read as Peiyun Yang (the smith), so Name is unchanged.');
    expect(namingTakenLine(reverse)).toBe('Peiyun Yang would also read as Peiyun Yang (the smith), so the new person needs another name.');
    const form = await refused(born.hamlet139, 'Wen Wang', 'Fang Sun');
    expect(form.readsAs).toBeFalsy();
    expect(nameTakenLine(form, 'Name')).toMatch(/^Fang Sun is already how this settlement names Fang Sun \(the (dairy farmer|stable keeper)\), so Name is unchanged\.$/);
  });
});

describe('THE LOOKUPS\' NORMALISERS ARE PINNED TO THE GUARD\'S KEY (K12-S25, K12-S28): any two names one lookup folds together, `personLookupKey` folds together', () => {
  // each lookup that finds a person by name, by the fold it makes (the census in the chair's record): `findNpc` and `localNpcId`
  // (case, trimmed), the dossier search (`foldSearchText`: case, accents, runs of space; the crisis page and the tonight sheet
  // collapse space only, a finer fold), the entity anchors (`slugifyEntity`), the registry and the kernel slugs (the minted ids,
  // `npcAgency`'s and the explanation's own snake cases are kernel-slug shaped), the gallery's name fallback (`galleryMemberKey`).
  /** @type {Record<string, (n: string) => string>} */
  const LOOKUPS = {
    findNpc: (n) => n.toLowerCase(), localNpcId: (n) => n.trim().toLowerCase(), foldSearchText, slugifyEntity,
    registrySlug: registrySlugify, kernelSlug: (n) => kernelSlugify(n), gallery: (n) => galleryMemberKey({ name: n }),
  };
  /** @param {string} n @returns {string[]} the variants a DM can type */
  const variantsOf = (n) => [n, n.toLowerCase(), n.toUpperCase(), n.replace(' ', '  '), n.replace(' ', '\u00a0'), n.replace(' ', '\t'), ` ${n} `,
    n.replace(' ', '-'), n.replace(' ', '_'), n.replace(/'/g, '\u2019'), n.replace(/-/g, '\u2013'), n.normalize('NFKD').replace(/[\u0300-\u036f]/g, ''),
    n.replace(/[A-Za-z]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 0xfee0)), n.replace(/a/g, '\u00e1')];
  it('every pair of every born name\'s variants (C dp-hamlet-139, dp-town-2) and of the punctuated and accented names', () => {
    const names = [...new Set([...born.hamlet139.npcs, ...born.town2.npcs].map((/** @type {any} */ c) => c.name)), "Aoife O'Brien-Kelly", 'José Núñez', 'Zoë Åberg'];
    let pairs = 0;
    for (const n of names) {
      const vs = variantsOf(n);
      for (const a of vs) for (const b of vs) for (const [lookup, fold] of Object.entries(LOOKUPS)) {
        if (a === b || fold(a) !== fold(b)) continue;
        pairs += 1;
        expect(personLookupKey(a), `${lookup} folds ${JSON.stringify(a)} onto ${JSON.stringify(b)}`).toBe(personLookupKey(b));
      }
    }
    expect(pairs, 'the premise: the lookups do fold variants together').toBeGreaterThan(100);
  });
  it('across the born names: no two cards of one town share a key (the guard would refuse a born name back)', () => {
    for (const rec of [born.hamlet139, born.town2]) {
      const keys = rec.npcs.map((/** @type {any} */ c) => personLookupKey(c.name));
      expect(new Set(keys).size).toBe(keys.length);
    }
  });
});

describe('K12-S32: THE TEXT ARM SKIPS THE HOMES THAT SAY BY ID THEY MEAN HIM (a town PRODUCTION renamed: its rename moved the keys and left his sentences)', () => {
  /** production's rename (master db832c892, `results/cut3/s31-master.json`): the name keys move, his own sentences stay under the
   * old name; `shape` 'production' also writes the edges as production's births key them (`npc1Id` / `npc2Id`, no `from` / `to`)
   * @param {any} rec @param {string} from @param {string} to @param {'line' | 'production'} shape */
  const asProduction = (rec, from, to, shape) => {
    const r = clone(rec);
    for (const n of r.npcs) if (n.name === from) n.name = to;
    if (shape === 'production') r.relationships = (r.relationships || []).map((/** @type {any} */ e) => { const { from: a, to: b, ...rest } = e; return { ...rest, npc1Id: a, npc2Id: b }; });
    return r;
  };
  it('C dp-town-2: the person with the most edges, renamed by production, can have the old name back: his edges, his card and the goals keyed to him are his own words (from / to, and npc1Id / npc2Id)', () => {
    const rec = born.town2; const ids = new Map();
    for (const e of rec.relationships || []) for (const id of [e.from, e.to]) ids.set(id, (ids.get(id) || 0) + 1);
    const top = rec.npcs.filter((/** @type {any} */ n) => ids.has(n.id)).sort((/** @type {any} */ a, /** @type {any} */ b) => ids.get(b.id) - ids.get(a.id))[0];
    const P = top.name; const X = 'Odalric Venn';
    for (const shape of /** @type {const} */ (['line', 'production'])) {
      const after = asProduction(rec, P, X, shape);
      expect(JSON.stringify(after.relationships).includes(P), 'the premise: his sentences still say the old name').toBe(true);
      expect(personNameRefusal(after, null, X, P), `${shape}: the put-back`).toBe(null);
    }
  });
  it('ONE LIST: the cascade reads the same keys (a production-shaped edge, `npc1Id` / `npc2Id`, is keyed in the cascade too: the factor\'s drop beside the brewer moves his edges as K12-S6 moves the line\'s)', () => {
    // RE-ANCHORED (births (d) re-deal, 2026-12-21, the chair's ruling D): the births re-deal this town's ties, and no edge of the
    // warehouse factor's holds the possessive form any more; the brewer's does (his edge with Lingling Zhang: "Masao Deng the
    // brewer's bail"), so the same town's other twin drops his bracket beside the factor. `FACTOR` names the one renamed (was
    // the warehouse factor), `brewer` the twin left beside him (was the brewer)
    const FACTOR = 'Masao Deng (the brewer)';
    const rec = asProduction(born.town2, '\u0001none', '\u0001none', 'production');
    const factor = rec.npcs.find((/** @type {any} */ n) => n.name === FACTOR); const brewer = rec.npcs.find((/** @type {any} */ n) => n.name === 'Masao Deng (the warehouse factor)');
    const mine = (/** @type {any} */ r) => (r.relationships || []).filter((/** @type {any} */ e) => [e.npc1Id, e.npc2Id].includes(factor.id) && ![e.npc1Id, e.npc2Id].includes(brewer.id));
    expect(mine(rec).some((/** @type {any} */ e) => e.description.includes(FACTOR)), 'the premise: his own edges name him in full').toBe(true);
    const out = clone(rec); applyNpcRenameToSettlement(out, FACTOR, 'Masao Deng');
    // each form of his name follows him: the full bracketed name, and (since FAITH-CURE D-4 re-dealt this town's ties: Saburo
    // Lin's edge) the bracket's later possessive, "Masao Deng the warehouse factor's", which K12-S3 reads as his
    const POSSESSIVE = "Masao Deng the brewer's"; // was "Masao Deng the warehouse factor's" (the re-anchoring above)
    // re-aimed (JOIN CURES 7, 2026-12-14, row J): the staple's births (merge 15) re-dealt this town's ties again, and the
    // possessive now prints in his edge's tension (Saburo Lin's), not its description: the edge's two sentences are read
    /** an edge's own sentences @param {any} e */ const said = (e) => [e.description, e.tension || ''].join('\n');
    expect(mine(rec).some((/** @type {any} */ e) => said(e).includes(POSSESSIVE)), 'the premise: an edge of his holds the possessive form').toBe(true);
    expect(mine(out).map(said), 'his keyed edges follow him').toEqual(mine(rec).map((/** @type {any} */ e) => said(e).split(FACTOR).join('Masao Deng').split(POSSESSIVE).join("Masao Deng's")));
  });
  it('a hit OUTSIDE his keyed homes still refuses: the same town with his old name in a sentence that names him by no id', () => {
    const rec = clone(born.town2); const P = rec.npcs[0].name;
    rec.history = { ...(rec.history || {}), note: `${P} once kept the ledger here.` };
    const after = asProduction(rec, P, 'Odalric Venn', 'production');
    expect(personNameRefusal(after, null, 'Odalric Venn', P)?.kind).toBe('text');
  });
});

describe('FINAL 6 (6): THE BATCH DOOR (a staged \'rename-npc\') carries the guard\'s refusal to its receipt', () => {
  it('x through the staged batch: failed, `name_taken`, the collision on the receipt (the workbench words it), nothing moved', async () => {
    open(born.hamlet139);
    const before = snap();
    await S().queueEdit('rename-npc', { npcIndex: idx(S().settlement, DAIRY), newName: STABLE });
    await S().commitPendingEdits();
    const r = (S().pendingEditReceipts || []).at(-1);
    expect(r).toMatchObject({ status: 'failed', reason: 'name_taken', domainReceipt: { reason: 'name_taken', collision: { name: STABLE, held: true, holder: STABLE, kind: 'person' } } });
    expect(nameTakenLine(r.domainReceipt.collision, 'the name')).toBe(`${STABLE} is already the name of another person here, so the name is unchanged.`);
    expect(JSON.stringify({ r: S().settlement, a: S().aiSettlement })).toBe(JSON.stringify({ r: JSON.parse(before).r, a: JSON.parse(before).a }));
  });
});

describe('FINAL 6 (8), K12-S33: TWINS RENAMED APART (a town an earlier line or the queue left with two cards of one exact name)', () => {
  it('C dp-hamlet-139: the dairy farmer made the stable keeper\'s exact twin by the line\'s road; renaming ONE away moves that card and the homes that name it by id; the other card and its homes stay byte for byte', async () => {
    open(born.hamlet139);
    const dairy = S().settlement.npcs.find((/** @type {any} */ n) => n.name === DAIRY); const stable = S().settlement.npcs.find((/** @type {any} */ n) => n.name === STABLE);
    await refusedThenAsTheLine(useStore, idx(S().settlement, DAIRY), STABLE);
    expect(S().settlement.npcs.filter((/** @type {any} */ n) => n.name === STABLE).length, 'the premise: exact twins').toBe(2);
    const twinState = clone(S().settlement);
    const keyedTo = (/** @type {any} */ r, /** @type {string} */ id) => (r.relationships || []).filter((/** @type {any} */ e) => [e.from, e.to].includes(id));
    const at = S().settlement.npcs.findIndex((/** @type {any} */ n) => n.id === dairy.id);
    expect(await S().renameNPC(at, 'Odalric Venn'), 'a name new to the town: never refused for the collision it leaves').toBe(true);
    const after = S().settlement;
    expect(after.npcs.find((/** @type {any} */ n) => n.id === dairy.id).name, 'the card renamed').toBe('Odalric Venn');
    // the twin's card: its name and every field byte for byte, but a goal KEYED BY ID to the renamed card, which follows that card
    const unkeyed = (/** @type {any} */ c) => ({ ...c, goal: Object.fromEntries(Object.entries(c.goal || {}).filter(([k]) => !goalKeyedTo(c.goal, k, new Set([dairy.id])))) });
    const twinAfter = after.npcs.find((/** @type {any} */ n) => n.id === stable.id); const twinBefore = twinState.npcs.find((/** @type {any} */ n) => n.id === stable.id);
    expect(twinAfter.name).toBe(STABLE);
    expect(unkeyed(twinAfter), 'the twin\'s card byte for byte, but for a goal keyed to the renamed card').toEqual(unkeyed(twinBefore));
    for (const k of ['short', 'long']) if (goalKeyedTo(twinBefore.goal, k, new Set([dairy.id]))) expect(twinAfter.goal[k], `the twin\'s goal.${k}, keyed to the renamed card, follows it`).not.toBe(twinBefore.goal[k]);
    expect(keyedTo(after, stable.id).filter((/** @type {any} */ e) => ![e.from, e.to].includes(dairy.id)), 'the twin\'s own edges byte for byte').toEqual(keyedTo(twinState, stable.id).filter((/** @type {any} */ e) => ![e.from, e.to].includes(dairy.id)));
    const mine = keyedTo(after, dairy.id).filter((/** @type {any} */ e) => ![e.from, e.to].includes(stable.id));
    expect(mine.length, 'the premise: the card has edges of its own').toBeGreaterThan(0);
    expect(mine.some((/** @type {any} */ e) => `${e.description} ${e.tension}`.includes('Odalric Venn')) || mine.every((/** @type {any} */ e) => !`${e.description} ${e.tension}`.includes(STABLE)), 'its keyed edges follow it').toBe(true);
    expect(mine.some((/** @type {any} */ e) => `${e.description} ${e.tension}`.includes(STABLE)), 'none of its keyed edges keeps the twin\'s name').toBe(false);
    // the AI copy, by its ordered pass: the card moves by its id, the twin's card stays
    await vi.waitFor(() => expect(S().aiSettlement.npcs.find((/** @type {any} */ n) => n.id === dairy.id).name).toBe('Odalric Venn'));
    expect(S().aiSettlement.npcs.find((/** @type {any} */ n) => n.id === stable.id).name, 'the copy\'s twin card').toBe(STABLE);
  });
});

describe('K12-S34 (2): EVERY LOOKUP THE READER CONFIRMED with a case twin standing: the guard refuses what that lookup cannot tell apart', () => {
  const v = STABLE.toLowerCase();
  /** the guard refuses `v` at a rename and at a naming @param {any} rec */
  const refusedBoth = async (rec) => { expect(personNamingCollision(rec, v), 'the naming door').toMatchObject({ holder: STABLE }); expect((await refused(rec, DAIRY, v)).holder, 'the rename door').toBe(STABLE); };
  it('`findNpc` (an event\'s target: KILL_NPC kills the first card it folds onto)', async () => {
    expect(findNpc(born.hamlet139, v)?.name, 'the premise: the lookup folds the variant onto the card').toBe(STABLE);
    await refusedBoth(born.hamlet139);
  });
  it('`computePendingSuccession` (the outgoing person of a KILL_NPC, by name lower-cased)', async () => {
    const rec = clone(born.hamlet139);
    expect(computePendingSuccession(rec, { type: 'KILL_NPC', targetId: v, id: 'e1', payload: { importance: 'pillar' } })?.outgoingNpcName, 'the premise').toBe(STABLE);
    await refusedBoth(rec);
  });
  it('`rekeyBacksLine` (a DM\'s "backs" line, re-keyed by the old name lower-cased)', async () => {
    expect(rekeyBacksLine(`${STABLE}, Peiyun Yang`, v, 'Odalric Venn'), 'the premise: the lookup re-keys the card\'s entry').not.toBe(`${STABLE}, Peiyun Yang`);
    await refusedBoth(born.hamlet139);
  });
  it('`localNpcId` (the dossier\'s links, by name trimmed and lower-cased) and the id-less slug (`slugifyEntity`)', async () => {
    const index = buildDossierEntityIndex(born.hamlet139);
    expect(localNpcId(index, v), 'the premise').toBe(born.hamlet139.npcs.find((/** @type {any} */ n) => n.name === STABLE).id);
    await refusedBoth(born.hamlet139);
    const ds = STABLE.replace(' ', '  ');
    expect(slugifyEntity(ds), 'the premise: the slug folds the doubled space').toBe(slugifyEntity(STABLE));
    expect(personNamingCollision(born.hamlet139, ds)).toMatchObject({ holder: STABLE });
  });
});

describe('K12-S34 (4): THE TEXT ARM READS THE CASCADE\'S OWN HOMES (one list)', () => {
  it('the copy\'s homes the person\'s rename runs over are exactly the guard\'s (`PERSON_COPY_TEXT_HOMES`): the AI copy and its daily life', async () => {
    const { applyPersonRenameToAiData } = await import('../../src/lib/narrativeMutations.js');
    const rec = clone(born.hamlet139); const after = clone(rec); applyNpcRenameToSettlement(after, DAIRY, 'Odalric Venn');
    const line = `${DAIRY} keeps the ledger.`;
    const aiData = { aiSettlement: { ...clone(rec), thesis: line }, aiDailyLife: { dawn: line }, aiUnread: { note: line } };
    const { personAiCopyPass } = await import('../../src/domain/factionRename.js');
    const out = applyPersonRenameToAiData(aiData, DAIRY, 'Odalric Venn', personAiCopyPass(after, aiData.aiSettlement, DAIRY, 'Odalric Venn'));
    const moved = Object.keys(aiData).filter((k) => JSON.stringify(out[k]) !== JSON.stringify(/** @type {any} */ (aiData)[k]));
    expect(moved.sort()).toEqual([...PERSON_COPY_TEXT_HOMES].sort());
  });
});

describe('K12-S34 (5): A NAME THE NARRATION\'S WRAPPER WOULD LINK TO EXISTING PROSE (whole word, ANY case: `entityRefWrapper.ts :: wrapProse`)', () => {
  it('"Hope" while the copy says "their hope is thin": refused, the text line; the same at a naming', async () => {
    const ai = { ...clone(born.hamlet139), thesis: 'Their hope is thin this winter.' };
    open(born.hamlet139, ai);
    const out = await S().renameNPC(idx(S().settlement, DAIRY), 'Hope');
    expect(out?.refused?.kind).toBe('text');
    expect(personNamingCollision(born.hamlet139, 'Hope', { aiSettlement: ai })?.kind).toBe('text');
  });
});

describe('K12-S37: A NAME THAT HOLDS HIS OWN NAME, AND THE PUT-BACK ("Old <P>", "Sir <P>", "<P> the Elder", "Young <P>")', () => {
  const SHAPES = [(/** @type {string} */ p) => `Old ${p}`, (/** @type {string} */ p) => `Sir ${p}`, (/** @type {string} */ p) => `${p} the Elder`, (/** @type {string} */ p) => `Young ${p}`];
  /** each shape taken, then the born name put back (his own present name is no other's text) @param {string} P */
  const shapesAndBack = async (P) => {
    for (const shape of SHAPES) {
      open(born.hamlet139);
      const id = S().settlement.npcs.find((/** @type {any} */ n) => n.name === P).id;
      const at = () => S().settlement.npcs.findIndex((/** @type {any} */ n) => n.id === id);
      expect(await S().renameNPC(at(), shape(P)), `to "${shape(P)}"`).toBe(true);
      await vi.waitFor(() => expect(S().aiSettlement.npcs.find((/** @type {any} */ n) => n.id === id).name).toBe(shape(P)));
      expect(await S().renameNPC(at(), P), `"${shape(P)}" back to "${P}"`).toBe(true);
    }
  };
  it('C dp-hamlet-139, a plain person ("Peiyun Yang"): each shape taken, then the born name put back', async () => { await shapesAndBack('Peiyun Yang'); });
  it('C dp-hamlet-139, a bracketed person ("Fang Sun (the dairy farmer)"): each shape taken, then the born name put back', async () => { await shapesAndBack(DAIRY); });
  it('the mask takes ONLY what his rename rewrites: his surname alone in another\'s text still refuses ("Yang Clan" for Peiyun Yang where "The Yang Clan holds the ford")', () => {
    const rec = clone(born.hamlet139); rec.history = { ...(rec.history || {}), note: 'The Yang Clan holds the ford.' };
    expect(personNameRefusal(rec, null, 'Peiyun Yang', 'Yang Clan')).toMatchObject({ kind: 'text' });
  });
  it('ONE LIST with the cascade: a form of his present name is masked exactly where his own rename\'s rule rewrites it (`personRewriteFormsOf`)', () => {
    for (const P of ['Peiyun Yang', DAIRY, 'Old Peiyun Yang']) {
      const rec = clone(born.hamlet139); const self = rec.npcs.find((/** @type {any} */ n) => n.name === P) || rec.npcs[0];
      self.name = P;
      const rule = personNameRewrite(rec, P, 'Zed Quillon');
      expect(rule, `${P}: the rule runs`).toBeTruthy();
      for (const f of personFormsOf(P)) {
        const line = `The clerk saw ${f} at dawn.`;
        expect(/** @type {any} */ (rule)(line) !== line, `${P}: "${f}" rewritten iff it is one of the rewritten forms`).toBe(personRewriteFormsOf(P).includes(f));
      }
    }
  });
});

describe('K12-S38: a word of his OWN present name standing in ANOTHER\'s text is no exemption (the mask works by occurrence, never by word)', () => {
  /** @param {any} rec @param {string} P @param {string} via @param {string} word */
  async function viaThenWord(rec, P, via, word) {
    open(rec);
    const id = S().settlement.npcs.find((/** @type {any} */ n) => n.name === P).id;
    const at = () => S().settlement.npcs.findIndex((/** @type {any} */ n) => n.id === id);
    expect(await S().renameNPC(at(), via), `"${P}" to "${via}": taken`).toBe(true);
    await vi.waitFor(() => expect(S().aiSettlement.npcs.find((/** @type {any} */ n) => n.id === id).name).toBe(via));
    const before = snap();
    const out = await S().renameNPC(at(), word);
    expect(out?.refused, `"${via}" to "${word}": refused (the word stands in another's text)`).toMatchObject({ name: word, kind: 'text' });
    expect(snap(), 'nothing moved').toBe(before);
  }
  it('C dp-town-2, the brewer: "Old Base", then "Base" (the simulation trace\'s "Base chance 19% lifted ...")', async () => {
    await viaThenWord(born.town2, 'Masao Deng (the brewer)', 'Old Base', 'Base');
  });
  it('C dp-town-2, the warehouse factor: "Base the Elder", then "Base"', async () => {
    await viaThenWord(born.town2, 'Masao Deng (the warehouse factor)', 'Base the Elder', 'Base');
  });
  it('C dp-hamlet-139, the stable keeper: "Every Fang Sun", then "Every" (another\'s impression "Every favour has a fee", a history effect, the trace)', async () => {
    await viaThenWord(born.hamlet139, STABLE, 'Every Fang Sun', 'Every');
  });
});

describe('K12-S41: THE NAMED LIMIT the deletion brings (a printed refusal rather than text silently moved)', () => {
  // RE-PICKED BY THE PREMISE (2026-12-14, NAME FORMS D 4): the Mesoamerican-inspired row names dp-hamlet-118's people by one name or
  // a day name read whole, so no surname stands alone there; dp-hamlet-170 (Velikoko, slavic, a culture no lane wires) is the lowest
  // plan-C hamlet of celtic or slavic whose prominent tie names one of its two people later by the surname alone, a surname no other
  // card bears (was dp-hamlet-118, Jade Ahau). RE-AIMED BY CARD ID (2026-12-14, NAME FORMS MEET 2, the fourth lane met; T-16 point
  // 1 (d)): the Slavic-inspired row names the same card (`npc_shepherd`) "Bogdan Vasilkov", and the premise holds on it (was "Isidor
  // Volkov" to "Volkov")
  it('C dp-hamlet-170: "Bogdan Vasilkov" to "Vasilkov" (his surname alone) is REFUSED: his own later mention "Vasilkov" stands in `prominentRelationship.full`, a home that does not say by id it means him', async () => {
    const rec = born.hamlet170;
    expect(String(rec.prominentRelationship?.full || ''), 'the premise: his later mention in the prominent tie').toMatch(/(?<![\p{L}])Vasilkov(?![\p{L}])/u);
    expect((await refused(rec, 'Bogdan Vasilkov', 'Vasilkov')).kind).toBe('text');
  });
});
