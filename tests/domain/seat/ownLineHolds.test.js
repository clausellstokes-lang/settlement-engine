/** ownLineHolds.test.js: a power's own line is asked of its people, its institutions and its share (SLIPS POWER, the second round); a settlement saved before prints it so. */
import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import { POWER_DESCRIPTION_LINES } from '../../../src/data/powerDescriptionLines.js';
import { powerDescShownOf } from '../../../src/domain/dossier/powerStrata.js';
import { CLAIMS, LEADERLESS, deniedLineOf, ownLineShown, weighsInPlace } from '../../../src/domain/seat/ownLineHolds.js';
import { HOLDER_LINES, HOLDER_LINES_BEFORE, holderLineIn } from '../../../src/generators/power/seatedRoster.js';
import { withTrueOwnLines } from '../../../src/generators/power/ownLines.js';
import { isAnOpeningOfTheForge } from '../../../src/data/powerOpenings.js';
import { inSeatWords } from '../../../src/generators/power/claimStanding.js';
import { lineSaidAnew } from '../../../src/domain/display/linesSaidAnew.js';
import { toPublicSafe } from '../../../src/domain/display/publicSafe.js';
import { CLERGY_AT_MARGINS, CLERGY_WITH_WEIGHT } from '../../../src/domain/factions/clergyLines.js';

const LAW = { _seatLawVersion: 3 };
const row = (faction, power, desc = '', extra = {}) => ({ faction, power, desc, powerLabel: power >= 38 ? 'Dominant' : power >= 25 ? 'Strong' : power >= 18 ? 'Significant' : power >= 10 ? 'Minor' : 'Suppressed', ...extra });
const place = (rows, { houses = [], npcs = [], prosperity = 'Moderate', stress = null, crime = 0 } = {}) => ({ _seed: 'own-line', tier: 'town', config: LAW, institutions: houses.map((name) => ({ name })), npcs, stress,
  economicState: { prosperity }, powerStructure: { seat: { kind: 'civic', way: 'council' }, factions: [row('Officials', 40, '', { isGoverning: true }), ...rows, ...(crime ? [row('Organized Crime', crime, '', { category: 'criminal' })] : [])] } });
const person = (power, house, rank = 1) => ({ id: `${power}-${house}`, name: 'Ada', memberships: [{ power, rank }], institution: { kind: 'house', key: house } });
const shown = (s, faction) => { const f = s.powerStructure.factions.find((x) => x.faction === faction); return powerDescShownOf(s, f, f.desc); };
const REST = ' No one clearly leads here; one scandal or one lost ally could change who does.';
const AT_THE_TABLE = 'They are always at the table, but cannot set their own terms.', ON_FEW = 'They have a say on only a few matters; on everything else they side with whoever will deal with them that week.';

/** [the power, its share, its line, a place where the line is not so, a place where it is] */
const CASES = [
  ['Merchants', 9, 'A small group of traders who come on market days; they speak up in small disputes but carry little weight beyond them.', { houses: ['Weekly market', 'Inn (multiple)'], npcs: [person('Merchants', 'Inn (multiple)')] }, { houses: ['Weekly market'] }],
  ['Merchants', 12, 'Merchants with local reach; a consistent civic presence, though other powers set the course here.', { houses: ['International trade center'] }, { houses: ['Weekly market'] }],
  ['Military', 9, 'Undermanned and underfunded; it enforces the law when it has the people to spare.', { houses: ['Town watch', 'Garrison'] }, { houses: ['Town watch'] }],
  ['Military', 20, 'Small for a place of this size; it cannot enforce the law everywhere at once.', { houses: ['Town watch'] }, null],
  ['Military', 12, 'Part-time armed volunteers with little organization; people listen to them out of respect.', { houses: ['Garrison'] }, { houses: ['Village watch', 'Citizen militia'] }],
  ['Military', 12, 'Able-bodied residents who take up arms; they are the first to be called when a quarrel turns violent.', { houses: ['Village watch', 'Garrison'] }, { houses: ['Village watch', 'Citizen militia'] }],
  ['Military', 12, 'City watch; it answers for keeping order and is growing more sure of its own authority.', { houses: ['Professional city watch', 'Garrison'], npcs: [person('Military', 'Garrison')] }, { houses: ['Professional city watch', 'Garrison'], npcs: [person('Military', 'Professional city watch')] }],
  ['Military', 12, 'City watch; law enforcement and external defence, stretched between multiple responsibilities.', { houses: ['Professional city watch', 'Garrison'], npcs: [person('Military', 'Professional city watch')] }, { houses: ['Professional city watch'] }],
  ['Artisans', 9, 'Artisan guilds maintaining standards in a thin economy; while trade is this poor they have little say.', { houses: ['Craft guilds (5-15)'], prosperity: 'Comfortable' }, { houses: ['Craft guilds (5-15)'], prosperity: 'Poor' }],
  ['Merchants', 12, 'The established merchants fund civic works and expect council access in return.', { prosperity: 'Struggling' }, {}],
  ['Arcane', 12, 'Wizard towers and mage guilds hold genuine political weight; their services are structurally irreplaceable and they know it.', { houses: ["Wizard's tower"] }, { houses: ["Wizard's tower", "Mages' guild"] }],
  ['Religion', 8, 'There are clergy here, but the church has little say in how the place is run; organized crime has pushed it aside.', { houses: ['Parish church'], crime: 7 }, null],
  ['Religion', 12, 'The village priest is the most educated person for miles; in a place this small, people follow the priest in practical matters too.', { houses: ['Parish church', 'Hedge wizard'] }, { houses: ['Parish church'] }],
  ['Religion', 12, 'The faith has a settled place in public life; its leaders are asked about appointments, taxes and laws, and are usually listened to.', { houses: ['Parish church'], stress: [{ type: 'religious_conversion' }] }, { houses: ['Parish church'] }],
  ['Religion', 30, 'The local clergy serve a real pastoral role; their moral authority has limited political reach but is genuinely respected.', { houses: ['Parish church'] }, null],
  ['Merchants', 12, 'Dominant commercial class; their capital and networks give them leverage even formal institutions must respect.', {}, null],
  ['Organized Crime', 8, 'Underworld effectively controls vice and key officials; the seat is stronger, but has not moved to break its hold.', {}, null],
];
test('beside the merchants: the landed families are outpaced or less rich only where the merchants weigh more', () => {
  for (const line of ['Gentry families with land nearby; active in local politics, but not as rich as the merchants.', 'Landed families increasingly outpaced by merchant capital; they compete for council seats, marriage alliances, and royal appointments to maintain relevance.',
    'Old landed families being systematically displaced by merchant wealth; they retain hereditary title but little real leverage. A dangerous combination of pride and declining power.']) {
    expect(shown(place([row('Nobility', 12, line), row('Merchants', 9)]), 'Nobility'), line).not.toContain('merchant');
    expect(shown(place([row('Nobility', 12, line), row('Merchants', 24)]), 'Nobility'), line).toBe(line);
  }
});
test.each(CASES)('%s at %i: "%s"', (faction, power, desc, not, so) => {
  const denied = place([row(faction, power, desc + REST)], not);
  expect(deniedLineOf(denied, denied.powerStructure.factions, denied.powerStructure.factions[1])).toBe(desc);
  const said = shown(denied, faction);
  expect(said.endsWith(REST)).toBe(true);
  expect(POWER_DESCRIPTION_LINES[faction]).toContain(said.slice(0, -REST.length));
  if (!so) return;
  const held = place([row('Religion', 35), row('Nobility', 34), row(faction === 'Religion' ? 'Arcane' : 'Arcane ', 33), ...[row(faction, power, desc + REST)]].filter((r, i) => i > 2 || r.faction !== faction), so);
  expect(shown(held, faction)).toBe(desc + REST);
});

test('every opening the table knows opens a line the forge writes today, so a line said in new words is not left unasked', () => {
  const root = new URL('../../../src/', import.meta.url);
  const written = ['generators/', 'generators/power/', 'generators/density/', 'data/'].flatMap((dir) => readdirSync(new URL(dir, root)).filter((f) => f.endsWith('.js')).map((f) => readFileSync(new URL(dir + f, root), 'utf8'))).join('\n').replaceAll("\\'", "'");
  for (const [opening] of CLAIMS) expect(new RegExp(`(?<=['"\`])${opening.source.slice(1)}`).test(written), String(opening)).toBe(true);
});
test('every sentence the forge writes with one of those openings is known whole, and a maker who opens a line as the forge does keeps it', () => {
  const root = new URL('../../../src/', import.meta.url);
  const source = ['generators/', 'generators/power/', 'data/', 'domain/factions/'].flatMap((dir) => readdirSync(new URL(dir, root)).filter((f) => f.endsWith('.js') && f !== 'powerOpenings.js').map((f) => readFileSync(new URL(dir + f, root), 'utf8'))).join('\n').replace(/^\s*(?:\/\/|\*|\/\*).*$/gm, '');
  const lines = [...source.matchAll(/'((?:[^'\\\n]|\\.)*)'|"((?:[^"\\\n]|\\.)*)"|`([^`]*)`/g)].map((m) => (m[1] ?? m[2] ?? m[3]).replace(/\\(.)/g, '$1').replace(/^The \$\{\w+\} priest/, 'The village priest'));
  const said = [...new Set(lines.flatMap((l) => CLAIMS.map(([re]) => re.exec(l)?.[0]).filter(Boolean)))].flatMap((l) => [l, inSeatWords(l, false), inSeatWords(l, true)]);
  expect(said.length).toBeGreaterThan(60);
  expect(said.filter((l) => !isAnOpeningOfTheForge(l))).toEqual([]);
  expect(['Part-time armed volunteers with limited organisation; authority is moral rather than institutional.', 'The hamlet priest is the most educated person for miles; moral authority and practical influence are inseparable at this scale.'].filter((l) => !isAnOpeningOfTheForge(l))).toEqual([]);
  for (const own of ['A few traders; my sister is one.', 'Dominant commercial class of rogues, and they know it.', 'Small for a place of this size, but nobody dares to laugh.', 'City watch; four men and a dog.']) {
    const kind = own.startsWith('Small') || own.startsWith('City') ? 'Military' : 'Merchants';
    expect(shown(place([row(kind, 30, own)], { houses: ['Garrison', 'International trade center'], npcs: [person(kind, 'Garrison')] }), kind)).toBe(own);
  }
});
test('a crime that is stronger has pushed the faith aside', () => {
  const line = 'There are clergy here, but the church has little say in how the place is run; organized crime has pushed it aside.';
  expect(shown(place([row('Organized Crime', 30, '', { category: 'criminal' }), row('Merchants', 29), row('Military', 28), row('Religion', 6, line)], { houses: ['Parish church'] }), 'Religion')).toBe(line);
});
describe('a power somebody stands first of', () => {
  test.each(LEADERLESS)('%s', (was, is) => {
    const rows = [row("The People's Cause", 20, `Organized. ${was} More.`, { of: 'government' })];
    expect(shown(place(rows, { npcs: [person("The People's Cause", 'Town crier')] }), "The People's Cause")).toBe(`Organized. ${is} More.`);
    expect(shown(place(rows), "The People's Cause")).toContain(lineSaidAnew(was)); // where nobody leads the claim stands, in today's words
    expect(is).not.toMatch(/no single leader|nobody over them/);
  });
});
test('the ready line is the same for the owner and in a public copy, which carries no seed', () => {
  let moved = 0;
  for (let i = 0; i < 12; i++) {
    const own = { ...place([row('Merchants', 12, 'Dominant commercial class; their capital and networks give them leverage even formal institutions must respect.')]), id: `settlement-${i}`, _seed: `seed-${i}`, name: `Ford ${i}` };
    const shared = toPublicSafe(own);
    expect(shared._seed).toBeUndefined();
    const said = shown(own, 'Merchants');
    expect(POWER_DESCRIPTION_LINES.Merchants).toContain(said);
    expect(shown(shared, 'Merchants')).toBe(said);
    if (said !== shown({ ...own, id: 'another' }, 'Merchants')) moved += 1;
  }
  expect(moved).toBeGreaterThan(0); // the line is a pick, so the case can tell two keys apart
});
describe('a settlement saved before, opened unchanged', () => {
  test('its third power is worth buying above half of the first alone', () => {
    const buying = 'Close enough to the two above that their support is worth buying; they play Religion and the Officials against each other when they can.';
    expect(shown(place([row('Religion', 20), row('Military', 12, `They keep order. ${buying}`)]), 'Military')).toBe(`They keep order. ${ON_FEW}`); // round 1: a power whose word is Minor is not "always at the table"
    expect(shown(place([row('Religion', 40), row('Military', 18, `They keep order. ${buying}`)]), 'Military')).toBe(`They keep order. ${AT_THE_TABLE}`);
    expect(shown(place([row('Religion', 30), row('Military', 24, `They keep order. ${buying}`)]), 'Military')).toContain('worth buying');
  });
  test('its clergy stand at the margins only while they weigh little', () => {
    expect(shown(place([row('Religion', 36, CLERGY_AT_MARGINS)]), 'Religion')).toBe(CLERGY_WITH_WEIGHT);
    expect(shown(place([row('Merchants', 30), row('Military', 29), row('Arcane', 28), row('Religion', 9, CLERGY_AT_MARGINS)]), 'Religion')).toBe(CLERGY_AT_MARGINS);
  });
  test('its powers may bear the names they had then', () => {
    const line = 'A small group of traders who come on market days; they speak up in small disputes but carry little weight beyond them.';
    expect(POWER_DESCRIPTION_LINES.Merchants).toContain(shown(place([row('Merchant Guilds', 9, line)], { npcs: [person('Merchant Guilds', 'Inn (multiple)')] }), 'Merchant Guilds'));
  });
  test('what a maker wrote stays, and so does the ruler\'s own line', () => {
    const line = 'Undermanned and underfunded; it enforces the law when it has the people to spare.';
    const s = place([row('Military', 9, line, { _userEdits: { desc: { value: line } } })], { houses: ['Garrison'] });
    expect(shown(s, 'Military')).toBe(line);
    expect(ownLineShown(s, { ...s.powerStructure.factions[0], desc: line }, line)).toBe(line);
  });
});
describe('the ruler\'s line, in today\'s words and in the older ones', () => {
  test.each([...Object.values(HOLDER_LINES), ...Object.values(HOLDER_LINES_BEFORE)])('%s', (line) => { expect(holderLineIn(`${line} More.`)).toBe(line); });
  test('a power that no longer rules says neither: not after a change, and not on a page opened unchanged', () => {
    for (const line of [HOLDER_LINES.nobility, HOLDER_LINES_BEFORE.nobility]) {
      const s = place([row('Gentry', 22, line)]);
      const [, gentry] = withTrueOwnLines(s, s.powerStructure.factions);
      expect(POWER_DESCRIPTION_LINES.Nobility).toContain(gentry.desc);
      expect(POWER_DESCRIPTION_LINES.Nobility).toContain(shown(s, 'Gentry'));
    }
  });
});
test('a power weighs by its word, near the ruler, or as one of three above half of the first', () => {
  const rows = [row('Officials', 16, '', { isGoverning: true }), row('Religion', 14), row('Merchants', 9), row('Military', 8), row('Arcane', 4)];
  expect(rows.map((r) => weighsInPlace(r, rows))).toEqual([true, true, true, false, false]);
});
