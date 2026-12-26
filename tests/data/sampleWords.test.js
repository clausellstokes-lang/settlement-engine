/**
 * tests/data/sampleWords.test.js: WHAT IS WRITTEN FOR A SAMPLE CHANGES ITS WORDS AND NO FACT (SAMPLE WORDS, 2026-12-25).
 *
 *   1. the files that ship, whatever they hold, have no fault against the record of each sample (src/data/samples/<name>.record.json)
 *      (the guard, tests/helpers/sampleWordsGuard.js, held to the narration service's own fields, caps and scan; `needs` by the script);
 *   2. the guard refuses each fault it is there for;
 *   3. a text is laid on only while it is still true of what stands: each reason to leave one out.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';

import { EVERY_SAMPLE, SAMPLE_SETTLEMENTS } from '../../src/data/sampleSettlements.js';
import { SAMPLE_NAMES } from '../../src/data/samples/names.js';
import { WRITTEN_SAMPLES } from '../../src/data/samples/written.js';
import { hasSampleWords, narratedSample, standingWords, textAt, textsOf, thingsOf } from '../../src/lib/sampleWords.js';
import { applyUserEdit } from '../../src/domain/userEdits.js';
import { faultsOfFile, fileOf, forgeSample, needsOf, slugOf, withNeeds, namedThings } from '../../scripts/sample-words.mjs';
import { readRecord } from '../../scripts/sample-records.mjs';
import { capFor, dailyLifeKeys, emptyFile, faultsOf, figuresIn, noteKeys, PARTS, rewrittenPaths, saidRowsOf } from '../helpers/sampleWordsGuard.js';
import { powersSaying, wordsOfMine } from '../helpers/sampleWordsOfMine.js';

const CNOCBY = SAMPLE_SETTLEMENTS[0];
const read = (/** @type {any} */ sample) => JSON.parse(readFileSync(fileOf(sample), 'utf8'));
const clone = (/** @type {any} */ v) => JSON.parse(JSON.stringify(v));
/** @type {any} */ let cnocby;
/** @type {Map<string, any>} */ const forged = new Map();
beforeAll(() => { for (const s of EVERY_SAMPLE) forged.set(s.id, forgeSample(s)); cnocby = forged.get(CNOCBY.id); }, 120_000);

/** A file with one text, its needs worked out. @param {string} path @param {string} text @param {string} [was] */
const one = (path, text, was = textAt(cnocby, path)?.text) => withNeeds(cnocby, { ...emptyFile(), words: [{ path, was, text }] });
/** @param {Record<string, any>} parts */
const file = (parts) => withNeeds(cnocby, { ...emptyFile(), ...parts });
const curly = (/** @type {string} */ t) => t.replaceAll("'", '\u2019');

describe('the words files that ship', () => {
  it.each(EVERY_SAMPLE.map((s) => /** @type {[string, any]} */ ([s.name, s])))('%s: every word written stands in its place and invents nothing', (_, sample) => {
    const words = read(sample);
    expect(Object.keys(words)).toEqual([...PARTS]);
    expect(faultsOfFile(readRecord(sample), words)).toEqual([]);
  });

  it('the list of the samples something is written for is what the files hold', () => {
    expect([...WRITTEN_SAMPLES]).toEqual(EVERY_SAMPLE.filter((s) => hasSampleWords(read(s))).map((s) => s.id));
  });

  it('the list of their names is every sample there is', () => {
    expect(SAMPLE_NAMES).toEqual(EVERY_SAMPLE.map((s) => ({ id: s.id, name: s.name, tier: s.tier, slug: slugOf(s) })));
  });
});

describe('the guard reads the narration service\'s own fields', () => {
  it('knows the prose the service rewrites, and nothing else', () => {
    const paths = rewrittenPaths(cnocby);
    for (const path of ['arrivalScene', 'settlementReason.0', 'powerStructure.factions.0.desc', 'npcs.0.secret.what', 'institutions.0.desc', 'economicViability.summary']) expect(paths.has(path), path).toBe(true);
    for (const path of ['name', 'tier', 'npcs.0.name', 'npcs.0.role', 'institutions.0.name', 'powerStructure.factions.0.faction', 'history.historicalEvents.0.name']) {
      expect(typeof textAt(cnocby, path)?.text, path).toBe('string');
      expect(paths.has(path), path).toBe(false);
    }
  });

  it('knows the notes, the hours and the caps', () => {
    expect([...noteKeys()]).toEqual(expect.arrayContaining(['economics', 'npcs', 'viability']));
    expect([...dailyLifeKeys()]).toEqual(['dawn', 'morning', 'midday', 'evening', 'night']);
    expect(capFor(cnocby, 'npcs.0.goal.short')).toBe(280);
    expect(capFor(cnocby, `npcs.${cnocby.npcs.length - 1}.goal.short`)).toBe(280);
    expect(capFor(cnocby, 'arrivalScene')).toBe(900);
  });

  it.each(EVERY_SAMPLE.map((s) => /** @type {[string, string]} */ ([s.name, s.id])))('%s: the forge\'s own texts, set as a file is set, have no fault', (_, id) => {
    const record = forged.get(id);
    const set = (/** @type {string} */ t) => curly(t).replaceAll('!', '.').replace(/\s*[\u2013\u2014]\s*/g, ', ').replace(/"([^"]*)"/g, '\u201C$1\u201D');
    const words = [...rewrittenPaths(record)].map((path) => ({ path, was: textAt(record, path)?.text, text: set(String(textAt(record, path)?.text)) }));
    expect(words.length).toBeGreaterThan(40);
    expect(faultsOf(record, { ...emptyFile(), words })).toEqual([]);
  });

  it('passes the words of my own, on each of the three', () => {
    for (const record of forged.values()) expect(faultsOfFile(record, wordsOfMine(record))).toEqual([]);
  });
});

describe('the guard refuses', () => {
  /** @type {Array<[string, () => any, RegExp]>} */
  const refused = [
    ['a field the service leaves alone', () => one('name', 'Cnocby'), /not a field/],
    ['a place that is not there', () => one('npcs.99.goal.short', 'Rest.', 'Rest.'), /not a field/],
    ['a `was` one letter away from what stands', () => one('pressureSentence', said(), `${cnocby.pressureSentence} `), /letter for letter/],
    ['a name nobody here bears', () => one('pressureSentence', `${said()} Even so, old Ferrick sleeps.`), /"Ferrick"/],
    ['a name that opens a sentence by its possessive', () => one('pressureSentence', `${said()} Ferrick\u2019s dogs bark.`), /"Ferrick\u2019s"/],
    ['an order nobody founded', () => one('pressureSentence', `${said()} They pay the Order of the Iron Hand.`), /"Iron/],
    ['a figure of my own in numerals', () => one('pressureSentence', `${said()} It cost 7,431 crowns.`), /figure 7431/],
    ['a figure of my own in words', () => one('pressureSentence', `${said()} It cost seven thousand and thirty-one crowns.`), /figure 7031/],
    ['the settlement\'s name left out', () => one('arrivalScene', 'A place like any other.'), /"cnocby" of the forge's text is gone/],
    ['a short field past its cap', () => one('npcs.0.goal.short', 'so '.repeat(100)), /holds 280/],
    ['a prose field past its cap', () => one('pressureSentence', `${said()} ${'so '.repeat(300)}`), /holds 900/],
    ['an empty text', () => one('pressureSentence', ' '), /no text/],
    ['a field written twice', () => file({ words: [...one('pressureSentence', said()).words, ...one('pressureSentence', said()).words] }), /twice/],
    ['a long dash', () => one('pressureSentence', `${said()} It is late \u2014 very late.`), /a long dash/],
    ['an exclamation mark', () => file({ thesis: 'It is late!' }), /thesis: it holds an exclamation mark/],
    ['a straight quote', () => file({ notes: { npcs: "It's late." } }), /notes\.npcs: it holds a straight quote/],
    ['a name in the thesis', () => file({ thesis: 'All here fear old Ferrick.' }), /thesis: .*"Ferrick"/],
    ['a figure in a note', () => file({ notes: { npcs: 'There are 7,431 of them.' } }), /notes\.npcs: the figure 7431/],
    ['a note for a page that has none', () => file({ notes: { map: 'Look.' } }), /notes\.map: the narration service writes no such part/],
    ['a name in the daily life', () => file({ dailyLife: { dawn: 'By dawn old Ferrick is up.' } }), /dailyLife\.dawn: .*"Ferrick"/],
    ['an hour that is not one', () => file({ dailyLife: { noon: 'Bread.' } }), /dailyLife\.noon: the narration service writes no such part/],
    ['a name in a marker', () => file({ identityMarkers: ['The bell of old Ferrick.'] }), /identityMarkers\.0: .*"Ferrick"/],
    ['a grievance without its matter', () => file({ frictionPoints: [{ who: 'Someone' }] }), /frictionPoints: not as the narration service writes it/],
    ['a connection to nobody', () => file({ connectionsMap: [{ from: 'Someone', to: '', nature: 'owes' }] }), /connectionsMap: not as the narration service writes it/],
    ['a fourth hook', () => file({ dmCompass: { hooks: ['a', 'b', 'c', 'd'], redFlags: [], twist: '' } }), /dmCompass: not as the narration service writes it/],
    ['a hook past its cap', () => file({ dmCompass: { hooks: ['so '.repeat(100)], redFlags: [], twist: '' } }), /dmCompass\.hooks\.0: 300 signs/],
    ['a part the service does not write', () => ({ ...emptyFile(), rumours: [] }), /rumours: no such part/],
    ['a power that is none here', () => file({ powers: { Wizards: { self: { was: 'x', text: 'We are not from round here.' } } } }), /powers\.Wizards: no such power speaks here/],
    ['a line of a power about one that is not here', () => file({ powers: { [row().speaker]: { Wizards: { was: 'x', text: 'They are not from round here.' } } } }), /\.Wizards: it says nothing of that/],
    ['a power\'s line whose `was` is one letter away from the row', () => spoken('We count for little here.', { was: `${row().was} ` }), /self: `was` is not, letter for letter/],
    ['a power\'s line with more in it than its two texts', () => spoken('We count for little here.', { cell: 'self' }), /an entry holds was and text alone, not cell/],
    ['a power\'s line of three words', () => spoken('We are here.'), /self: 3 words, and a power says 4 to 40/],
    ['a power\'s line of forty-one words', () => spoken('so '.repeat(41)), /self: 41 words/],
    ['a power\'s line without a word', () => spoken(' '), /self: no text/],
    ['a power\'s line with its own quotation marks', () => spoken('\u201cWe count for little here.\u201d'), /self: it holds a quotation mark/],
    ['a power\'s line that names somebody nobody knows', () => spoken('We owe it all to old Ferrick.'), /self: .*"Ferrick"/],
    ['a figure in a power\'s line', () => spoken('There are 7,431 of us here.'), /self: the figure 7431/],
    ['a long dash in a power\'s line', () => spoken('We wait here \u2014 as we always have.'), /self: it holds a long dash/],
    ['the streets of a place that has none', () => spoken('We sweep the streets before anyone wakes.'), /self: it names streets/],
    ['a `needs` made by hand', () => ({ ...file({ thesis: 'Cnocby waits.' }), needs: { thesis: [] } }), /needs: not what scripts\/sample-words\.mjs gives/],
    ['a missing `needs`', () => ({ ...file({ thesis: 'Cnocby waits.' }), needs: {} }), /needs: not what/],
  ];
  const said = () => curly(cnocby.pressureSentence);
  const row = () => saidRowsOf(cnocby)[0];
  /** The first power's line of itself. @param {string} text @param {any} [more] */
  const spoken = (text, more = {}) => file({ powers: { [row().speaker]: { self: { was: row().was, text, ...more } } } });
  it.each(refused)('%s', (_, words, fault) => expect(faultsOfFile(cnocby, words()).join('\n')).toMatch(fault));

  it('a figure of the forge\'s text left out', () => {
    const path = [...rewrittenPaths(cnocby)].find((p) => figuresIn(String(textAt(cnocby, p)?.text)).size > 0) ?? '';
    expect(faultsOf(cnocby, one(path, 'It passed.')).join('\n')).toMatch(/the figure \d+ of the forge's text is gone/);
  });

  it('and takes a figure of the record in either form', () => {
    expect([...figuresIn('eighty-two people, 82 beds, one road, two hundred and six sheep')]).toEqual([82, 206]);
    expect(faultsOfFile(cnocby, file({ thesis: 'Eighty-two people live here.' }))).toEqual([]);
  });
});

describe('what the powers say', () => {
  it('each power has a line of itself, one of the settlement and one of every other power, and the site\'s own lines have no fault', () => {
    for (const record of forged.values()) {
      const names = record.powerStructure.factions.map((/** @type {any} */ f) => f.faction);
      const rows = saidRowsOf(record);
      for (const name of names) expect(rows.filter((r) => r.speaker === name).map((r) => r.of).sort()).toEqual(['self', 'place', ...names.filter((/** @type {string} */ n) => n !== name)].sort());
      expect(faultsOfFile(record, withNeeds(record, { ...emptyFile(), powers: powersSaying(record, ({ was }) => curly(was)) }))).toEqual([]);
    }
  });

  it('a text of theirs needs who speaks and who is spoken of, beside what it names', () => {
    const [first, second] = cnocby.powerStructure.factions.map((/** @type {any} */ f) => f.faction);
    const { needs } = file({ powers: { [first]: { self: { was: '', text: 'We sent the mill our thanks.' }, [second]: { was: '', text: 'They never sent us theirs.' } } } });
    expect(needs[`powers.${first}.self`]).toEqual(expect.arrayContaining([`power:${first}`, 'institution:Mill']));
    expect(needs[`powers.${first}.${second}`]).toEqual(expect.arrayContaining([`power:${first}`, `power:${second}`]));
  });

  it('a power gone takes with it what it says and what is said of it, and the others keep theirs', () => {
    const all = file({ powers: powersSaying(cnocby, (_, n) => `We say this, whoever asks us, number ${'x'.repeat(n + 1)}.`) });
    const [first, ...others] = cnocby.powerStructure.factions.map((/** @type {any} */ f) => f.faction);
    expect(standingWords(cnocby, all)?.says).toEqual(all.powers);
    const town = clone(cnocby);
    town.powerStructure.factions.shift();
    const says = standingWords(town, all)?.says ?? {};
    expect(Object.keys(says).sort()).toEqual([...others].sort());
    for (const of of Object.values(says)) expect(Object.keys(of)).not.toContain(first);
  });
});

describe('what a text needs', () => {
  it('names every thing it speaks of, by its stored name', () => {
    const [captain, miller] = cnocby.npcs;
    expect(needsOf(cnocby, { text: 'In Cnocby the militia drills beside the mill, and the good timber is gone.' })).toEqual(expect.arrayContaining(
      ['settlement:Cnocby', 'institution:Citizen militia', 'institution:Mill', 'resource:mountain_timber, depleted']));
    expect(needsOf(cnocby, { text: curly(`${captain.name.split(' ')[0]} waits.`) })).toEqual([`person:${captain.name}`]);
    expect(needsOf(cnocby, { text: `Ask ${captain.role}.` })).toContain(`role:${captain.name}, ${captain.role}`);
    expect(needsOf(cnocby, { text: 'Eighty-two people, and a village none the less.' })).toEqual(['tier:village', 'population:82']);
    const tie = needsOf(cnocby, { text: curly(`${captain.name} will not sit beside ${miller.name}.`) }).filter((n) => n.startsWith('tie:'));
    expect(tie.length).toBeGreaterThan(0);
    expect(needsOf(cnocby, { text: 'It rains.', path: 'npcs.0.goal.short' })).toEqual([`row:npcs.0:${captain.name}`]);
  });

  it('does not take the settlement\'s own name for one of its houses', () => {
    const crag = forged.get('sample-blackcrag');
    expect(crag.institutions.some((/** @type {any} */ i) => i.name === 'Black market')).toBe(true);
    expect(needsOf(crag, { text: 'Black Crag waits.' })).toEqual(['settlement:Black Crag']);
    expect(needsOf(crag, { text: 'Black Crag has a black market.' })).toContain('institution:Black market');
  });

  it('every thing the script can name is one the page can look for', () => {
    for (const record of forged.values()) {
      const stands = thingsOf(record);
      expect(namedThings(record).map(({ thing }) => thing).filter((thing) => !stands.has(thing))).toEqual([]);
    }
  });
});

describe('the narrated copy', () => {
  it('is nothing at all while nothing is written', () => {
    expect(hasSampleWords(emptyFile())).toBe(false);
    expect(narratedSample(cnocby, emptyFile())).toBeNull();
    expect(standingWords(cnocby, emptyFile())).toBeNull();
  });

  it('is the whole record with every text laid on, and the record stays as it was', () => {
    const before = JSON.stringify(cnocby);
    const words = wordsOfMine(cnocby);
    const copy = narratedSample(cnocby, words);
    expect(JSON.stringify(cnocby)).toBe(before);
    for (const { path, text } of words.words) expect(textAt(copy, path)?.text).toBe(text);
    const { thesis, narrativeNotes, narratedDay, identityMarkers, frictionPoints, connectionsMap, dmCompass, ...back } = copy;
    expect({ thesis, narrativeNotes, narratedDay, identityMarkers, frictionPoints, connectionsMap, dmCompass }).toEqual({
      thesis: words.thesis, narrativeNotes: words.notes, narratedDay: words.dailyLife, identityMarkers: words.identityMarkers,
      frictionPoints: words.frictionPoints, connectionsMap: words.connectionsMap, dmCompass: words.dmCompass });
    for (const { path, was } of words.words) { const at = textAt(back, path); if (at) at.holder[at.key] = was; }
    expect(back).toEqual(cnocby);
  });

  it('takes a frozen record, as the store hands it', () => {
    const freeze = (/** @type {any} */ v) => { if (v && typeof v === 'object') { Object.values(v).forEach(freeze); Object.freeze(v); } return v; };
    expect(narratedSample(freeze(clone(cnocby)), wordsOfMine(cnocby)).thesis).toMatch(/^Cnocby keeps/);
  });
});

describe('a text is left out as soon as it is no longer true', () => {
  /** The keys of the texts still laid on after a change. @param {any} words @param {(town: any) => void} change */
  const left = (words, change) => {
    const town = clone(cnocby);
    change(town);
    const copy = narratedSample(town, words);
    if (!copy) return [];
    return textsOf({ ...words, words: words.words.filter((/** @type {any} */ w) => textAt(copy, w.path)?.text === w.text), thesis: copy.thesis, notes: copy.narrativeNotes,
      dailyLife: copy.narratedDay, identityMarkers: copy.identityMarkers, frictionPoints: copy.frictionPoints, connectionsMap: copy.connectionsMap, dmCompass: copy.dmCompass }).map(({ text }) => text);
  };
  const captain = () => cnocby.npcs[0];
  const every = () => file({
    words: [{ path: 'arrivalScene', was: cnocby.arrivalScene, text: 'A' }, { path: 'npcs.0.goal.short', was: captain().goal.short, text: 'B' }, { path: 'institutions.2.desc', was: cnocby.institutions[2].desc, text: 'C' }],
    thesis: 'The mill turns.', notes: { npcs: curly(`Watch ${captain().name}.`), economics: 'All is well.' },
    dailyLife: { dawn: 'The mill wakes.', night: 'All sleep.' }, identityMarkers: ['Dust from the mill.', 'Cold hands.'],
    frictionPoints: [{ who: curly(captain().name), what: 'Holds a grudge.' }, { who: 'Everyone', what: 'Grumbles.' }],
    connectionsMap: [{ from: curly(captain().name), to: 'Elders', via: '', nature: 'answers to' }, { from: 'Elders', to: 'Manor', via: '', nature: 'bows to' }],
    dmCompass: { hooks: ['The mill stops.', 'Rain comes.'], redFlags: ['Never cross the mill.'], twist: curly(`${captain().name.split(' ')[0]} lied.`) },
  });

  it('all of it stands on the settlement as it was opened', () => expect(left(every(), () => {})).toHaveLength(textsOf(every()).length));

  it('an institution removed: every text that speaks of it goes, in every part, and the others stand', () => {
    const texts = left(every(), (t) => { t.institutions = t.institutions.filter((/** @type {any} */ i) => i.name !== 'Mill'); });
    expect(texts.join('\n')).not.toMatch(/mill/i);
    expect(texts).toEqual(expect.arrayContaining(['A', 'B', 'All is well.', 'All sleep.', 'Cold hands.', 'Rain comes.']));
    expect(texts).not.toContain('C');
  });

  it('an institution that stands in ruins is gone as well', () => {
    expect(left(every(), (t) => { t.institutions[2].status = 'destroyed'; }).join('\n')).not.toMatch(/mill/i);
  });

  it('a person renamed, one who left, one who died: nothing speaks of them', () => {
    for (const change of [(/** @type {any} */ t) => { t.npcs[0].name = 'Someone Else'; }, (/** @type {any} */ t) => { t.npcs.shift(); }, (/** @type {any} */ t) => { t.npcs[0].status = 'dead'; }]) {
      const texts = left(every(), change).join('\n');
      expect(texts).not.toMatch(new RegExp(captain().name.split(' ')[0]));
      expect(texts).toMatch(/The mill turns/);
    }
  });

  it('a row that moved up takes no text of the one that stood there', () => {
    const words = file({ words: [{ path: 'npcs.0.goal.short', was: captain().goal.short, text: 'B' }] });
    expect(left(words, (t) => { t.npcs.shift(); t.npcs[0].goal.short = captain().goal.short; })).toEqual([]);
  });

  it('a house or a person that moved up keeps what is written for it, and a power that rose does not', () => {
    const words = file({ words: [{ path: 'institutions.2.desc', was: cnocby.institutions[2].desc, text: 'C' }, { path: 'npcs.1.goal.short', was: cnocby.npcs[1].goal.short, text: 'B' },
      { path: 'powerStructure.factions.1.desc', was: cnocby.powerStructure.factions[1].desc, text: 'D' }] });
    const town = clone(cnocby);
    town.institutions.shift(); town.npcs.shift(); town.powerStructure.factions.shift();
    expect(standingWords(town, words)?.places.filter(({ path }) => !path.startsWith('defenseProfile'))).toEqual([{ path: 'institutions.1.desc', text: 'C' }, { path: 'npcs.0.goal.short', text: 'B' }]);
    // two of the same name: it is not known which of them the text is for
    town.institutions.unshift({ ...cnocby.institutions[0] }, { ...cnocby.institutions[2] }, { ...cnocby.institutions[1], name: 'Another' });
    expect(standingWords(town, words)?.places.some(({ text }) => text === 'C')).toBe(false);
  });

  it('a sentence the forge says otherwise now is not written over', () => {
    expect(left(one('pressureSentence', 'An old text.'), (t) => { t.pressureSentence = 'Another.'; })).toEqual([]);
  });

  it('time passed: another size, another count of people, a wood that came back, a tie that ended, a ruler of another trade', () => {
    const [a, b] = [captain(), cnocby.npcs[1]];
    /** @type {Array<[string, (t: any) => void]>} */
    const passed = [
      ['A village still.', (t) => { t.tier = 'town'; }],
      ['Eighty-two souls.', (t) => { t.population = 90; }],
      ['The timber is spent.', (t) => { t.resourceAnalysis.resourceConditions.find((/** @type {any} */ r) => r.key === 'mountain_timber').condition = 'available'; }],
      [curly(`${a.name} hates ${b.name}.`), (t) => { t.relationships = []; }],
      [`Ask ${a.role}.`, (t) => { t.npcs[0].role = 'the baker'; }],
      ['The Elders decide.', (t) => { t.powerStructure.factions.shift(); }],
      ['Alum goes out by the road.', (t) => { t.economicState.primaryExports = []; }],
      ['Cnocby waits.', (t) => { t.name = 'Newtown'; }],
    ];
    for (const [thesis, change] of passed) {
      expect(left(file({ thesis }), () => {}), thesis).toEqual([thesis]);
      expect(left(file({ thesis }), change), thesis).toEqual([]);
    }
  });

  it('what the maker typed is theirs, even where it is letter for letter what the forge wrote', () => {
    const typed = clone(cnocby);
    applyUserEdit(typed.npcs[0], 'goal.short', 'My own.');
    applyUserEdit(typed.npcs[0], 'goal.short', captain().goal.short);
    if (!typed.npcs[0]._userEdits?.['goal.short']) typed.npcs[0]._userEdits = { 'goal.short': { value: captain().goal.short, originalValue: 'x' } };
    expect(left(one('npcs.0.goal.short', 'B'), (t) => { t.npcs[0] = typed.npcs[0]; })).toEqual([]);
  });

  it('a text without its needs is never laid on', () => {
    expect(narratedSample(cnocby, { ...every(), needs: {} })).toBeNull();
  });
});
