/**
 * officeFaceCampaignBook.test.js: NAMES PAIR 5, batch 5b (the exports, N-73 point 1 (b), as ruled: an entry of a person THE
 * PAIR). The campaign book's settlement digest lists a town's key people, each name with its office on the line beneath
 * (`utils/generateCampaignPDF.js :: buildDigest`): THE PAIR, read as the book paints it (the painted text of the saved file,
 * `tests/helpers/jsPdfPaintedText.js`), from the record its one caller hands it (`CampaignFolder.jsx`: the owner's).
 * Over one born town of every culture at every size (seeds `np2-<culture>-<size>-0`), one book a culture; anchors as
 * literals.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { rmSync } from 'node:fs';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../../src/store/configSlice.js';
import { CULTURE_PROFILE_KEYS } from '../../../src/data/cultureProfiles.js';
import { cardOfficeOf } from '../../../src/domain/people/cardPowers.js';
import { OFFICE_FACES, officeInFace } from '../../../src/domain/people/officeFace.js';
import { printRecordOf } from '../../../src/domain/display/printRecord.js';
import { generateCampaignPDF } from '../../../src/utils/generateCampaignPDF.js';
import { sanitizeJsPdfText } from '../../../src/utils/jsPdfText.js';
import { truncateAtWord } from '../../../src/lib/text.js';
import { paintedText } from '../../helpers/jsPdfPaintedText.js';
import { loadBookFace as loadFace } from '../../helpers/bookFaceLoader.js';

const SIZES = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
/** The line as the digest paints it (the book's own truncation). @param {string} text @param {number} n */
const painted = (text, n) => truncateAtWord(sanitizeJsPdfText(text), n, '...');
/** @type {Array<{ at: string, culture: string, size: string, name: string, pair: string }>} */
const SHOWN = [];
/** @type {Record<string, string>} the painted text of each culture's book */
const BOOK = {};

beforeAll(async () => {
  await loadGenerationLawPayloads();
  for (const culture of CULTURE_PROFILE_KEYS) {
    const saves = [];
    for (const size of SIZES) {
      const town = generateSettlementPipeline(birthConfig({
        ...DEFAULT_CONFIG, settType: size, culture, tradeRouteAccess: 'random_trade', monsterThreat: 'random_threat', magicExists: true, contentProfile: 'grounded',
      }), null, { seed: `np2-${culture}-${size}-0`, customContent: {} });
      const id = `${culture}-${size}`;
      saves.push({ id, name: town.name, settlement: printRecordOf(town, { audience: 'owner' }) });
      const high = (town.npcs || []).filter((/** @type {any} */ n) => n.influence === 'high').slice(0, 3);
      const shown = high.length > 0 ? high : (town.npcs || []).slice(0, 3);
      for (const leader of shown) {
        const pair = cardOfficeOf(leader) ? String(officeInFace(leader, town, OFFICE_FACES.PAIR)) : '';
        if (pair.includes(' (')) SHOWN.push({ at: `${culture} ${size} ${leader.name}`, culture, size, name: leader.name, pair });
      }
    }
    const file = `campaign-pair-probe-${culture.replace(/_/g, '-')}.pdf`;
    try {
      await generateCampaignPDF({ id: `c-${culture}`, name: `Pair Probe ${culture}`, settlementIds: saves.map((v) => v.id) }, saves, { now: 'Cyfrin 1, 2026', loadFace });
      BOOK[culture] = paintedText(file);
    } finally {
      rmSync(file, { force: true });
    }
  }
}, 300000);

/** The painted run that follows a key person's name in the digest. @param {string} book @param {string} name */
const lineAfter = (book, name) => {
  const at = book.indexOf(painted(name, 22));
  return at < 0 ? '' : book.slice(at, at + 600);
};

describe('NAMES PAIR 5 · batch 5b: the campaign book\'s key people print a person\'s office as the pair', () => {
  test('anchor, as a literal: the born Germanic town\'s mayor in the digest', () => {
    const g = SHOWN.find((p) => p.culture === 'germanic' && p.size === 'town');
    expect(g?.name).toBe('Luitgard Neumann');
    expect(g?.pair).toBe('Mayor (Burgomaster)');
    expect(lineAfter(BOOK.germanic, 'Luitgard Neumann')).toContain('Mayor (Burgomaster)');
  });

  test('over a born town of every culture at every size: every key person whose office pairs', () => {
    /** @type {string[]} */ const misses = [];
    for (const { at, culture, name, pair } of SHOWN) {
      const due = painted(pair, 30);
      if (!lineAfter(BOOK[culture], name).includes(due)) misses.push(`${at}: "${due}" not painted beneath the name`);
    }
    expect(misses).toEqual([]);
    expect(SHOWN.length, 'anti-vacuity: key people whose office prints a pair').toBeGreaterThanOrEqual(10);
  });
});
