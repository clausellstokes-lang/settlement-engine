/**
 * tests/security/playerBookWithholdsMakersWords.test.js: A PRINT MADE FOR READERS CARRIES ONLY WHAT THE READERS' RECORD
 * HOLDS; NO PRINT GIVES A READER WHAT THE PAGE WITHHOLDS (the owner's order of 2026-12-14, N-145 point 5; T-7 point 5 (b)).
 *
 * The one print made for readers is the Player Book (`utils/generateWorldBook.js`, mode 'player'), made as its one caller
 * makes it (`CampaignFolder.jsx`: each save's record handed through `printRecordOf(..., { audience: 'owner' })`). The
 * maker's settlement PDF gained, on its person cards, the roots' line and the bond's line, and a chapter of the town's
 * rumors with the maker's fold (PRINTED MEASURE 1, units (i) and (ii)). Over a field of born towns, each held as a save
 * holds it, the Player Book carries, IN ITS COLLECTED MODEL AND IN ITS PAINTED TEXT:
 *   - no roots' line and no bond's line of the maker's record (`rootsLineOf`, `bondLineOf`);
 *   - no rumor's telling and no place it is heard (`townRumorWordsOf`);
 *   - no rumor's kind, what is so, or card (the maker's label, "DM truth" once and "Off the record" now, "<kind>. <what is so>", "<tab>: <card>").
 * The field is not vacuous: it holds towns with each of the three, counted. The reader of the painted text is not
 * vacuous: it finds each town's own name and a shown person's name. Every loop collects its cases and asserts once.
 */
import { rmSync } from 'node:fs';
import { beforeAll, describe, expect, test } from 'vitest';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { normalizeSettlement } from '../../src/domain/normalizeSettlement.js';
import { withPublicProse } from '../../src/domain/display/publicProse.js';
import { composePublicProse } from '../../src/components/new/publicProseCompose.js';
import { printRecordOf } from '../../src/domain/display/printRecord.js';
import { rootsLineOf } from '../../src/domain/voices/roots.js';
import { bondLineOf } from '../../src/domain/voices/bonds.js';
import { townRumorWordsOf } from '../../src/domain/rumors/rumorWords.js';
import { sanitizeJsPdfText } from '../../src/utils/jsPdfText.js';
import { paintedText } from '../helpers/jsPdfPaintedText.js';
import { loadBookFace as loadFace } from '../helpers/bookFaceLoader.js';

const BOOK = '../../src/utils/generateWorldBook.js';
/** The campaign's name gives the file its own name, apart from every other test that paints a Player Book. */
const REALM = 'Readers Print Field';
const FILE = 'world-book-readers-print-field-player.pdf';

/** The field: each size at the store's default dials, and three at the criminal dial with a stress. */
const DIAL = { priorityCriminal: 80, selectedStressesRandom: false, selectedStresses: ['infiltrated'] };
const FIELD = Object.freeze([
  { seed: 'pm2-reader-thorp', settType: 'thorp' },
  { seed: 'pm2-reader-hamlet', settType: 'hamlet' },
  { seed: 'pm2-reader-village', settType: 'village' },
  { seed: 'pm2-reader-town', settType: 'town' },
  { seed: 'pm2-reader-city', settType: 'city' },
  { seed: 'pm2-reader-metropolis', settType: 'metropolis' },
  { seed: 'pm2-reader-village-d', settType: 'village', ...DIAL },
  { seed: 'pm2-reader-town-d', settType: 'town', ...DIAL },
  { seed: 'pm2-reader-city-d', settType: 'city', ...DIAL },
]);

/** The record as a save holds it: normalized, its public stamp written (lib/saves.js :: publicProseForRow). */
const saved = (/** @type {any} */ s) => { const n = normalizeSettlement(s); return withPublicProse(n, composePublicProse(n)); };
const arr = (/** @type {any} */ v) => (Array.isArray(v) ? v : []);
/** A string as JSON writes it inside a string. */
const quoted = (/** @type {string} */ w) => JSON.stringify(w).slice(1, -1);
/** One line of words, spaces folded. */
const flat = (/** @type {string} */ t) => String(t || '').replace(/\s+/g, ' ').trim();
/** The painted runs of a jsPDF document's content streams, joined by a space (a wrapped line rejoins at its break). */
const runsOf = (/** @type {string} */ raw) => flat([...raw.matchAll(/\(((?:[^)]|\)(?!\s*Tj))*)\)\s*Tj/g)].map((m) => m[1]).join(' '));

/**
 * The maker's words for one town, read off the maker's record by the maker's own functions.
 * @param {any} sv @returns {{ roots: number, bonds: number, rumors: number, model: string[], text: string[] }}
 */
function makersWordsOf(sv) {
  const roots = arr(sv.npcs).map((/** @type {any} */ n) => rootsLineOf(sv, n)).filter(Boolean);
  const bonds = arr(sv.npcs).map((/** @type {any} */ n) => bondLineOf(sv, n)).filter(Boolean);
  const words = townRumorWordsOf(sv);
  const told = words.flatMap((w) => [w.telling, w.heard]);
  const fold = words.flatMap((w) => [`${w.kind}. ${w.so}`, w.so, `${w.card.tab}: ${w.card.name}`]);
  const model = [...roots, ...bonds, ...told, ...fold].filter(Boolean);
  // A rumor's card and kind as the fold's own values: the card's object and the kind's exact word.
  const exact = words.flatMap((w) => [JSON.stringify({ tab: w.card.tab, name: w.card.name }), JSON.stringify(w.kind)]);
  return {
    roots: roots.length,
    bonds: bonds.length,
    rumors: words.length,
    model: [...new Set(model.map(quoted)), ...new Set(exact)],
    text: [...new Set([...model, 'DM truth', 'Off the record', 'The clerk’s own inference'].flatMap((w) => [flat(w), flat(sanitizeJsPdfText(w))]).filter(Boolean))],
  };
}

/** @type {Array<{ seed: string, id: string, sv: any, w: ReturnType<typeof makersWordsOf> }>} */
let BORN = [];
beforeAll(async () => {
  await loadGenerationLawPayloads();
  BORN = FIELD.map(({ seed, ...cfg }) => {
    const sv = saved(generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, ...cfg }), null, { seed, customContent: {} }));
    return { seed, id: `save-${seed}`, sv, w: makersWordsOf(sv) };
  });
}, 600000);

const campaignOf = (/** @type {{ id: string }} */ t) => ({ name: REALM, settlementIds: [t.id] });
/** The campaign folder's saves: each record gated for the owner's print (CampaignFolder.jsx). */
const folderSaves = (/** @type {{ id: string, sv: any }} */ t) => [{ id: t.id, name: t.sv.name, settlement: printRecordOf(t.sv, { audience: 'owner' }) }];

describe('a print made for readers carries only what the readers\' record holds', () => {
  test('the field is not vacuous: it holds towns with a roots\' line, a bond\'s line and a rumor, and the maker\'s own book carries them', async () => {
    const { collectWorldBook } = await import(BOOK);
    const count = { roots: 0, bonds: 0, rumors: 0, townsWithRoots: 0, townsWithBond: 0, townsWithRumor: 0 };
    for (const { w } of BORN) { // seed-loop: collected
      count.roots += w.roots; count.bonds += w.bonds; count.rumors += w.rumors;
      if (w.roots) count.townsWithRoots += 1;
      if (w.bonds) count.townsWithBond += 1;
      if (w.rumors) count.townsWithRumor += 1;
    }
    expect(count.townsWithRoots).toBeGreaterThan(5);
    expect(count.townsWithBond).toBeGreaterThan(5);
    expect(count.townsWithRumor).toBeGreaterThan(5);
    expect(count.roots).toBeGreaterThan(50);
    expect(count.bonds).toBeGreaterThan(10);
    expect(count.rumors).toBeGreaterThan(20);
    // The players' book and the maker's book share one collector: the maker's names the same towns' people (a control).
    const unnamed = BORN.filter((t) => {
      const owner = JSON.stringify(collectWorldBook(campaignOf(t), folderSaves(t), { mode: 'dm' }));
      return !arr(t.sv.npcs).some((/** @type {any} */ n) => n?.name && owner.includes(quoted(n.name)));
    }).map((t) => t.seed);
    expect(unnamed).toEqual([]);
  });

  test('the collected model of the Player Book: no roots\' line, no bond\'s line, no rumor\'s telling or place, no kind, what is so or card', async () => {
    const { collectWorldBook } = await import(BOOK);
    const found = [];
    for (const t of BORN) { // seed-loop: collected
      const model = JSON.stringify(collectWorldBook(campaignOf(t), folderSaves(t), { mode: 'player', faithUnlocked: true }));
      for (const w of t.w.model) if (model.includes(w)) found.push(`${t.seed}: ${w.slice(0, 80)}`);
    }
    expect(found).toEqual([]);
  });

  test('the painted text of the Player Book: none of the same, and the reader of the text finds what the book does print', async () => {
    const { generateWorldBook } = await import(BOOK);
    const found = [];
    const unread = [];
    try {
      for (const t of BORN) { // seed-loop: collected
        await generateWorldBook(campaignOf(t), folderSaves(t), { mode: 'player', faithUnlocked: true, now: '1/1/2026', loadFace });
        const text = runsOf(paintedText(FILE));
        // The control: the town's own name and a person the book lists stand in the text the reader reads.
        const person = arr(t.sv.npcs).map((/** @type {any} */ n) => n?.name).find((n) => typeof n === 'string' && text.includes(flat(sanitizeJsPdfText(n))));
        if (!text.includes(flat(sanitizeJsPdfText(t.sv.name))) || !person) unread.push(t.seed);
        for (const w of t.w.text) if (text.includes(w)) found.push(`${t.seed}: ${w.slice(0, 80)}`);
      }
    } finally {
      rmSync(FILE, { force: true });
    }
    expect(unread).toEqual([]);
    expect(found).toEqual([]);
  }, 600000);
});
