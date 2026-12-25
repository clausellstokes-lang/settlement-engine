/** @vitest-environment jsdom */
/**
 * slipsPlace.test.js: THE HOUSES, THE PLACE, ITS HISTORY AND THE WORDS OF ITS SIZE, read against each other over thirty births (the slips of
 * 2026-12-25, docs/chair/2026-12-25/slips/place.md: every number below is a pair of that list). Each settlement is printed whole, by the
 * journal's own pages with the services, the rumours, the general desk's and the defence desk's lines, the PDF's prose, the lines a shared page prints of its institutions, the culture's first line and the feasts beside them, and no pair that was cured may stand in
 * one settlement. THE SCAN AT THE END reads every sentence of every size for a word that calls the place larger or smaller than it is.
 */
import { beforeAll, describe, expect, test } from 'vitest';

import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { buildViewModel } from '../../../src/pdf/lib/viewModel.js';
import { buildJournalPages } from '../../../src/foundry/journalPages.js';
import { generalDeskLines } from '../../../src/components/new/generalDeskRead.js';
import { cultureScopeLine } from '../../../src/domain/summary/settlementQuickGuide.js';
import { deriveFoundingTraditions } from '../../../src/domain/traditions/genesis.js';
import { describeTraditions } from '../../../src/domain/traditions/traditionDescription.js';
import { printRecordOf } from '../../../src/domain/display/printRecord.js';
import { toPublicSafe } from '../../../src/domain/display/publicSafe.js';
import { institutionDescShown } from '../../../src/domain/display/institutionDescShown.js';
import { buildPrintProse } from '../../../src/domain/display/stateProse/printProse.js';
import { defenseDeskRead } from '../../../src/components/new/defenseDeskRead.js';
import { servicesShownOf } from '../../../src/domain/display/townOffers.js';
import { townRumorWordsOf } from '../../../src/domain/rumors/rumorWords.js';
import { resolveSettlementCulture } from '../../../src/domain/resolveCulture.js';

const SIZES = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
/** The list's own settlements, then others of every size, so that each pair below has a settlement that held it. */
const LISTED = ['city:sl-city-1', 'city:sl-city-2', 'hamlet:sl-hamlet-1', 'hamlet:sl-hamlet-2', 'metropolis:sl-metropolis-1', 'thorp:sl-thorp-1',
  'town:sl-town-1', 'town:sl-town-2', 'town:sl-town-3', 'village:sl-village-1', 'village:sl-village-2', 'village:sl-village-3'];
const BIRTHS = [...LISTED, ...SIZES.flatMap((size) => [0, 1, 2].map((i) => `${size}:pl-${size}-${i}`))].map((x) => x.split(':'));

/** @typedef {{ seed: string, town: any, lines: string[], feasts: Array<{ weeks: number, text: string }>, services: any[], scope: string, force: string[], print: string[], shared: string[] }} Printed */
/** @type {Printed[]} */ let printed = [];

const plain = (/** @type {string} */ s) => s.replace(/<[^>]+>/g, '\n').replace(/&#0?39;|&rsquo;|&lsquo;|’|‘/g, "'").replace(/&amp;/g, '&').replace(/&quot;|“|”/g, '"').replace(/[*_]{1,3}/g, '');
const sentencesOf = (/** @type {string} */ s) => plain(s).split(/\n+|(?<=[.!?;:])\s+/).map((x) => x.trim()).filter(Boolean);
/** Where a line comes from, which no page prints. */
const NO_WORDS = new Set(['provenance', 'poolKey', 'blockId', 'spineKey', 'key', 'id']);
/** @param {unknown} v @returns {string[]} every string a desk's answer prints */
const stringsOf = (v) => (typeof v === 'string' ? [v] : v && typeof v === 'object' ? Object.entries(v).flatMap(([k, x]) => (NO_WORDS.has(k) ? [] : stringsOf(x))) : []);

beforeAll(async () => {
  await loadGenerationLawPayloads();
  printed = BIRTHS.map(([size, seed]) => {
    const town = generateSettlementPipeline(birthConfig({ settType: size }), null, { seed, customContent: {} });
    const rites = deriveFoundingTraditions(town);
    const feasts = describeTraditions(rites, town, { audience: 'owner' }).map((d, i) => ({ weeks: rites[i].window.weeks, text: String(d?.text ?? '') }));
    const shown = printRecordOf(town, { audience: 'owner' }); // as every caller hands it to a document
    const pages = buildJournalPages(buildViewModel({ settlement: shown, dmView: true }), { settlement: shown }).map((p) => p.markdown);
    const services = Object.values(servicesShownOf(town, { audience: 'owner' }) || {}).flat();
    const rumours = townRumorWordsOf(town).map((w) => `${w.telling} ${w.heard}`);
    const scope = plain(cultureScopeLine(town));
    const force = stringsOf(defenseDeskRead(town, { tier: town.tier }).forces);
    const print = stringsOf(buildPrintProse(shown)); // the PDF's own prose
    const copy = toPublicSafe(town);
    const shared = copy.institutions.map((/** @type {any} */ i) => institutionDescShown(i, copy, { audience: 'reader' }));
    return { seed, town, scope, feasts, services, force, print, shared, lines: [...pages, ...force, ...print, ...shared, ...services.map((/** @type {any} */ s) => String(s?.desc ?? '')), ...rumours, ...stringsOf(generalDeskLines(town, { tier: town.tier })), ...feasts.map((f) => f.text), scope].flatMap(sentencesOf) };
  });
}, 120000);

/** The settlements where `both` finds a pair, each with its words. @param {(p: Printed) => unknown} both */
const standing = (both) => printed.flatMap((p) => { const found = both(p); return found ? [`${p.seed}: ${typeof found === 'string' ? found : 'both'}`] : []; });
const line = (/** @type {Printed} */ p, /** @type {RegExp} */ re) => p.lines.find((l) => re.test(l));
const live = (/** @type {Printed} */ p, /** @type {string} */ name) => (p.town.institutions || []).some((/** @type {any} */ i) => i.name === name);
const event = (/** @type {Printed} */ p, /** @type {string} */ name) => (p.town.history?.historicalEvents || []).find((/** @type {any} */ e) => e.name === name);

describe('no cured pair stands in one settlement', () => {
  test('the thirty print every size, at length', () => {
    expect(printed.map((p) => p.town.tier)).toEqual(expect.arrayContaining(SIZES));
    for (const p of printed) { expect(p.lines.length, p.seed).toBeGreaterThan(80); expect(p.print.length, p.seed).toBeGreaterThan(12); expect(p.shared.filter(Boolean).length, p.seed).toBeGreaterThan(1); }
    expect(printed.filter((p) => p.force.length > 0).length).toBeGreaterThan(15);
  });

  test('11, 44, 95, 141, 159, 206: the first line of a culture and the houses are built of one thing', () => {
    expect(standing((p) => /masonry/.test(p.scope) && line(p, /timber on stone footings|raised on stone foundations|Timber construction|timber and stone|Timber and stone/i))).toEqual([]);
    expect(standing((p) => /built of earth|round thatched/.test(p.scope) && line(p, /^(?:Wattle-and-daub or timber|Timber-frame|Frames of timber|Built of timber|Timber construction|Multi-stor|Buildings of several storeys|Timber and stone, raised|Tall, crowded blocks)/))).toEqual([]);
    expect(standing((p) => /round foundations/i.test(p.town.arrivalScene || '') && ['thorp', 'hamlet', 'village'].includes(p.town.tier) && line(p, /between the newer halls/))).toEqual([]);
  });

  test('167, 204, 211, 251: a rite of two weeks is no day and no night', () => {
    expect(standing((p) => p.feasts.find((f) => f.weeks > 1 && /^A (?:[a-z]+ )?(?:day|night)\b|^A night/.test(plain(f.text)))?.text)).toEqual([]);
  });

  test('35, 36, 37, 52, 64, 65, 88, 116, 217, 250: the history beside itself and beside today', () => {
    expect(standing((p) => event(p, 'The Great Fire') && line(p, /oldest houses in .* stand at its middle/))).toEqual([]);
    expect(standing((p) => event(p, 'The Migration') && p.town.history.age - event(p, 'The Migration').yearsAgo <= 40 && line(p, /(?:fell into|disliked|steady friction).*/) && line(p, /old population|long-settled residents disliked/))).toEqual([]);
    expect(standing((p) => line(p, /would-be heir approaches outsiders/i))).toEqual([]);
    expect(standing((p) => line(p, /outcome still decides who/) && line(p, /papers still do not agree/))).toEqual([]);
    expect(standing((p) => line(p, /trade that had built the settlement/))).toEqual([]);
    expect(standing((p) => event(p, 'The Flood')?.yearsAgo > 30 && line(p, /newly-convenient claims/))).toEqual([]);
    expect(standing((p) => event(p, 'The Plague Years')?.yearsAgo > 60 && line(p, /survivors remember exactly/))).toEqual([]);
    expect(standing((p) => /^three smaller settlements/.test(p.town.history?.founding?.foundedBy || '') && line(p, /local people who did not want them there/))).toEqual([]);
  });

  test('14, 216: a paper of long ago is not about to be shown, and one charter lies in one place', () => {
    expect(standing((p) => line(p, /is about to be (?:introduced|executed)/) && (p.town.history?.historicalEvents || []).some((/** @type {any} */ e) => e.yearsAgo > 30 && (e.plotHooks || []).some((/** @type {string} */ h) => /is about to be/.test(h))) && !(p.town.history?.currentTensions || []).some((/** @type {any} */ t) => /disputed_land|infiltration_fear/.test(t.type)))).toEqual([]);
    expect(standing((p) => line(p, /both still lodged with the court/) && line(p, /original charter is held in a private archive/i))).toEqual([]);
  });

  test('10, 166, 205, 215, 248: the house of worship has one name', () => {
    expect(standing((p) => !(p.town.institutions || []).some((/** @type {any} */ i) => /^(?:Parish church|Cathedral|Great cathedral)/.test(i.name)) && line(p, /bell-ringer/))).toEqual([]);
    expect(standing((p) => resolveSettlementCulture(p.town) != null && line(p, /\bcathedral/i))).toEqual([]);
    expect(standing((p) => !['germanic', 'slavic', 'mixed'].includes(String(resolveSettlementCulture(p.town))) && line(p, /\b(?:the|for the|beside the|about the|for) church(?:es)?\b|\bchurch or its clergy|\bchurch institutions/i))).toEqual([]);
    expect(standing((p) => /african/.test(String(resolveSettlementCulture(p.town))) && line(p, /\b(?:for|pay for|about|ringing) (?:the )?temples?\b/i))).toEqual([]);
  });

  test('180, 247: one house or many', () => {
    expect(standing((p) => ['city', 'metropolis'].includes(p.town.tier) && line(p, /Stores: a granary|the granary would carry|the granary carries/))).toEqual([]);
    expect(standing((p) => live(p, 'Banking district') && line(p, /through its bank\.|at the bank\b/))).toEqual([]);
    expect(standing((p) => live(p, "Multiple adventurers' guilds") && line(p, /charter(?:ed)? hall/i))).toEqual([]);
  });

  test('45, 59, 73, 89, 152, 275: a house beside its services', () => {
    expect(standing((p) => /latin|greek/.test(String(resolveSettlementCulture(p.town))) && line(p, /\bAlewife\b|\bBrewster\b/))).toEqual([]);
    expect(standing((p) => p.services.some((s) => s.institution === 'Common grazing land' && /First to work it holds it/.test(s.desc)))).toEqual([]);
    expect(standing((p) => live(p, 'Pack animal trader') && line(p, /Mules, donkeys, and oxen for sale/))).toEqual([]);
    expect(standing((p) => line(p, /the lord or municipality/))).toEqual([]);
    expect(standing((p) => line(p, /Transport foot travellers and small goods/) && line(p, /Carts, beasts and walkers/))).toEqual([]);
  });
});

/** What each size is not called, in the words of its own pages. Houses, offices and other places by their own names stand below. */
const TOO_LARGE = /\b(?:towns?|townspeople|townsfolk|city|cities|districts?|suburbs?|avenues?|municipal\w*|metropolis)\b/i;
/** @type {Readonly<Record<string, RegExp>>} */
const NOT_SAID = {
  thorp: new RegExp(`${TOO_LARGE.source}|\\bstreets\\b`, 'i'),
  hamlet: new RegExp(`${TOO_LARGE.source}|\\bstreets\\b`, 'i'),
  village: TOO_LARGE,
  town: /\b(?:city|cities|metropolis|villagers?|hamlets?)\b/i,
  city: /\b(?:townspeople|townsfolk|villagers?|hamlets?|in town)\b/i,
  metropolis: /\b(?:townspeople|townsfolk|villagers?|hamlets?|in town)\b/i,
};
/**
 * What may be said: another place ("a larger city that no longer exists", the hamlet a village compares itself with), the general word on
 * druids, and a trade's or a power's own name.
 */
const OF_ANOTHER_PLACE = /larger (?:city|town|settlement)|town they started in|hidden groves in cities|gardens in cities|[Nn]ot even in a city|hamlet(?:'s lev|\blev| levy)|nearby town|partner town|neither town|any town/i;

describe('the words of a size', () => {
  test.each(SIZES)('no sentence of a %s calls it by the word of another size', (size) => {
    const wrong = printed.filter((p) => p.town.tier === size).flatMap((p) => {
      const names = [p.town.name, ...(p.town.npcs || []).map((/** @type {any} */ n) => n.name), ...(p.town.institutions || []).map((/** @type {any} */ i) => i.name)].filter(Boolean).map(plain);
      return p.lines.map((l) => names.reduce((out, n) => out.split(n).join('*'), l)).filter((l) => NOT_SAID[size].test(l) && !OF_ANOTHER_PLACE.test(l)).map((l) => `${p.seed}: ${l}`);
    });
    expect([...new Set(wrong)]).toEqual([]);
  });
});
