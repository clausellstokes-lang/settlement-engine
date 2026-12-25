/**
 * round1VoicesChanged.test.js: WHO SPEAKS, WHAT A POWER SAYS AND HOW A HOUSE IS CALLED, AFTER A CHANGE. Births as the forge's button sends them, each
 * changed as its maker would change it, through the one door; the lines are read by this file's own words. A place whose watch, garrison,
 * militia and hired company are gone has nobody on a paid round, and a house that stands alone needs no bracket to tell it from another.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { buildJournalPages } from '../../../src/foundry/journalPages.js';
import { buildViewModel } from '../../../src/pdf/lib/viewModel.js';
import { printRecordOf } from '../../../src/domain/display/printRecord.js';
import { institutionDisplayNameShownIn, institutionHouseLabelShownIn } from '../../../src/domain/display/institutionDisplayNameShown.js';
import { powerSaysOf } from '../../../src/domain/display/powerSays.js';
import { POWER_LINES } from '../../../src/data/powerSays/index.js';
import { bornAs, loadGenerationLawPayloads } from '../../helpers/round1Births.js';
import { changedBy, changedInTurns } from '../../helpers/round1Changes.js';

/** @type {any[]} */ let births = [];
/** @type {any[]} */ let changed = [];
/** @type {any[]} */ let unguarded = [];
beforeAll(async () => {
  await loadGenerationLawPayloads();
  births = ['hamlet', 'village', 'town', 'city'].flatMap((size) => Array.from({ length: 17 }, (_, i) => bornAs(size, `after-${size}-${i}`)));
  changed = changedInTurns(births).map((x) => x.s);
  unguarded = births.filter((s, i) => s.tier === 'village' || (s.tier === 'town' && i % 2)).map((s) => changedBy(s, 'the force gone')).filter(Boolean);
}, 120000);

/** Any house that keeps order or bears arms, by its name. */
const FORCE = /watch|garrison|barracks|militia|guard|mercenar|free compan|hired|citadel|patrol/i;
/** Of those who go round at night, are paid for it, stand at a post, search, chase or catch. */
const ON_THE_ROUND = /same way round every night|run after us|turned over our beds|the day they're paid|past our door twice|gone past the window|noise at night it's them|past our house in twos|[Bb]ring one of them in|all the way round and meet|\b(?:his|our) rounds\b|\b(?:our|their) pay\b|get paid|on duty|in pairs now|search (?:the|a) (?:house|cart)|turn out our pockets|when they come to search|catch them|we catch|after dark (?:we|says)|move along|guarding/;
const saysOf = (/** @type {any} */ s) => [...powerSaysOf(s, POWER_LINES)].flatMap(([name, rows]) => rows.map((r) => ({ name, of: r.of, text: r.text })));

describe('nobody keeps a paid watch', () => {
  test('no power tells of one, and every power still speaks of itself, the place and every other', () => {
    const none = [...births, ...changed, ...unguarded].filter((s) => !s.institutions.some((/** @type {any} */ i) => FORCE.test(i.name)));
    const armed = none.filter((s) => powerSaysOf(s, POWER_LINES).has('Military'));
    expect(armed.length).toBeGreaterThan(20);
    expect(armed.flatMap((s) => saysOf(s).filter((r) => (r.name === 'Military' || r.of === 'Military') && ON_THE_ROUND.test(r.text)).map((r) => `${s._seed} ${r.name} of ${r.of}: ${r.text}`))).toEqual([]);
    for (const s of armed) { const says = powerSaysOf(s, POWER_LINES); for (const [name, rows] of says) expect(rows.length, `${s._seed} ${name}`).toBe(says.size + 1); }
  });
  test('where one is kept they are told as before', () => {
    const kept = [...births, ...changed].filter((s) => s.institutions.some((/** @type {any} */ i) => /watch|garrison/i.test(i.name)));
    expect(kept.flatMap(saysOf).filter((r) => ON_THE_ROUND.test(r.text)).length).toBeGreaterThan(10);
  });
});

describe('a house that stands alone', () => {
  const GRADES = ['Apothecary (established)', 'Bowyers & fletchers (guild)', 'Mint (official)', 'Priest (resident)', 'Tanner (established)'];
  const BRACKET = /\((?:established|guild|official|resident)\)/;
  const strings = (/** @type {any} */ v, /** @type {string[]} */ out = []) => { if (typeof v === 'string') out.push(v); else if (v && typeof v === 'object') Object.values(v).forEach((x) => strings(x, out)); return out; };
  test('is called by its name in every list and on every page of the document', () => {
    const read = [...births.filter((_, i) => i % 3 === 1), ...changed.filter((_, i) => i % 3 === 1)].filter((s) => s.institutions.some((/** @type {any} */ i) => GRADES.includes(i.name)));
    expect(read.length).toBeGreaterThan(18);
    const wrong = read.flatMap((s) => {
      const p = printRecordOf(s, { audience: 'owner' });
      const pages = strings(buildJournalPages(buildViewModel({ settlement: p, phase: 'canon' }), { variant: 'canon_dossier', faithUnlocked: true, settlement: p }));
      return [...pages, ...s.institutions.flatMap((/** @type {any} */ i) => [institutionHouseLabelShownIn(i, s), institutionDisplayNameShownIn(i, s)])].filter((l) => BRACKET.test(l)).map((l) => `${s._seed}: ${BRACKET.exec(l)?.input.slice(0, 200)}`);
    });
    expect(wrong).toEqual([]);
  });
  test('keeps its bracket beside another of the name, where it does not stand, and where its maker wrote it; a bracket that tells something stays', () => {
    const town = (/** @type {any[]} */ ...institutions) => ({ tier: 'town', institutions });
    const said = (/** @type {any} */ house, /** @type {any} */ s) => institutionHouseLabelShownIn(house, s);
    const [big, small] = [{ name: 'Apothecary (established)' }, { name: 'Apothecary' }];
    expect([said(big, town(big)), said(big.name, town(big))]).toEqual(['Apothecary', 'Apothecary']);
    expect([said(big, town(big, small)), said(small, town(big, small))]).toEqual(['Apothecary (established)', 'Apothecary']);
    expect(said({ name: 'Tanner (established)' }, town({ name: 'Tanner (established)' }, { name: 'Tanners' }))).toBe('Tanner (established)');
    expect(said(big.name, town(small))).toBe('Apothecary (established)');
    expect(said({ ...big, source: 'custom' }, town({ ...big, source: 'custom' }))).toBe('Apothecary (established)');
    for (const name of ['Carpenter (part-time)', 'Mine (open cast)', 'Inns and taverns (district)', 'My hall (guild)']) expect(said({ name }, town({ name }))).toBe(name);
  });
});
