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
import { npcRenameChanges } from '../../src/domain/factionRename.js';
import { localNpcId, buildDossierEntityIndex } from '../../src/domain/dossier/entityLinks.js';
import { findNpc } from '../../src/domain/events/mutateHelpers.js';
import { personCardsCollide, personLookupKey, personNamingCollision } from '../../src/domain/personRename.js';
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
    expect(await S().renameNPC(idx(S().settlement, 'Li Yang'), 'Li Chen')).toBe(true);
    // the AI copy follows by the save's ordered cosmetic pass (`aiSlice.js :: applyCosmeticRename`); the put-back reads it after
    await vi.waitFor(() => expect(JSON.stringify(S().aiSettlement)).not.toMatch(/Li Yang(?![\p{L}])/u));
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
    const word = await refused(born.hamlet118, 'Itzel Hau (the alewife)', 'The Religious Conflict');
    expect(nameTakenLine(word, 'the name')).toBe('The Religious Conflict already appears in this town\'s text, so the name is unchanged.');
    expect(namingTakenLine(word)).toBe('The Religious Conflict already appears in this town\'s text, so the new person needs another name.');
    const reverse = await refused(born.hamlet139, 'Wen Wang', 'Peiyun Yang (the smith)');
    expect(reverse).toMatchObject({ holder: 'Peiyun Yang', readsAs: true });
    expect(nameTakenLine(reverse, 'Name')).toBe('Peiyun Yang would also read as Peiyun Yang (the smith), so Name is unchanged.');
    expect(namingTakenLine(reverse)).toBe('Peiyun Yang would also read as Peiyun Yang (the smith), so the new person needs another name.');
    const form = await refused(born.hamlet139, 'Wen Wang', 'Fang Sun');
    expect(form.readsAs).toBeFalsy();
    expect(nameTakenLine(form, 'Name')).toMatch(/^Fang Sun is already how this town names Fang Sun \(the (dairy farmer|stable keeper)\), so Name is unchanged\.$/);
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
