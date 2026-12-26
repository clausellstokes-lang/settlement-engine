/**
 * @vitest-environment jsdom
 *
 * tests/pdf/customRitesPdfChapter.test.jsx — POINT 128 U3 (b) (PAGE TRUTH; the chair's ruling of 06:42 UTC 2026-11-30,
 * RULINGS-128 "U3's shape", (b) PDF): IN AN UNLIT TOWN, THE TRADITIONS CHAPTER PRINTS THE DM'S RITES, AND ONLY THEM.
 *
 * The chapter is mirror-only (DESIGN_TRADITIONS §12), so an unlit town's export printed none of the rites the DM wrote,
 * though the tab shows them. The cure: the exporter hands the document the DM's library as plain rows, and an UNLIT town
 * that has some prints the chapter with ONLY those (the generated founding preview stays out, so §12 holds for generated
 * rows); a DM's rite has no window, so no "Kept in" line, and the headline that speaks of a founding rite is not printed
 * over them. No rites: no chapter, as before. A LIT town is unchanged, with the DM's rites or without.
 * SET TO THE NEW TRUTH 2026-12-26 (docs/chair/2026-12-26/pdf-look/ORDER.md, ruling 7): one page "Traditions" for every case, as the
 * site shows it, so an unlit town prints its founding preview too, with the DM's rites after it; the first two cases hold that.
 * The real exporter runs (the renderer's `pdf` captured, as cardVoicePdfSample does); PDF components are hook-free
 * functions, executed and read as text leaves (traditionsSection's idiom).
 * THE MUTANT: the exporter not handing the rows on (customTraditions dropped from the props) reds the first arm.
 */
import { beforeAll, afterAll, describe, expect, it, vi } from 'vitest';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';

const renderedElements = [];
vi.mock('@react-pdf/renderer', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    pdf: (element) => {
      renderedElements.push(element);
      return { toBlob: async () => new Blob(['%PDF-'], { type: 'application/pdf' }) };
    },
  };
});

const origCreate = globalThis.URL.createObjectURL;
const origRevoke = globalThis.URL.revokeObjectURL;
beforeAll(() => {
  globalThis.URL.createObjectURL = () => 'blob:pdf';
  globalThis.URL.revokeObjectURL = () => {};
});
afterAll(() => {
  globalThis.URL.createObjectURL = origCreate;
  globalThis.URL.revokeObjectURL = origRevoke;
});

/** The text leaves of an element tree, function components executed (they are hook-free). */
function collectText(node, out = []) {
  if (node == null || typeof node === 'boolean') return out;
  if (typeof node === 'string' || typeof node === 'number') { out.push(String(node)); return out; }
  if (Array.isArray(node)) { for (const n of node) collectText(n, out); return out; }
  if (typeof node === 'object') {
    if (typeof node.type === 'function') return collectText(node.type(node.props), out);
    return collectText(node.props?.children, out);
  }
  return out;
}
/** The elements of `type` in a tree, WITHOUT executing function components (the document's own chapter list). */
function elementsOf(node, type, out = []) {
  if (node == null || typeof node !== 'object') return out;
  if (Array.isArray(node)) { for (const n of node) elementsOf(n, type, out); return out; }
  if (node.type === type) out.push(node);
  return elementsOf(node.props?.children, type, out);
}

const CUSTOM = Object.freeze([
  Object.freeze({ id: 'lantern-night', name: 'Lantern Night', motifElement: 'harvest', motifAct: 'feast' }),
  Object.freeze({ id: 't1', name: 'The Salt Vigil', motifElement: 'tide', motifAct: 'vigil', epithet: 'kept since the first tide turned' }),
]);

async function setup() {
  const pipe = await import('../../src/generators/generateSettlementPipeline.js');
  const dens = await import('../../src/domain/density/densityCreateBoundary.js');
  await dens.loadGenerationLawPayloads();
  const { generateSettlementPDF } = await import('../../src/utils/generateSettlementPDF.js');
  const { SettlementPDF } = await import('../../src/pdf/SettlementPDF.jsx');
  const { Traditions } = await import('../../src/pdf/sections/Traditions.jsx');
  const { shownTraditionsOf } = await import('../../src/domain/traditions/shownTraditions.js');
  const { deriveFoundingTraditions } = await import('../../src/domain/traditions/genesis.js');
  const town = pipe.generateSettlementPipeline(dens.birthConfig({ settType: 'city' }), null, { seed: 'dp-city-4', customContent: {} });
  /** the document the real exporter renders @param {Record<string, unknown>} s @param {Record<string, unknown>} [options] */
  const exported = async (s, options) => {
    renderedElements.length = 0;
    // the chapter is canon-only by its variant rule (variants.js 'if-canon'), as on a canon save and the frozen card
    await generateSettlementPDF(s, { phase: 'canon', ...(options || {}) });
    expect(renderedElements, 'one document rendered').toHaveLength(1);
    return renderedElements[0];
  };
  /** the Traditions chapters the document holds, and their text @param {any} doc */
  const chaptersOf = (doc) => elementsOf(SettlementPDF(doc.props), Traditions);
  return { town, exported, chaptersOf, shownTraditionsOf, deriveFoundingTraditions };
}

describe('POINT 128 U3 (b): the PDF\'s Traditions chapter in an unlit town prints what its page shows, the DM\'s rites with it', () => {
  it('C dp-city-4, unlit, two rites of the DM\'s: the chapter prints both after the founding preview, neither with a week, and no headline', async () => {
    const { town, exported, chaptersOf, shownTraditionsOf } = await setup();
    // PRECONDITION: an unlit town (no mirror), whose tab shows a generated founding preview beside the DM's rites
    expect(Array.isArray(town.traditions) && town.traditions.length > 0).toBe(false);
    const generated = (shownTraditionsOf(town, [])?.recs ?? []).map((r) => String(r.name));
    expect(generated.length).toBeGreaterThan(0);

    const doc = await exported(town, { customTraditions: CUSTOM });
    expect(doc.props.customTraditions).toEqual(CUSTOM.map((c) => ({ id: c.id, name: c.name, motifElement: c.motifElement, motifAct: c.motifAct, epithet: c.epithet })));
    const chapters = chaptersOf(doc);
    expect(chapters).toHaveLength(1);
    const said = collectText(chapters[0]);
    const joined = said.join(' | ');
    for (const c of CUSTOM) expect(joined).toContain(c.name);
    expect(joined).toContain('kept since the first tide turned');
    for (const name of generated) expect(joined, 'a rite that is not printed stands before nothing').toContain(name);
    for (const name of generated) expect(joined.indexOf(name), `${name} stands before the DM's rites`).toBeLessThan(joined.indexOf(CUSTOM[0].name));
    // the DM's rites stand last: nothing from the first of them on speaks of a week
    expectAbsentWithAnchor(said.slice(said.indexOf(CUSTOM[0].name)).join(' | '), 'Kept in', 'The Salt Vigil', 'a DM\'s rite has no window');
    expect(said.filter((w) => w.includes('Kept in')).length, 'the founding rites have theirs').toBeGreaterThan(0);
    expectAbsentWithAnchor(joined, 'its founding rite', 'Lantern Night', 'the headline of a lit town\'s register');
    // a DM's rite's own card prints the quote the screen plans for it, keyed as the tab keys an unlit row (element.act):
    // Lantern Night alone is R3-6's plant on this town (its card speaks); beside the Salt Vigil the plan gives it none
    const lone = await exported(town, { customTraditions: [CUSTOM[0]] });
    const key = `tradition:${CUSTOM[0].motifElement}.${CUSTOM[0].motifAct}`;
    expect(Object.keys(lone.props.voiceQuotes || {}), 'the DM\'s rite speaks on dp-city-4').toContain(key);
    expect(collectText(chaptersOf(lone)).join(' | ')).toContain(String(lone.props.voiceQuotes[key].text));
  }, 120_000);

  it('unlit with no rite of the DM\'s (none, or an empty library): the founding preview alone, as its page shows it', async () => {
    const { town, exported, chaptersOf, shownTraditionsOf } = await setup();
    const generated = shownTraditionsOf(town, []).recs.map((r) => String(r.name));
    for (const options of [undefined, { customTraditions: [] }, { customTraditions: null }]) {
      const doc = await exported(town, options);
      expect(doc.props.customTraditions).toBeNull();
      const said = collectText(chaptersOf(doc));
      for (const name of generated) expect(said).toContain(name);
      for (const c of CUSTOM) expect(said).not.toContain(c.name); // anchored: the founding rites are asserted on the same words above
    }
  }, 120_000);

  it('a LIT town is unchanged: the same chapter, its mirror alone, with the DM\'s rites or without', async () => {
    const { town, exported, chaptersOf, deriveFoundingTraditions } = await setup();
    const lit = { ...town, traditions: deriveFoundingTraditions(town) };
    expect(lit.traditions.length).toBeGreaterThan(0);
    const without = collectText(chaptersOf(await exported(lit))).join(' | ');
    const withRites = collectText(chaptersOf(await exported(lit, { customTraditions: CUSTOM }))).join(' | ');
    expect(without).toContain('its founding rite');
    expect(without).toContain('Kept in');
    // the quotes differ with the rites (the plan's), so compare the chapter's text with its quote lines read from each document
    const strip = (text, doc) => Object.values(doc.props.voiceQuotes || {}).reduce((t, q) => t.split(String(q.text)).join('<quote>'), text);
    const docWithout = await exported(lit);
    const docWith = await exported(lit, { customTraditions: CUSTOM });
    expect(strip(collectText(chaptersOf(docWith)).join(' | '), docWith)).toEqual(strip(collectText(chaptersOf(docWithout)).join(' | '), docWithout));
    for (const c of CUSTOM) expectAbsentWithAnchor(withRites, c.name, lit.traditions[0].name, 'a lit town prints its mirror alone (the named residue (e))');
  }, 120_000);
});

/**
 * EVERY OWNER VARIANT, ANY PHASE (READER 128's finding 6; the chair's ruling 128-S7 F6). U3 (b) printed the DM's rites
 * only where the variant's `traditions` row is 'if-canon' AND the phase is canon: a draft export (every draft save, and a
 * frozen draft) printed none, though the tab and the session sheet show them. RULED: every OWNER-facing variant of an unlit
 * town prints them; a players' variant prints none. Every variant today is the owner's (variants.js says who reads each).
 * Red at 89a265c19: 6 of the 8 (variant, phase) pairs printed no chapter. THE MUTANT: dmRitesChapterVisible gated on the
 * phase again reds the draft pairs.
 */
describe('POINT 128 (128-S7 F6): an unlit town\'s DM rites print in every variant the owner reads, in any phase', () => {
  it('C dp-city-4, unlit, the DM\'s two rites: one Traditions chapter with both, for each variant in draft and in canon', async () => {
    const { town, exported, chaptersOf } = await setup();
    const { PDF_VARIANTS, dmRitesChapterVisible } = await import('../../src/pdf/variants.js');
    const pairs = [];
    for (const variant of Object.keys(PDF_VARIANTS)) {
      for (const phase of ['draft', 'canon']) {
        const doc = await exported(town, { customTraditions: CUSTOM, variant, phase });
        const chapters = chaptersOf(doc);
        const text = collectText(chapters).join(' | ');
        pairs.push([variant, phase, chapters.length, CUSTOM.every((c) => text.includes(c.name))]);
      }
    }
    expect(pairs).toEqual(Object.keys(PDF_VARIANTS).flatMap((v) => [[v, 'draft', 1, true], [v, 'canon', 1, true]]));
    for (const variant of Object.keys(PDF_VARIANTS)) {
      expect(PDF_VARIANTS[variant].audience, `${variant} says who reads it`).toBe('owner');
      expect(dmRitesChapterVisible({ variant, lit: false, dmRites: 2 })).toBe(true);
      expect(dmRitesChapterVisible({ variant, lit: false, dmRites: 0 })).toBe(false);
      expect(dmRitesChapterVisible({ variant, lit: true, dmRites: 2 })).toBe(false);
    }
  }, 240_000);
});

/**
 * ONLY THE AUTHORED FIELDS REACH THE DOCUMENT (READER 128's finding 8, mutant M18; the chair's ruling 128-S7 F8): no test
 * planted an unauthored field on a rite, so handing the document every field (`...c` in customRitesForPrint) survived.
 * THE MUTANT M18 reds this arm.
 */
describe('POINT 128 U3 (b) (128-S7 F8): a rite reaches the PDF with its five authored fields and nothing else', () => {
  it('a planted field on a DM\'s rite (a note, an owner id, a nested object) reaches nothing in the document', async () => {
    const { town, exported } = await setup();
    const planted = [{ ...CUSTOM[1], dmNote: 'PLANTED-NOTE', ownerId: 'PLANTED-OWNER', extra: { deep: 'PLANTED-DEEP' } }];
    const doc = await exported(town, { customTraditions: planted });
    expect(doc.props.customTraditions).toEqual([{ id: 't1', name: 'The Salt Vigil', motifElement: 'tide', motifAct: 'vigil', epithet: 'kept since the first tide turned' }]);
    expectAbsentWithAnchor(JSON.stringify(doc.props.customTraditions), 'PLANTED', 'The Salt Vigil', 'no unauthored field reaches the document');
  }, 120_000);
});

/**
 * THE TIMELINE PACKET SAYS WHAT IT PRINTS (READER 128 DELTA's finding 3; the chair's ruling 128-S14 (2)). F6 (kept) prints
 * an unlit town's DM rites in every owner variant, the Timeline Packet included, so its description "…timeline only." was
 * false. The description now names the traditions and when they print; this arm holds it against the packet itself: an
 * unlit town with the DM's rites prints them, a LIT town prints no Traditions chapter (its row is `false`), in either phase.
 * Red at fea8cff6b (the old description). The owner's veto (OWNER-VETO-128b.md).
 */
describe('POINT 128 (128-S14 (2)): the Timeline Packet\'s description is true of what it prints', () => {
  it('unlit with the DM\'s rites: their chapter; lit: no Traditions chapter; the description says exactly that', async () => {
    const { town, exported, chaptersOf, deriveFoundingTraditions, shownTraditionsOf } = await setup();
    const { PDF_VARIANTS } = await import('../../src/pdf/variants.js');
    expect(PDF_VARIANTS.timeline_packet.description)
      .toBe('Lean recap: cover, current state, the timeline, and your own traditions where the town has none of its own. For reviewing what changed.');
    const lit = { ...town, traditions: deriveFoundingTraditions(town) };
    const generated = shownTraditionsOf(town, []).recs.map((r) => String(r.name));
    expect(generated.length).toBeGreaterThan(0);
    for (const phase of ['draft', 'canon']) {
      const unlitText = collectText(chaptersOf(await exported(town, { customTraditions: CUSTOM, variant: 'timeline_packet', phase }))).join(' | ');
      for (const c of CUSTOM) expect(unlitText).toContain(c.name);
      // 2026-12-26: the packet says "your own traditions", so the founding preview the other files print stays out of it
      for (const name of generated) expectAbsentWithAnchor(unlitText, name, CUSTOM[0].name, 'the founding preview in the Timeline Packet');
      expect(chaptersOf(await exported(lit, { customTraditions: CUSTOM, variant: 'timeline_packet', phase }))).toEqual([]);
    }
  }, 240_000);
});

