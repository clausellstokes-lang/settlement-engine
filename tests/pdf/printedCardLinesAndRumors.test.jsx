/** @vitest-environment node */
/**
 * tests/pdf/printedCardLinesAndRumors.test.jsx: THE PRINTED DOSSIER FOLLOWS THE MAKER'S PAGE (the owner's order of
 * 2026-12-14, N-145 point 5 (a); PRINTED MEASURE 1, the plan the chair signed, row P1).
 *
 * The settlement's PDF is made by its own entry point (`utils/generateSettlementPDF.js`), the renderer's `pdf()` caught so
 * the document's element tree is walked as the PDF's own tests walk a chapter (every function component executed).
 *   1. THE TWO LINES: every person card the Canon Dossier prints carries the roots' line and the bond's line the maker's
 *      page prints for that person (`rootsLineOf`, `bondLineOf`), letter for letter, or none.
 *   2. THE CHAPTER OF RUMORS: every rumor the maker's tab shows (`townRumorWordsOf`) stands in the chapter headed
 *      "Rumors in <town>", in the tab's order, with its telling, where it is heard, and the tab's label "Off the record" (it was "DM truth"),
 *      "<kind>. <what is so>", "<tab>: <card>"; the contents carry the same head; a town with none has no chapter.
 *   3. THE VARIANTS: the Timeline Packet and the Campaign State print no such line and no rumor.
 *   4. THE WORKER CARRIES NO TABLE: the render worker's closure reaches neither line's module and nothing of the rumors.
 */
import { curlyMarks } from '../../src/domain/display/curlyMarks.js';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { importClosure, FOLLOW_ALL } from '../helpers/routeClosure.js';

vi.mock('../../src/lib/analytics.js', async (o) => ({ ...(await o()), track: () => {} }));
vi.mock('../../src/lib/researchCapture.js', async (o) => ({ ...(await o()), captureFingerprint: () => {} }));
/** @type {{ el: any }} */ const CAUGHT = { el: null };
vi.mock('@react-pdf/renderer', async (o) => ({
  ...(await o()),
  pdf: (/** @type {any} */ el) => { CAUGHT.el = el; return { toBlob: async () => new Blob(['%PDF']) }; },
}));

import { generateSettlementPDF } from '../../src/utils/generateSettlementPDF.js';
import { rootsLineOf } from '../../src/domain/voices/roots.js';
import { bondLineOf } from '../../src/domain/voices/bonds.js';
import { townRumorWordsOf } from '../../src/domain/rumors/rumorWords.js';
import { normalizeSettlement } from '../../src/domain/normalizeSettlement.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';

/** Every element under a react(-pdf) tree, function components executed. @param {any} node @param {(n: any) => boolean} pred @param {any[]} acc */
const find = (node, pred, acc = []) => {
  if (node == null || typeof node !== 'object') return acc;
  if (Array.isArray(node)) { for (const n of node) find(n, pred, acc); return acc; }
  if (pred(node)) acc.push(node);
  if (typeof node.type === 'function') return find(node.type(node.props), pred, acc);
  return find(node.props?.children, pred, acc);
};
/** Every string a subtree prints. @param {any} node @param {string[]} acc @returns {string[]} */
const texts = (node, acc = []) => {
  if (node == null || typeof node === 'boolean') return acc;
  if (typeof node === 'string' || typeof node === 'number') { acc.push(String(node)); return acc; }
  if (Array.isArray(node)) { for (const n of node) texts(n, acc); return acc; }
  if (typeof node !== 'object') return acc;
  if (typeof node.type === 'function') return texts(node.type(node.props), acc);
  return texts(node.props?.children, acc);
};
/** The entry of a person who has all their fields; the members and those in no power have no roots' line (2026-12-26: one form of entry for everybody). */
const CARD = (/** @type {any} */ n) => n.type.name === 'Person' && !n.props.brief;

/** @type {Array<{ seed: string, s: any }>} */ const towns = [];
beforeAll(async () => {
  await loadGenerationLawPayloads();
  for (const [seed, settType] of [['pm1-lines-village', 'village'], ['pm1-lines-town', 'town'], ['pm1-lines-city', 'city']]) {
    towns.push({ seed, s: normalizeSettlement(generateSettlementPipeline(birthConfig({ settType }), null, { seed, customContent: {} })) });
  }
  globalThis.document = /** @type {any} */ ({ createElement: () => ({ click() {} }), body: { appendChild() {}, removeChild() {} } });
  URL.createObjectURL = () => 'blob:pm1';
  URL.revokeObjectURL = () => {};
}, 180_000);

/** The document the entry point hands the renderer. @param {any} s @param {string} variant */
async function printed(s, variant) {
  CAUGHT.el = null;
  await generateSettlementPDF(s, { phase: 'canon', variant, eventLog: [], faithUnlocked: true });
  return CAUGHT.el;
}

describe('the printed dossier: the two lines of a person card', () => {
  it('1. every person card the Canon Dossier prints carries the maker\'s roots\' line and bond\'s line, letter for letter, or none', async () => {
    let cards = 0; let withRoots = 0; let withBond = 0;
    const dossiers = [];
    for (const { seed, s } of towns) dossiers.push({ seed, s, doc: await printed(s, 'canon_dossier') });
    expectNoSeedFailures(collectSeedFailures(dossiers, ({ seed, s, doc }) => {
      const byId = new Map((s.npcs || []).map((/** @type {any} */ n) => [String(n.id), n]));
      const every = new Set((s.npcs || []).flatMap((/** @type {any} */ n) => [rootsLineOf(s, n), bondLineOf(s, n)]).filter(Boolean));
      for (const card of find(doc, (n) => typeof n.type === 'function' && CARD(n))) {
        const npc = byId.get(String(card.props.npc?.id));
        expect(npc, `${seed}: a printed card's person is the town's`).toBeTruthy();
        cards += 1;
        const said = texts(card);
        const roots = rootsLineOf(s, npc); const bond = bondLineOf(s, npc);
        const want = [roots, bond].filter(Boolean);
        // the two run on in one line
        if (want.length) expect(said, `${seed}: ${npc.name}'s card`).toContain(want.join(' '));
        const own = said.filter((t) => t !== want.join(' '));
        expect(own.filter((t) => [...every].some((line) => t.includes(line))), `${seed}: ${npc.name}'s card holds its own lines and no other`).toEqual([]);
        if (roots) withRoots += 1;
        if (bond) withBond += 1;
      }
    }), 'every printed card holds its own lines and no other');
    expect(cards).toBeGreaterThan(10);
    expect(withRoots).toBeGreaterThan(0);
    expect(withBond).toBeGreaterThan(0);
  }, 300_000);

  it('2. the Canon Dossier holds the chapter "Rumors in <town>": every rumor of the maker\'s tab, in its order, with the tab\'s fold', async () => {
    let rumors = 0;
    const dossiers = [];
    for (const { seed, s } of towns) dossiers.push({ seed, s, doc: await printed(s, 'canon_dossier') });
    expectNoSeedFailures(collectSeedFailures(dossiers, ({ seed, s, doc }) => {
      const words = townRumorWordsOf(s);
      const chapters = find(doc, (n) => typeof n.type === 'function' && n.type.name === 'TownRumors');
      const head = `Rumours in ${s.name}`; // SPELLING 3 (K), the chair's ruling of 01:49 UTC on 2026-12-20: the chapter heads as the tab does
      if (!words.length) { expect(chapters, `${seed}: no rumor, no chapter`).toEqual([]); return; }
      expect(chapters.length, `${seed}: one chapter`).toBe(1);
      const said = texts(chapters[0]).join('');
      expect(said.startsWith(head) || said.includes(head), `${seed}: the chapter's head`).toBe(true);
      expect(texts(doc).filter((t) => t === head).length, `${seed}: the head in the contents and on the chapter`).toBeGreaterThanOrEqual(2);
      let at = 0;
      for (const w of words) {
        // 2026-12-26: on paper a person has an entry and no card, so the one line that sends the reader there names the entry
        const so = w.so.replace(/ on their card\.$/, ' in their entry under NPCs.');
        for (const part of [w.telling, w.heard, 'Off the record', `${w.kind}. ${so}`, `${w.card.tab}: ${w.card.name}`]) {
          const i = said.indexOf(curlyMarks(part), at);
          expect(i, `${seed}: "${part}" in its place`).toBeGreaterThanOrEqual(0);
          at = i + part.length;
        }
        rumors += 1;
      }
    }), 'every rumor prints in its town\'s chapter, in order');
    expect(rumors).toBeGreaterThan(5);
  }, 300_000);

  it('2b. a rumour in the maker\'s own words prints its telling, where it is heard and the maker\'s truth: no bare stop for a kind it has not, no bare colon for a card it has not', async () => {
    const { s } = towns[1];
    const own = { ...s, dmNotes: { rumours: { edits: {}, added: [{ id: 'rumour.own.zq1', words: 'A wolf was seen at the ford.', truth: 'A dog, in truth.' }] } } };
    const doc = await printed(own, 'canon_dossier');
    const [chapter] = find(doc, (n) => typeof n.type === 'function' && n.type.name === 'TownRumors');
    const said = texts(chapter);
    const at = said.indexOf('A wolf was seen at the ford.');
    expect(at).toBeGreaterThanOrEqual(0);
    const rest = said.slice(at + 1).map((t) => t.trim());
    // the page's own foot follows the last rumour, and nothing of the rumour's
    expect(rest.slice(1)).toEqual(['Off the record', 'A dog, in truth.', 'SettlementForge']); // RE-AIMED (the owner's words of 2026-12-25: "replace anything that says DM secret only or such immersion breaking language"): was 'DM truth'
  }, 120_000);

  it('3. the Timeline Packet and the Campaign State print no roots\' line, no bond\'s line and no rumor', async () => {
    const sheets = [];
    for (const { seed, s } of towns) for (const variant of ['timeline_packet', 'campaign_state']) sheets.push({ seed, s, variant, said: texts(await printed(s, variant)) });
    expectNoSeedFailures(collectSeedFailures(sheets, ({ seed, s, variant, said }) => {
      const every = new Set([...(s.npcs || []).flatMap((/** @type {any} */ n) => [rootsLineOf(s, n), bondLineOf(s, n)]),
        ...townRumorWordsOf(s).flatMap((w) => [w.telling, w.heard])].filter(Boolean));
      expect(said.filter((t) => every.has(t)), `${seed} ${variant}`).toEqual([]);
    }), 'neither paper prints a roots line, a bond line or a rumor');
  }, 300_000);
});

describe('the PDF render worker carries no table of the printed lines', () => {
  it('4. its closure reaches neither line\'s module and nothing of the rumors', () => {
    const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');
    const { seen } = importClosure([join(ROOT, 'src/utils/pdfRender.worker.js')], FOLLOW_ALL);
    expect(seen.has(join(ROOT, 'src/pdf/SettlementPDF.jsx')), 'the walk reaches the document').toBe(true);
    const bad = [...seen].map((f) => f.slice(ROOT.length + 1).replace(/\\/g, '/'))
      .filter((f) => f === 'src/domain/voices/roots.js' || f === 'src/domain/voices/bonds.js'
        || f.startsWith('src/domain/rumors/') || f.startsWith('src/data/rumors/'));
    expect(bad).toEqual([]);
  });
});
