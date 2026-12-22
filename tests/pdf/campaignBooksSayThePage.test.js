/**
 * campaignBooksSayThePage.test.js: THE CAMPAIGN'S THREE BOOKS SAY WHAT THE SETTLEMENT'S PAGE SAYS (sheet 12, rows 1587, 1599
 * to 1607, 1612, 1617, 1625 to 1627). Read off the painted text of each made file, never its bytes.
 */
import { describe, expect, test } from 'vitest';
import { rmSync } from 'node:fs';
import { generateCampaignPDF } from '../../src/utils/generateCampaignPDF.js';
import { collectWorldBook, generateWorldBook } from '../../src/utils/generateWorldBook.js';
import { titleShownIn } from '../../src/domain/display/churchLinesElsewhere.js';
import { institutionHouseLabelShownIn } from '../../src/domain/display/institutionDisplayNameShown.js';
import { loadBookFace as loadFace } from '../helpers/bookFaceLoader.js';
import { paintedText } from '../helpers/jsPdfPaintedText.js';

const HOOK = 'Someone is collecting fees in their name, and the people paying think the receipts are honest, though the ledger in the back room says otherwise and three carters have already noticed the difference between the two.';
const town = (over = {}) => ({
  name: 'Baba', tier: 'thorp', population: 1838, config: { culture: 'east_asian' },
  institutions: [{ name: 'Inn (multiple)' }, { name: 'Taverns (5-20)' }],
  history: { historicalCharacter: 'A quiet place by the water. A second sentence follows it.' },
  npcs: [{ id: 'n1', name: 'Masayo Heo of the Long Eastern Causeway Beyond the Water', title: 'the tavern keeper', role: 'the tavern keeper', gender: 'female', influence: 'high', plotHooks: [HOOK] }],
  ...over,
});
const save = (id, over) => ({ id, name: over?.name || 'Baba', settlement: town(over) });
const link = (id, name) => ({ id, linkId: 'l1', name, neighbourName: name, relationshipType: 'trade_partner' });
const LINKED = [
  save('a', { name: 'Baba', neighbourNetwork: [link('b', 'Cnocby')], interSettlementRelationships: [{ npcName: 'Masayo Heo of the Long Eastern Causeway', partnerName: 'Euthykles son of Archidamos', partnerSettlement: 'Cnocby', relType: 'trade_partner' }] }),
  save('b', { name: 'Cnocby', neighbourNetwork: [link('a', 'Baba')] }),
];
const LOOSE = [save('a', { name: 'Baba' }), save('b', { name: 'Cnocby' })];
const CAMPAIGN = { id: 'c', name: 'The Reach', settlementIds: ['a', 'b'] };

/** The painted words of one made file, runs of space folded. The file is written where the run stands, read and taken away. */
async function painted(make, campaign, saves, opts = {}) {
  const book = make === generateWorldBook ? 'world-book' : 'campaign';
  const file = `${book}-books-say-the-page${opts.mode === 'player' ? '-player' : ''}.pdf`;
  try {
    await make({ ...campaign, name: 'Books say the page' }, saves, { now: '1/1/2026', loadFace, ...opts });
    return [...paintedText(file).matchAll(/\(([^]*?)\) Tj/g)].map((run) => run[1]).join(' ').replace(/\s+/g, ' ');
  } finally { rmSync(file, { force: true }); }
}

describe('the campaign\'s PDF', () => {
  test('no two settlements tied: no page of dots and no page of contacts (row 1599)', async () => {
    const loose = await painted(generateCampaignPDF, CAMPAIGN, LOOSE);
    expect(loose).toContain('Each settlement in brief');
    expect(loose).not.toMatch(/Ties between settlements|Cross-settlement contacts|LEGEND/); // anchored: the parts are asserted above
    const linked = await painted(generateCampaignPDF, CAMPAIGN, LINKED);
    expect(linked).toContain('Ties between settlements');
    expect(linked).toContain('Cross-settlement contacts');
  });

  test('what neighbours change is told in words, never as a sum (row 1600)', async () => {
    const words = await painted(generateCampaignPDF, CAMPAIGN, LINKED);
    expect(words).toContain('What neighbours change');
    expect(words).toMatch(/Economy: helped/);
    expect(words).toContain('1 settlement');
    expect(words).not.toMatch(/\d%/); // anchored: the effect's word is asserted above
  });

  test('the count of victories names no aggressor (row 1601); a god has settlements, no seats (row 1617)', async () => {
    const words = await painted(generateCampaignPDF, {
      ...CAMPAIGN,
      worldState: { canonizedAt: '2026-01-01T00:00:00Z', tick: 3, dispositionStats: { b: { wins: 3, losses: 1, score: 2 } }, pantheon: { 'deity:kelan': { seats: 2, tier: 'major', wins: 0, losses: 0 } } },
    }, LINKED, { faithUnlocked: true });
    expect(words).toContain('Victories and defeats: Cnocby leads, with 3 won and 1 lost.');
    expect(words).not.toContain('Aggressor'); // anchored: the line that took its place is asserted above
    expect(words).toMatch(/major faith, 2 settlements\./);
  });

  test('a hook is whole and says whose it is, the names are whole, the tie stands in words (rows 1607, 1625 to 1627)', async () => {
    const words = await painted(generateCampaignPDF, CAMPAIGN, LINKED);
    expect(words).toContain('Masayo Heo of the Long Eastern Causeway Beyond the Water: Someone is collecting fees');
    expect(words).toContain('the difference between the two.');
    expect(words).toContain('A quiet place by the water.');
    expect(words).toContain('Euthykles son of Archidamos');
    expect(words).toContain('Trade partner');
    expect(words).not.toContain('...'); // anchored: the whole texts are asserted above
  });

  test('a calling has its name in the settlement\'s culture; the size and the culture their own (rows 1587, 1603, 1609)', async () => {
    const shown = String(titleShownIn('the tavern keeper', town(), 'female'));
    expect(shown, 'fixture premise: the culture has its own word').not.toBe('the tavern keeper');
    const words = await painted(generateCampaignPDF, CAMPAIGN, LINKED);
    expect(words).toContain(shown);
    expect(words).toContain('Thorpe \u00b7 1,838 people \u00b7 East-Asian-inspired');
  });
});

describe('the world book and the player book', () => {
  test('no chronicle and no ties: neither chapter (rows 1599, 1602)', async () => {
    const words = await painted(generateWorldBook, CAMPAIGN, LOOSE);
    expect(words).toContain('Thorpe \u00b7 1,838 people \u00b7 East-Asian-inspired');
    expect(words).not.toMatch(/chronicle|Ties between|Neighbours/); // anchored: the settlement's line is asserted above
  });

  test('the last chapter names each neighbour and the tie (row 1604)', async () => {
    for (const mode of ['dm', 'player']) {
      expect(collectWorldBook(CAMPAIGN, LINKED, { mode }).receipts.find((r) => r.id === 'a').neighbours, mode).toEqual([{ name: 'Cnocby', tie: 'trade partner' }]);
      const words = await painted(generateWorldBook, CAMPAIGN, LINKED, { mode });
      expect(words, mode).toContain('Neighbours');
      expect(words, mode).toContain('Cnocby: trade partner');
    }
  });

  test('the institutions stand by the names the page prints, the whole list (row 1606)', async () => {
    const many = Array.from({ length: 90 }, (_, i) => ({ name: `House of the ${i}th lantern` }));
    const words = await painted(generateWorldBook, CAMPAIGN, [save('a', { institutions: [{ name: 'Taverns (5-20)' }, ...many] })]);
    expect(words).toContain(institutionHouseLabelShownIn('Taverns (5-20)', town()));
    expect(words).not.toContain('(5-20)'); // anchored: the house is asserted above
    for (const h of many) expect(words).toContain(h.name.split(' ').at(-2));
  });

  test('a person\'s hook says whose it is, and only in the DM\'s book (row 1607)', async () => {
    const dm = await painted(generateWorldBook, CAMPAIGN, LOOSE);
    expect(dm).toContain('Beyond the Water: Someone is collecting fees');
    expect(dm).toContain('the difference between the two.');
    const player = await painted(generateWorldBook, CAMPAIGN, LOOSE, { mode: 'player' });
    expect(player).toContain('Masayo Heo');
    expect(player).not.toContain('collecting fees'); // anchored: the person is asserted above
  });
});
