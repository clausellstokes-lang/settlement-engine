/**
 * tests/security/namesWithTheirMarks.pglite.test.js: A WITHHELD NAME WITH ACCENTS AND ITS PLAIN LETTERS COMPARE AS ONE (migration 258),
 * on the whole chain.
 *
 * WHAT IS GUARANTEED: a hidden power's name is masked, and words that name a house held back whole are withheld, whichever of the two
 * carries the accents, the name or the words, and however the accent is typed: in the maker's own words and in the forged ones, in a
 * rumour's words, in a line of the chronicle, and where the government readers are told stands in its holder's place. A house is found by
 * its own capitals and as a whole word. Words that name nobody are served as they are written, to the byte.
 */
import { describe, it, expect, beforeAll, beforeEach } from 'vitest';
import { sharedMapLog } from './sharedMapLog.js';
import { bench, PGLITE_BOOT_TIMEOUT_MS, OWNER, T, TOWN, RECORD_ROADS, own, has, rec, plain } from './makersOwnWordsBench.js';
import { foldCase, maskText, HIDDEN_POWER_MASK as MASK } from '../../src/domain/display/publicSafe.js';
import { ownWordsText } from '../../src/domain/editKit/ownWords.js';

/** The bench's settlement, its hidden power and its house held back whole under these names. */
const named = (power, house) => ({ ...TOWN,
  institutions: [TOWN.institutions[0], { ...TOWN.institutions[1], name: house }],
  powerStructure: { factions: [TOWN.powerStructure.factions[0], { faction: power, power: 30, hidden: true }] } });
/** Six places of the record that hold one text each, and what a reader is given there: null where the text is withheld. */
const PLACES = {
  reason: (r) => r.history.founding.reason, founders: (r) => r.history.founding.foundedBy, flood: (r) => r.history.historicalEvents.find((e) => e.name === 'The Flood').description,
  dues: (r) => r.history.currentTensions[0].description, tie: (r) => r.relationships[0].description, arrival: (r) => r.arrivalScene,
};
const FORGED = { reason: 'FORGED REASON', founders: 'FORGED FOUNDERS', flood: 'FORGED FLOOD', dues: 'FORGED DUES', tie: 'FORGED TIE', arrival: 'FORGED ARRIVAL' };

describe('a withheld name with accents and its plain letters compare as one, on every road', () => {
  let w;
  beforeAll(async () => { w = await bench(); }, PGLITE_BOOT_TIMEOUT_MS);
  beforeEach(() => w.shareTown());
  const lay = (town) => w.q('update public.settlements set data = $2::jsonb where id = $1', [T, JSON.stringify(town)]);
  const given = (all) => Object.fromEntries(RECORD_ROADS.map((road) => [road, Object.values(PLACES).map((at) => at(plain(all[road])) ?? null)]));
  const everywhere = (want) => Object.fromEntries(RECORD_ROADS.map((road) => [road, want]));
  /** Six texts, each `[the words, what a reader is given]`: written by the maker, then forged, on every road. */
  const readersAreGiven = async (town, six) => {
    const [words, want] = [six.map(([x]) => x), six.map(([, x]) => x)];
    await lay(town);
    expect(given(await w.served(Object.keys(PLACES).map((k, i) => own(k, words[i])))), 'written').toEqual(everywhere(want));
    await lay(JSON.parse(Object.values(FORGED).reduce((text, f, i) => text.replace(JSON.stringify(f), () => JSON.stringify(words[i])), JSON.stringify(town))));
    expect(given(await w.served([])), 'forged').toEqual(everywhere(want));
  };

  it("a hidden power's name is masked wherever its letters stand, in plain letters, in capitals, before 's, and with its mark typed as a sign of its own", async () => {
    await readersAreGiven(named('Gudr\u00fan Pact', 'Lantern Cellar'), [
      ['OWN the Gudrun Pact rose.', `OWN the ${MASK} rose.`], ['OWN BY THE GUDRUN PACT.', `OWN BY THE ${MASK}.`], ["OWN the gudrun pact's well.", `OWN the ${MASK}'s well.`],
      ['OWN the Gudru\u0301n Pact rose in \u015aroda.', `OWN the ${MASK} rose in \u015aroda.`], ['OWN the GUDR\u00daN Pacts.', `OWN the ${MASK}s.`], ['OWN the Gudr\u00fcn Pact.', `OWN the ${MASK}.`]]);
    await readersAreGiven(named('Milos Pact', 'Lantern Cellar'), [
      ['OWN the Milo\u0161 Pact rose.', `OWN the ${MASK} rose.`], ['OWN BY THE MILO\u0160 PACT.', `OWN BY THE ${MASK}.`], ["OWN the Milo\u0161 Pact's well.", `OWN the ${MASK}'s well.`],
      ['OWN the Milos\u030c Pact rose.', `OWN the ${MASK} rose.`], ['OWN the Milos Pact.', `OWN the ${MASK}.`], ['OWN Milo\u0161 made a pact.', 'OWN Milo\u0161 made a pact.']]);
    // the stored name itself typed with its mark as a sign of its own
    await readersAreGiven(named('Gudru\u0301n Pact', 'Lantern Cellar'), [
      ['OWN the Gudr\u00fan Pact rose.', `OWN the ${MASK} rose.`], ['OWN BY THE GUDRUN PACT.', `OWN BY THE ${MASK}.`], ['OWN the Gudru\u0301n Pact.', `OWN the ${MASK}.`],
      ['OWN words.', 'OWN words.'], ['OWN more words.', 'OWN more words.'], ['OWN last words.', 'OWN last words.']]);
  });

  it('so is a name in a script whose signs are written in two ways, beside a mark typed as a sign of its own', async () => {
    const LOUD = 'OWN Bjo\u0308rn came. ';
    for (const name of ['\u095c\u093e\u091c Pact', '\u09df\u09be Pact', '\u1112\u1161\u11ab Pact']) {
      await readersAreGiven(named(name, 'Lantern Cellar'), [[`${LOUD}By the ${name}.`, `OWN Bj\u00f6rn came. By the ${MASK}.`], [`OWN the ${name}.`, `OWN the ${MASK}.`], [`OWN the ${name.normalize('NFC')}.`, `OWN the ${MASK}.`],
        ['OWN words.', 'OWN words.'], ['OWN more words.', 'OWN more words.'], ['OWN last words.', 'OWN last words.']]);
    }
  });

  it('words that name a house held back whole are withheld, by its own capitals and as a whole word', async () => {
    await readersAreGiven(named('Raven Court', 'Bj\u00f6rn Cellar'), [
      ['OWN beside the Bjorn Cellar.', null], ["OWN the Bjorn Cellar's door.", null], ['OWN the Bjo\u0308rn Cellar.', null],
      ['OWN beside the BJORN CELLAR.', 'OWN beside the BJORN CELLAR.'], ['OWN the Bjorn Cellars.', 'OWN the Bjorn Cellars.'], ['OWN the Bj\u00f6rn Cellar\u012bum.', 'OWN the Bj\u00f6rn Cellar\u012bum.']]);
    await readersAreGiven(named('Raven Court', 'Shiro Loft'), [
      ['OWN beside the Shir\u014d Loft.', null], ["OWN the Shir\u014d Loft's door.", null], ['OWN the Shiro\u0304 Loft.', null],
      ['OWN the shir\u014d loft.', 'OWN the shir\u014d loft.'], ['OWN the Shir\u014d Lofts.', 'OWN the Shir\u014d Lofts.'], ['OWN Shir\u014d kept a loft.', 'OWN Shir\u014d kept a loft.']]);
  });

  it('a house whose name holds a quote or a backslash is found as any other is, in words and where it stands alone', async () => {
    await readersAreGiven(named('Raven Court', 'Rosie "Red" \\ Tap'), [
      ['OWN beside the Rosie "Red" \\ Tap.', null], ['OWN Ros\u00ede "Red" \\ Tap stood.', null], ['OWN Rosie "Red" Tap.', 'OWN Rosie "Red" Tap.'],
      ['OWN words.', 'OWN words.'], ['OWN "more" words.', 'OWN "more" words.'], ['OWN last words.', 'OWN last words.']]);
    const [{ x }] = await w.q('select public._closed_names_cut($1::jsonb, $2::text[]) as x', [JSON.stringify({ services: [{ by: 'Rosie "Red" \\ Tap', what: 'ale' }] }), ['rosie "red" \\ tap']]);
    expect(x).toEqual({ services: [{ what: 'ale' }] });
  });

  it("a shown house's longer name keeps its place, on its card and in the words, however either name is spelt", async () => {
    for (const [held, shown] of [['Bj\u00f6rn Cellar', 'Old Bjorn Cellar Inn'], ['Bjorn Cellar', 'Old Bj\u00f6rn Cellar Inn']]) {
      const town = named('Raven Court', held);
      await lay({ ...town, arrivalScene: 'By the Old Bjorn Cellar Inn.', institutions: [{ id: 'h-long', name: shown, category: 'economy' }, ...town.institutions] });
      const all = await w.served([own('reason', `OWN by the ${shown}.`), own('dues', 'OWN the Bj\u00f6rn Cellar by the Old Bj\u00f6rn Cellar Inn.')]);
      for (const road of RECORD_ROADS) {
        const r = plain(all[road]);
        expect([r.institutions[0].name, r.arrivalScene, r.history.founding.reason, r.history.currentTensions[0].description ?? null], `${held}, ${road}`).toEqual([shown, 'By the Old Bjorn Cellar Inn.', `OWN by the ${shown}.`, null]);
      }
    }
    // a shown house whose name reads as the held one's frees no word that names it
    for (const [held, shown] of [['Bj\u00f6rn Cellar', 'Bjorn Cellar'], ['Bjorn Cellar', 'Bj\u00f6rn Cellar']]) {
      const town = named('Raven Court', held);
      await lay({ ...town, arrivalScene: `By the ${held}.`, institutions: [{ id: 'h-alike', name: shown, category: 'economy' }, ...town.institutions] });
      const all = await w.served([own('reason', `OWN by the ${held}.`)]);
      for (const road of RECORD_ROADS) expect([plain(all[road]).arrivalScene ?? null, plain(all[road]).history.founding.reason ?? null], `${held}, ${road}`).toEqual([null, null]);
    }
  });

  it('words with accents that name nobody are served as they are written, to the byte', async () => {
    await lay(named('Gudr\u00fan Pact', 'Bj\u00f6rn Cellar'));
    const words = 'OWN Gudr\u00fan of \u0160ibenik sold cr\u00e8me \u2014 and <b>Bj\u00f6rn</b> \u017cur \u2014 to al-Tam\u012bm\u012b, \u041c\u043e\u0441\u043a\u0432\u0430.';
    const typed = 'OWN Gudru\u0301n sold <i>cre\u0300me</i>.';
    const all = await w.served([own('reason', words), own('dues', typed)]);
    for (const road of RECORD_ROADS.filter((r) => r !== 'import')) for (const html of [words, typed]) expect(has(all[road], html), `${road}: ${html}`).toBe(true);
    expect(all.import.data.history.founding.reason).toBe(words.replace(/<[^>]*>/g, ''));
    expect(all.import.data.history.currentTensions[0].description).toBe('OWN Gudr\u00fan sold cr\u00e8me.');
  });

  it('a line of the chronicle, and a rumour\'s words, are held back alike', async () => {
    const lines = ['The Gudrun Pact lost standing.', 'THE GUDRU\u0301N PACT met.', 'The Bjorn Cellar was damaged.', 'The Bjo\u0308rn Cellar burned.', 'BJ\u00d6RN CELLAR closed.', 'The Harbour mill was damaged at \u0160ibenik.'];
    const told = [`The ${MASK} lost standing.`, `THE ${MASK} met.`, 'The Harbour mill was damaged at \u0160ibenik.'];
    const rumours = [['The Gudrun Pact buys rope.', `The ${MASK} buys rope.`], ['Seen at the Bjorn Cellar.', undefined], ['A wolf at \u0160ibenik.', 'A wolf at \u0160ibenik.']];
    await w.q('update public.settlements set campaign_state = $2::jsonb where id = $1', [T, JSON.stringify({ phase: 'canon', canonizedAt: '2026-11-30T00:00:00.000Z',
      eventLog: lines.map((narrativeSummary, i) => ({ id: `e${i}`, appliedAt: `2026-12-0${i + 1}T00:00:00.000Z`, narrativeSummary })) })]);
    await lay({ ...named('Gudr\u00fan Pact', 'Bj\u00f6rn Cellar'), publicProse: { v: '1', blocks: { 'town:rumors': rumours.map(([telling]) => ({ telling, heard: 'at the mill' })) } } });
    const all = await w.served([]);
    // RE-AIMED (CHRONICLE 1, D; the owner's word of 2026-12-23): no shared page serves a chronicle; its lines are read on the shared map
    for (const road of ['listed', 'previewGallery']) expect(all[road].chronicle, road).toEqual([]);
    expect((await sharedMapLog(w.q, w.anon, OWNER, T)).map((e) => e.narrativeSummary).sort()).toEqual([...told].sort());
    for (const road of RECORD_ROADS) expect(rec(all[road]).publicProse.blocks['town:rumors'].map((r) => r.telling), road).toEqual(rumours.map(([, x]) => x));
  });

  it("where readers are told a plain government, the words that name the seat's holder are told alike", async () => {
    const folk = { way: 'office', box: 'folk.town.office', name: 'Town Mayor', title: 'Mayor', desc: 'The townsfolk choose a mayor.', modifier: null, modifiers: [], verdicts: { ruler: 'civic', body: false, office: null, form: {} } };
    const seated = (name) => ({ ...TOWN, powerStructure: { governingName: name, government: 'Red Council', stability: 'Stable',
      seat: { v: 1, from: 'born', kind: 'merchant', sex: null, way: 'office', box: 'merchant.town.office', name: 'Red Council', title: 'Red Speaker', desc: 'They choose a speaker.', modifier: null, modifiers: [],
        verdicts: null, officePart: 0, crisis: null, standing: null, folk, why: { seat: 'strongest', way: [] }, vacant: false, captureState: null },
      factions: [{ faction: name, power: 45, category: 'economy', hidden: true, isGoverning: true, desc: 'They hold the seat.' }, ...TOWN.powerStructure.factions] } });
    const told = 'OWN the Officials hold the well.';
    await readersAreGiven(seated('The Gudr\u00fan Hand'), [
      ['OWN the Gudr\u00fan Hand holds the well.', told], ['OWN the Gudrun Hand holds the well.', told], ['OWN The GUDRUN HAND holds the well.', told],
      ["OWN the Gudrun Hand's well is deep.", "OWN the Officials' well is deep."], ['OWN by Gudr\u00fan alone.', 'OWN by Gudr\u00fan alone.'], ['OWN words.', 'OWN words.']]);
    await readersAreGiven(seated('The Gudrun Hand'), [
      ['OWN the Gudr\u00fan Hand holds the well.', told], ['OWN THE GUDR\u00daN HAND holds the well.', told], ['OWN the Gudrun Hand holds the well.', told],
      ["OWN the Gudr\u00fan Hand's well is deep.", "OWN the Officials' well is deep."], ['OWN by Gudrun alone.', 'OWN by Gudrun alone.'], ['OWN words.', 'OWN words.']]);
    // the holder's stored name itself typed with its mark as a sign of its own
    await lay(seated('The Gudru\u0301n Hand'));
    const six = ['the Gudru\u0301n Hand', 'the Gudr\u00fan Hand', 'the Gudrun Hand', 'the GUDRUN HAND', 'the Gudr<b>u\u0301</b>n Hand', 'the Gudru&#769;n Hand'];
    expect(given(await w.served(Object.keys(PLACES).map((k, i) => own(k, `OWN ${six[i]} holds the well.`)))), 'written').toEqual(everywhere(six.map(() => told)));
  });

  it('the page and the server read words by one rule', async () => {
    const one = async (sql, args) => (await w.q(`select ${sql} as x`, args))[0].x;
    for (const [text, names] of [['The Gudrun Pact, GUDR\u00daN PACT and Gudru\u0301n Pact', ['Gudr\u00fan Pact']], ['Bjo\u0308rn and \u0150rs', ['Bj\u00f6rn', 'ors']], ['\u00c5\u030a \u212bngstrom ANGSTROM', ['\u00c5ngstr\u00f6m']],
      ['cre\u0300me, nothing named', ['Gudr\u00fan']], ['\u0130stanbul \u0131ris \u00de\u00f3rr stra\u00dfe', ['Istanbul', 'iris', '\u00feorr', 'strasse']], ['Shir\u014d', ['Shir\u014d no Loft', 'Shiro']], ['\u00e9', [null, '', 'e']]]) {
      const asked = names.filter((n) => typeof n === 'string');
      expect(await one('public._gallery_mask_text($1, $2::text[])', [text, names]), text).toBe(maskText(text, asked));
      expect(await one('public._gallery_fold_near($1)', [text]), text).toBe(foldCase(text.normalize('NFC')));
    }
    expect(maskText('The Gudrun Pact, GUDR\u00daN PACT and Gudru\u0301n Pact', ['Gudr\u00fan Pact']), 'anchored').toBe(`The ${MASK}, ${MASK} and ${MASK}`);
    for (const html of ['Gudru\u0301n', 'Gudr<b>u</b>\u0301n', 'Gudru&#769;n &amp; cre\u200b\u0300me', 'Gudr\u00fan']) expect(ownWordsText(html), html).toBe(await one('public._own_words_text($1)', [html]));
    expect(ownWordsText('Gudr<b>u</b>&#769;n'), 'anchored').toBe('Gudr\u00fan');
    const cut = (lines, hidden, longer) => one('public._closed_strings_cut($1::jsonb, $2::text[], $3::text[])', [JSON.stringify(lines), hidden, longer]);
    const lines = ['Old Bj\u00f6rn Cellar Inn', 'the Old Bjorn Cellar Inn stood', 'the Bjorn Cellar', 'the Bjorn Cellar by the Old Bjorn Cellar Inn', '\u0160ibenik'];
    expect(await cut(lines, ['Bj\u00f6rn Cellar'], ['Old Bj\u00f6rn Cellar Inn'])).toEqual([lines[0], lines[1], lines[4]]);
    expect(await cut({ a: { b: lines[2], c: 1 }, d: lines[4] }, ['Bjorn Cellar'], [])).toEqual({ a: { c: 1 }, d: lines[4] });
  });
});
