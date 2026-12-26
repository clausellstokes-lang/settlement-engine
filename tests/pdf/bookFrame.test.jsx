/** @vitest-environment node */
/**
 * bookFrame.test.jsx: THE FRAME OF THE PRINTED DOSSIER (2026-12-26). Read from the renderer's own layout: the size and the paper reach every
 * sheet; the leaves take turns as in a bound book; a picture that is missing leaves a bare sheet and no error; every page under a tab begins a
 * sheet of its own, behind the tab's title sheet; what one document knows does not reach the next, which the worker draws with the same modules;
 * and the file has a language, bookmarks, and a place for every link.
 */
import React from 'react';
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { beforeAll, describe, expect, test } from 'vitest';
import { Font, renderToBuffer } from '@react-pdf/renderer';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');
const FONTS = join(ROOT, 'public/fonts');
// The on-disk fonts before the PDF module's own registration, as fullDocByteRender.test.js registers them.
Font.register({ family: 'Lora', fonts: [
  { src: join(FONTS, 'Lora-Regular.ttf'), fontWeight: 400 }, { src: join(FONTS, 'Lora-Bold.ttf'), fontWeight: 700 },
  { src: join(FONTS, 'Lora-Italic.ttf'), fontWeight: 400, fontStyle: 'italic' }, { src: join(FONTS, 'Lora-BoldItalic.ttf'), fontWeight: 700, fontStyle: 'italic' }] });
Font.register({ family: 'Nunito', fonts: [
  { src: join(FONTS, 'Nunito-Regular.ttf'), fontWeight: 400 }, { src: join(FONTS, 'Nunito-Bold.ttf'), fontWeight: 700 },
  { src: join(FONTS, 'Nunito-ExtraBold.ttf'), fontWeight: 800 }, { src: join(FONTS, 'Nunito-Italic.ttf'), fontWeight: 400, fontStyle: 'italic' }] });

const jpeg = (/** @type {string} */ name) => `data:image/jpeg;base64,${readFileSync(join(ROOT, 'public/print', `${name}.jpg`)).toString('base64')}`;
/** @type {any} */ let SettlementPDF; /** @type {any} */ let theme; /** @type {any} */ let headLine; /** @type {any} */ let village; /** @type {any} */ let art;

beforeAll(async () => {
  ({ SettlementPDF } = await import('../../src/pdf/SettlementPDF.jsx')); theme = await import('../../src/pdf/theme.js');
  ({ headLine } = await import('../../src/pdf/primitives/PageChrome.jsx'));
  const { generateSettlementPipeline } = await import('../../src/generators/generateSettlementPipeline.js');
  const { normalizeSettlement } = await import('../../src/domain/normalizeSettlement.js');
  village = normalizeSettlement(generateSettlementPipeline({ settType: 'village', culture: 'germanic' }, null, { seed: 'book-frame', customContent: {} }));
  art = { leaves: { hair1: jpeg('leaf-hair-1'), hair2: jpeg('leaf-hair-2'), flesh1: jpeg('leaf-flesh-1'), flesh2: jpeg('leaf-flesh-2') }, cover: jpeg('cover-village'),
    titles: { Summary: jpeg('title-summary'), Systems: jpeg('title-systems'), World: jpeg('title-world'), Notes: jpeg('title-notes') } };
}, 60_000);

/** A document as the renderer laid it out, and its bytes. @param {any} props */
async function printed(props) {
  /** @type {any} */ let layout = null;
  const bytes = await renderToBuffer(React.cloneElement(SettlementPDF(props), { onRender: (/** @type {any} */ r) => { layout = r._INTERNAL__LAYOUT__DATA_; } }));
  return { sheets: layout.children, bytes };
}
const within = (/** @type {any} */ node, /** @type {(n: any) => boolean} */ is, /** @type {any[]} */ out = []) => { if (is(node)) out.push(node); for (const c of node.children || []) within(c, is, out); return out; };
const wordsOf = (/** @type {any} */ node) => within(node, (n) => n.type === 'TEXT').map((t) => (t.lines || []).map((/** @type {any} */ l) => l.string).join(' ').trim()).filter(Boolean);
const pictures = (/** @type {any} */ sheet) => within(sheet, (n) => n.type === 'IMAGE').map((n) => n.props.src);
const seal = (/** @type {string} */ src) => src.startsWith('data:image/png');

describe('the frame of the printed dossier', () => {
  /** @type {any} */ let vellum; /** @type {any} */ let plain;
  beforeAll(async () => { vellum = await printed({ settlement: village, art, creationDate: 0 }); plain = await printed({ settlement: village, art, sheetSize: 'LETTER', paper: 'plain', creationDate: 0 }); }, 110_000);

  test('the size and the paper reach every sheet', () => {
    expect(vellum.sheets.length).toBeGreaterThan(15);
    for (const s of vellum.sheets) { expect([Math.round(s.box.width), Math.round(s.box.height)]).toEqual([595, 842]); expect(s.style.backgroundColor).toBe(theme.PAPER); }
    expect(plain.sheets.length).toBeGreaterThan(15);
    for (const s of plain.sheets) { expect([s.box.width, s.box.height]).toEqual([612, 792]); expect(s.style.backgroundColor).toBe(theme.PLAIN); }
  });

  test('plain paper has no picture but the seal, though pictures were handed', () => {
    for (const s of plain.sheets) expect(pictures(s).filter((p) => !seal(p))).toEqual([]);
    expect(pictures(plain.sheets[0]).filter(seal)).toHaveLength(1);
  });

  test('on vellum every sheet has one ground: the cover its painting, a title sheet its map, every other the leaf of its place in the book', () => {
    const { hair1, hair2, flesh1, flesh2 } = art.leaves; let titles = 0;
    vellum.sheets.forEach((/** @type {any} */ s, /** @type {number} */ i) => {
      const n = i + 1; const [ground, ...more] = pictures(s).filter((p) => !seal(p));
      expect(more, `sheet ${n} has one ground`).toEqual([]);
      if (n === 1) { expect(ground).toBe(art.cover); return; }
      if (Object.values(art.titles).includes(ground)) { titles += 1; return; }
      const opening = Math.floor(n / 2);
      expect((opening % 2 ? [hair1, hair2] : [flesh1, flesh2]).includes(ground), `sheet ${n}: the side of the skin its opening shows`).toBe(true);
      const before = pictures(vellum.sheets[i - 1]).filter((p) => !seal(p))[0];
      expect(ground, `sheet ${n} is not the sheet before it`).not.toBe(before); // anchored: the ground was found among the leaves on the line above
    });
    expect(titles, 'Summary, Systems and World each have a title sheet').toBe(3);
  });

  test('each picture is held once in the file, however many sheets it lies on', () => {
    const text = vellum.bytes.toString('latin1');
    const jpegs = (text.match(/\/Filter \/DCTDecode/g) || text.match(/DCTDecode/g) || []).length;
    expect(jpegs, 'four leaves, one cover, three title sheets').toBe(8);
  });

  test('a missing picture leaves a bare sheet in the vellum\'s own tone, and the same sheets', async () => {
    const bare = await printed({ settlement: village, creationDate: 0 });
    expect(bare.sheets).toHaveLength(vellum.sheets.length);
    for (const s of bare.sheets) { expect(pictures(s).filter((p) => !seal(p))).toEqual([]); expect(s.style.backgroundColor).toBe(theme.PAPER); }
    const half = await printed({ settlement: village, art: { leaves: { ...art.leaves, hair1: null }, cover: null, titles: null }, creationDate: 0 });
    expect(half.sheets).toHaveLength(vellum.sheets.length);
  }, 110_000);

  test('every page begins a sheet of its own under its tab, and Contents and the title sheets give its number', () => {
    const at = new Map(); vellum.sheets.forEach((/** @type {any} */ s, /** @type {number} */ i) => within(s, (n) => typeof n.props?.id === 'string' && n.props.id.startsWith('chapter-')).forEach((n) => { if (!at.has(n.props.id)) at.set(n.props.id, i + 1); }));
    expect(at.size).toBeGreaterThan(14);
    expect(new Set(at.values()).size, 'no two pages begin on one sheet').toBe(at.size);
    const rows = within(vellum.sheets[1], (n) => n.type === 'LINK').map((l) => [l.props.src.slice(1), Number(wordsOf(l).at(-1))]);
    expect(rows).toEqual([...at.entries()]);
    const listed = vellum.sheets.filter((/** @type {any} */ s) => String(s.props.id).startsWith('part-')).flatMap((/** @type {any} */ s) => within(s, (n) => n.type === 'LINK').map((l) => [l.props.src.slice(1), Number(wordsOf(l).at(-1))]));
    expect(listed).toEqual([...at.entries()]);
  });

  test('every link leads somewhere', () => {
    const ids = new Set(); vellum.sheets.forEach((/** @type {any} */ s) => within(s, (n) => !!n.props?.id).forEach((n) => ids.add(`#${n.props.id}`)));
    const links = vellum.sheets.flatMap((/** @type {any} */ s) => within(s, (n) => typeof n.props?.src === 'string' && n.props.src.startsWith('#')).map((n) => n.props.src));
    expect(links.length).toBeGreaterThan(40);
    expect(links.filter((/** @type {string} */ l) => !ids.has(l))).toEqual([]);
  });

  test('a second document in the same worker shows nothing of the first', async () => {
    const alone = plain.sheets.map(wordsOf);
    await printed({ settlement: village, variant: 'campaign_state', creationDate: 0 }); // fewer pages, so other numbers
    const after = (await printed({ settlement: village, art, sheetSize: 'LETTER', paper: 'plain', creationDate: 0 })).sheets.map(wordsOf);
    expect(after).toEqual(alone);
    const same = await Promise.all([printed({ settlement: village, sheetSize: 'LETTER', paper: 'plain', creationDate: 0 }), printed({ settlement: village, creationDate: 0 })]);
    expect(same[0].sheets.map(wordsOf), 'nor does one drawn beside it').toEqual(alone);
  }, 110_000);

  test('the file says its language and has the four tabs and their pages as bookmarks', () => {
    const text = vellum.bytes.toString('latin1');
    expect(text).toContain('/Lang (en-GB)');
    const marks = vellum.sheets.flatMap((/** @type {any} */ s) => within(s, (n) => !!n.props?.bookmark).map((n) => n.props.bookmark));
    const tabs = marks.filter((/** @type {any} */ m) => !m.parent);
    expect(tabs.map((/** @type {any} */ m) => m.title)).toEqual(['Summary', 'Systems', 'World']);
    for (const m of marks.filter((/** @type {any} */ x) => x.parent)) expect(tabs.map((/** @type {any} */ t) => t.ref), m.title).toContain(m.parent);
    expect(marks.length - tabs.length).toBeGreaterThan(14);
    expect(text).toContain('/Outlines');
  });

  test('the head of a sheet fits beside the tabs: the name whole, or cut, and never without its page and "continued"', () => {
    expect(headLine('Ashford', '', 230)).toBe('Ashford');
    expect(headLine('Ashford', 'Overview', 230)).toBe('Ashford · Overview, continued');
    expect(headLine('Ashford under the Hill', 'Rumours in Ashford under the Hill', 230)).toBe('Rumours in Ashford under the Hill, continued');
    const long = headLine('The Free and Sovereign Harbour of Saint Bartholomew', 'Resources', 230);
    expect(long).toMatch(/^The Free .*… · Resources, continued$/);
    expect(long.length * 8.8 * 0.56).toBeLessThanOrEqual(232);
  });

  test('nothing under src/pdf holds a hook, a context, a late import or a path to a picture', () => {
    const files = readdirSync(join(ROOT, 'src/pdf'), { recursive: true }).map(String).filter((f) => /\.jsx?$/.test(f));
    expect(files.length).toBeGreaterThan(45);
    for (const f of files) {
      const code = readFileSync(join(ROOT, 'src/pdf', f), 'utf8').replace(/\/\*[\s\S]*?\*\/|(^|\s)\/\/[^\n]*/g, '');
      expect(code.match(/\buse(?:Context|State|Ref|Memo|Effect|Reducer)\s*\(|createContext|\bimport\(|public\/|\.jpg/g) || [], f).toEqual([]);
    }
  });
});
