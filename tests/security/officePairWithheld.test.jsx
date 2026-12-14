/** @vitest-environment jsdom */
/**
 * officePairWithheld.test.jsx: NAMES PAIR 2, unit 8. THE GUARANTEE THAT RIDES WITH EVERY PAIR (N-127 point 7 (b); the start
 * file's unit 8): WHAT IS WITHHELD IS WITHHELD IN BOTH WORDS. "Plain (Own)" is a new form of an office's word; a card the
 * players' record veils bears the office in NEITHER word, in no face, on any surface the pair is wired to. By execution over
 * one born town of every culture at every size: every leader whose office prints a pair, its house veiled, read from the
 * players' record at rest (`playersRecordAtRest.js`, the record a reader's page and a players' file are made from): the
 * door in every face, the card as a reader's page renders it, its twin's power line and the printed dossier's entry name
 * neither the pair nor the own word. The control: the house shown, the same reads print the pair.
 * THE TEST GROWS WITH EVERY BATCH (N-133 point 5): each surface a batch wires joins it, read surface by surface.
 *   batch 1: the door; the card's power line on a reader's page; the twin's power line; the printed dossier's entry.
 *   batch 2: the house row that names the holder (`seatKeeperDisplay.js :: connectionOf`, the Institutions tab and its
 *            twin). THE MAKER'S ALONE, not read here: a tie card's keeper form (`npcComponents.jsx :: NPCRelCard2` drops the
 *            keeper on a reader's page) and `keeperFormInFace` where only the maker's page hands it a town.
 *   the seam (NAMES PAIR 3, N-135 point 5): the Power tab's seat row and its twin's, the holder's hats and the keeper
 *            sentence, as `rulingChainOf` reads them with the words the two pages hand in (`seatRowFacesOf`).
 *   batch 3 (NAMES PAIR 3): THE MAKER'S ALONE, not read here: the powers' view's steward's place (`patronage.js ::
 *            dmPowerViewOf`), mounted only off the public and player views (`PowerTab.jsx`, its twin), and in the printed
 *            dossier only with `dmView`.
 *   batch 4a (NAMES PAIR 3): THE MAKER'S ALONE, not read here: the rename list (`SettlementDetailEditNames.jsx`, on the
 *            owner's own settlement page) and the gallery's members list (`GalleryMemberVisibility.jsx`, in the owner's
 *            share settings).
 *   batch 4b (NAMES PAIR 4): THE MAKER'S ALONE, not read here: the session page's people (`SessionMode.jsx`), the
 *            chronicle's full entry (`ChroniclePanel.jsx`) and the successor's prompt (`SuccessorPrompt.jsx`), each mounted
 *            only in the owner's own settlement page (`SettlementDetail.jsx`).
 *   batch 5a (NAMES PAIR 4): tonight's sheet's people to voice, as a reader's Table View composes it
 *            (`OutputContainer.jsx` hands it `audience: 'reader'` on a reader's page), and the players' world book's
 *            notable figures (`generateWorldBook.js :: collectWorldBook`, mode 'player', made from the record as stored).
 *   batch 5b (NAMES PAIR 5): THE MAKER'S ALONE, not read here: the campaign book's key people (`generateCampaignPDF.js ::
 *            buildDigest`), made by its one caller (`CampaignFolder.jsx`) from the owner's record; the book has no players'
 *            face.
 *   batch 7a (NAMES PAIR 5): not read here: the AI's inputs (`aiGrounding.js`, the grounding's people;
 *            `summary/tonightAtTheTable.js`, read by the briefs' composers) hand THE PLAIN WORD, one word, never the pair
 *            nor the own word.
 *   batch 7b (NAMES PAIR 6): the dossier's search (`dossier/dossierSearch.js`, a person's index text holds the pair). A
 *            READER'S SEARCH BY EITHER WORD FINDS NO CARD, AND NO WORD OF A CARD, THAT THE MAKER WITHHOLDS FROM READERS: read
 *            on the reader's page as `PublicDossierView.jsx` mounts it (the players' record, both views set) and under the
 *            search's own player gate handed the town as stored (the second case below). The control: the house shown,
 *            either word finds the person on both.
 */
import { afterEach, beforeAll, describe, expect, test } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { NPCCategoryGroup } from '../../src/components/new/npcComponents.jsx';
import { powerTailOf } from '../../src/components/organic/proving/peopleView.js';
import { buildViewModel } from '../../src/pdf/lib/viewModel.js';
import { normalizeSettlement } from '../../src/domain/normalizeSettlement.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { CULTURE_PROFILE_KEYS } from '../../src/data/cultureProfiles.js';
import { cardOfficeOf, governingNameOf } from '../../src/domain/people/cardPowers.js';
import { OFFICE_FACES, officeInFace, seatOfficeInFace } from '../../src/domain/people/officeFace.js';
import { playersRecordAtRest } from '../../src/domain/display/playersRecordAtRest.js';
import { connectionOf, seatRowFacesOf } from '../../src/domain/people/seatKeeperDisplay.js';
import { rulingChainOf } from '../../src/domain/dossier/powerStrata.js';
import { composeTonightSheet } from '../../src/domain/summary/tonightSheet.js';
import { printRecordOf } from '../../src/domain/display/printRecord.js';
import { collectWorldBook } from '../../src/utils/generateWorldBook.js';
import { recordWithRoleTitlesFollowed } from '../../src/domain/display/publicSafe.js';
import { enumerateDossierObjects, foldSearchText, rankDossierObjects } from '../../src/domain/dossier/dossierSearch.js';

afterEach(cleanup);

const SIZES = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
/** @type {Array<{ at: string, town: any, id: string, pair: string, own: string }>} */
const PAIRED = [];
beforeAll(async () => {
  await loadGenerationLawPayloads();
  for (const culture of CULTURE_PROFILE_KEYS) for (const size of SIZES) {
    const town = generateSettlementPipeline(birthConfig({
      ...DEFAULT_CONFIG, settType: size, culture, tradeRouteAccess: 'random_trade', monsterThreat: 'random_threat', magicExists: true, contentProfile: 'grounded',
    }), null, { seed: `np2-${culture}-${size}-0`, customContent: {} });
    for (const leader of town.npcs || []) {
      if (!cardOfficeOf(leader)) continue;
      const pair = officeInFace(leader, town, OFFICE_FACES.PAIR, cardOfficeOf(leader));
      const own = officeInFace(leader, town, OFFICE_FACES.OWN, cardOfficeOf(leader));
      if (pair.includes(' (')) PAIRED.push({ at: `${culture} ${size} ${leader.name}`, town, id: leader.id, pair, own });
    }
  }
}, 120000);

/** The town with the leader's house veiled (or shown), as stored. @param {any} town @param {string} id @param {boolean} veiled */
function storedTownOf(town, id, veiled) {
  const t = JSON.parse(JSON.stringify(town));
  const card = t.npcs.find((/** @type {any} */ n) => n.id === id);
  card.institution = { ...card.institution, veiled };
  return t;
}
/** The town with the leader's house veiled (or shown), read as the players' record at rest. @param {any} town @param {string} id @param {boolean} veiled */
function readerTownOf(town, id, veiled) {
  return playersRecordAtRest(storedTownOf(town, id, veiled));
}
/** The two exports batch 5a wires, as a reader is handed them. @param {any} rec the players' record @param {any} stored the town as stored */
function readerExportsOf(rec, stored) {
  const sheet = composeTonightSheet(printRecordOf(rec, { audience: 'reader' })).people.map((p) => `${p.name}, ${p.role}`).join(' | ');
  const book = collectWorldBook({ settlementIds: ['save-1'] }, [{ id: 'save-1', name: stored.name, settlement: stored }], { mode: 'player' })
    .dossiers.flatMap((/** @type {any} */ d) => d.npcs.map((/** @type {any} */ n) => `${n.name} - ${n.role}`)).join(' | ');
  return { 'tonight\'s sheet': sheet, 'the players\' world book': book };
}
/** Every print of the card the pair is wired to, surface by surface. @param {any} rec @param {string} id @param {any} stored @returns {Record<string, string>} */
function printsOf(rec, id, stored) {
  const card = (rec.npcs || []).find((/** @type {any} */ n) => n.id === id);
  if (!card) return {};
  const door = Object.values(OFFICE_FACES).map((f) => `${officeInFace(card, rec, f)} | ${seatOfficeInFace(card, rec, f)}`).join(' | ');
  const twin = powerTailOf(card, governingNameOf(rec), false, rec);
  const { container } = render(<NPCCategoryGroup category="civic" label="Civic" group={[card]} settlement={rec} reader />);
  for (const b of [...container.querySelectorAll('button[aria-expanded="false"]')]) fireEvent.click(b);
  const page = (container.textContent || '').replace(/\s+/g, ' ');
  cleanup();
  const vm = buildViewModel({ settlement: normalizeSettlement(rec) });
  const entry = (vm.npcs?.all || []).find((/** @type {any} */ n) => n.id === id || n.name === card.name);
  const row = connectionOf(card, rec, true);
  const chain = rulingChainOf(rec, seatRowFacesOf(rec)); // the seat row as both Power pages read it
  const seat = `${chain.npc ? `${chain.npc.name}, ${chain.npc.role}` : ''} ${chain.absence?.line || ''}`.trim();
  return { 'the door': door, 'the card': page, 'the twin': twin, 'the printed dossier': entry?.powerLine || '', 'the house row': `${row.name}${row.tail}`, 'the seat row': seat, ...readerExportsOf(rec, stored) };
}
/** The seat row's control, anti-vacuity: leaders whose seat row prints the pair with the house shown (15 at the seam). */
const SEAT_SHOWN_FLOOR = 12;
/** Batch 5a's controls, anti-vacuity: leaders whose row prints the pair with the house shown, on tonight's sheet (17 at batch 5a) and in the players' world book (18). */
const SHEET_SHOWN_FLOOR = 14;
const BOOK_SHOWN_FLOOR = 15;
/** @param {string} word */
const wordRe = (word) => new RegExp(`(^|[^\\p{L}])${word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}($|[^\\p{L}])`, 'u');

describe('NAMES PAIR 2 (unit 8) · what is withheld is withheld in both words', () => {
  test('a veiled card bears the office in neither word, in no face; the control prints the pair', () => {
    expect(PAIRED.length, 'anti-vacuity: leaders whose office prints a pair').toBeGreaterThanOrEqual(12);
    /** @type {string[]} */ const misses = [];
    let seatShown = 0; let sheetShown = 0; let bookShown = 0;
    for (const { at, town, id, pair, own } of PAIRED) {
      const shown = printsOf(readerTownOf(town, id, false), id, storedTownOf(town, id, false));
      if (shown['the seat row'].includes(pair)) seatShown += 1;
      if (shown['tonight\'s sheet'].includes(pair)) sheetShown += 1;
      if (shown['the players\' world book'].includes(pair)) bookShown += 1;
      expect(Object.values(shown).join(' || '), `${at}: the control, the house shown, prints the pair`).toContain(pair);
      expect(shown['the house row'], `${at}: the control, the house row names the holder by the own title`).toContain(own);
      for (const [surface, text] of Object.entries(printsOf(readerTownOf(town, id, true), id, storedTownOf(town, id, true)))) {
        if (text.includes(pair)) misses.push(`${at}, ${surface}: the pair "${pair}" on a veiled card`);
        if (wordRe(own).test(text)) misses.push(`${at}, ${surface}: the own word "${own}" on a veiled card`);
      }
    }
    expect(misses).toEqual([]);
    expect(seatShown, 'the control: with the house shown, the seat row prints the pair').toBeGreaterThanOrEqual(SEAT_SHOWN_FLOOR);
    expect(sheetShown, 'the control: with the house shown, tonight\'s sheet prints the pair').toBeGreaterThanOrEqual(SHEET_SHOWN_FLOOR);
    expect(bookShown, 'the control: with the house shown, the players\' world book prints the pair').toBeGreaterThanOrEqual(BOOK_SHOWN_FLOOR);
  }, 240000);
});

/** The two readers' searches (batch 7b): the reader's page as `PublicDossierView.jsx` mounts it (`OutputContainer.jsx` hands
 *  the search the record it is served, its role titles followed, with both views set), and the search's own player gate
 *  handed the town as stored, as the owner's preview of the players' page hands it.
 *  @param {any} town @param {string} id @param {boolean} veiled */
function readerSearchesOf(town, id, veiled) {
  const rec = readerTownOf(town, id, veiled);
  return {
    'the reader\'s page': { rec, objects: enumerateDossierObjects(recordWithRoleTitlesFollowed(rec), { publicDossier: true, playerView: true }) },
    'the player gate': { rec, objects: enumerateDossierObjects(printRecordOf(recordWithRoleTitlesFollowed(storedTownOf(town, id, veiled)), { audience: 'owner' }), { playerView: true }) },
  };
}
/** Batch 7b's control, anti-vacuity: leaders found by either word with the house shown (18 on the reader's page at batch 7b), on each search. */
const SEARCH_SHOWN_FLOOR = 15;

describe('NAMES PAIR 6 (batch 7b) · the dossier\'s search', () => {
  test('A READER\'S SEARCH BY EITHER WORD FINDS NO CARD, AND NO WORD OF A CARD, THAT THE MAKER WITHHOLDS FROM READERS', () => {
    expect(PAIRED.length, 'anti-vacuity: leaders whose office prints a pair').toBeGreaterThanOrEqual(12);
    /** @type {string[]} */ const misses = [];
    /** @type {Record<string, number>} */ const shownFound = {};
    for (const { at, town, id, pair, own } of PAIRED) {
      const leader = town.npcs.find((/** @type {any} */ n) => n.id === id);
      const plain = String(officeInFace(leader, town, OFFICE_FACES.PLAIN, cardOfficeOf(leader)));
      const name = foldSearchText(leader.name);
      for (const [surface, { objects }] of Object.entries(readerSearchesOf(town, id, false))) {
        const hits = [plain, own].map((q) => rankDossierObjects(objects, q).groups.flatMap((g) => g.objects));
        if (hits.every((list) => list.some((o) => o.type === 'npc' && /** @type {any} */ (o.raw)?.id === id))) shownFound[surface] = (shownFound[surface] || 0) + 1;
        else misses.push(`${at}, ${surface}: the control, the house shown, is not found by either word`);
      }
      for (const [surface, { rec, objects }] of Object.entries(readerSearchesOf(town, id, true))) {
        const held = foldSearchText(JSON.stringify(rec));
        for (const q of [plain, own, pair]) {
          for (const o of rankDossierObjects(objects, q).groups.flatMap((g) => g.objects)) {
            const strings = [...o.names, ...o.text].map(foldSearchText);
            if (o.type === 'npc' && /** @type {any} */ (o.raw)?.id === id) misses.push(`${at}, ${surface}: "${q}" finds the veiled card`);
            if (strings.some((t) => t.includes(foldSearchText(pair)) || wordRe(foldSearchText(own)).test(t))) misses.push(`${at}, ${surface}: "${q}" finds a card bearing the withheld office`);
            if (strings.some((t) => t.includes(name)) && strings.some((t) => wordRe(foldSearchText(plain)).test(t))) misses.push(`${at}, ${surface}: "${q}" finds a card naming the veiled holder with the office's word`);
            if (surface === 'the reader\'s page' && o.names.length && !o.names.some((n) => held.includes(foldSearchText(n)))) misses.push(`${at}, ${surface}: "${q}" finds a card the readers' record does not hold`);
          }
        }
      }
    }
    expect(misses).toEqual([]);
    for (const surface of ['the reader\'s page', 'the player gate']) {
      expect(shownFound[surface] || 0, `the control: with the house shown, ${surface} finds the holder by either word`).toBeGreaterThanOrEqual(SEARCH_SHOWN_FLOOR);
    }
  }, 240000);
});
