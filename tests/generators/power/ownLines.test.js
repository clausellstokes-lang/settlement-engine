/**
 * ownLines.test.js: WHAT A POWER'S CARD SAYS IS SO WHERE THE POWER STANDS, at a birth under the grid's law. The power that rules says what it
 * is as the ruler, whatever its share, and nothing that only a power without the seat has; no other card says the ruler's line, nor that the
 * ruler is outpaced or in its shadow; no power of weight is told that it has little. No card speaks of a watch, a church, a priest or a guild
 * that does not stand there; no card says what the clergy or armed people do where nobody of them stands; the seat's words are those of the
 * finished record's seat, and every card ends with its place on the finished list. A crisis tells the trades' troubles to the trades alone.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { annotateFactionStanding, LADDER } from '../../../src/generators/power/factionStanding.js';
import { HOLDER_LINES } from '../../../src/generators/power/seatedRoster.js';
import { settleClaimsToLabel } from '../../../src/generators/power/claimStanding.js';
import { ownLinesToday, standsHere, withTrueOwnLines } from '../../../src/generators/power/ownLines.js';
import { standingToday } from '../../../src/generators/power/rosterText.js';
import { applyStressEventFactions } from '../../../src/generators/power/stressFactions.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { GRID_POWER_OF_ROW, rowOfKind } from '../../../src/domain/seat/majorPowers.js';
import { liveInstitutions } from '../../../src/domain/institutions/institutionRoster.js';
import { defenceOf } from '../../../src/domain/facts/defence.js';
import { factsOf } from '../../../src/domain/facts/factsOf.js';
import { ARCANE_WITHOUT_PRACTITIONERS } from '../../../src/generators/power/claimStanding.js';
import { CLERGY_AT_MARGINS, CLERGY_WITH_WEIGHT } from '../../../src/domain/factions/clergyLines.js';
import { BLOC_LINES } from '../../../src/data/blocNames.js';
import { POWER_DESCRIPTION_LINES } from '../../../src/data/powerDescriptionLines.js';

const SIZES = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
/** What only a power without the seat is told. */
const BESIDE_THE_SEAT = /cannot set their own terms|their support is worth buying|side with whoever will deal|no one leads|consistently outvote them|a sustained dispute over who sets the terms|have little say in how the place is run|without yet being the dominant|ha(?:s|ve) more say|never challenge them openly|They survive by bribing/;
const FORCE = { body: 'watch' };
const row = (faction, power, extra = {}) => ({ faction, power, desc: '', powerLabel: '', ...extra });
const said = (rows, name) => { const list = rows.map((r) => ({ ...r })); annotateFactionStanding(list, FORCE); return list.find((r) => r.faction === name).desc; };
let BORN; let BORN_DEVOUT; let BORN_IN_CRISIS;
/** Places a crisis was laid on at birth, and one whose artists of magic have a group of their own: [size, crisis, seed, sliders]. */
const IN_CRISIS = [['town', 'occupied', 'ck-33', { priorityMagic: 90 }], ['city', '', 'ck-154', { priorityMilitary: 10 }], ['thorp', 'slave_revolt', 'said-0'], ['hamlet', 'slave_revolt', 'said-1'],
  ['thorp', 'mass_migration', 'said-2'], ['hamlet', 'mass_migration', 'said-3'], ['thorp', 'wartime', 'said-4'], ['hamlet', 'wartime', 'said-5'], ['thorp', 'religious_conversion', 'said-6'], ['hamlet', 'religious_conversion', 'said-7'],
  ['town', 'slave_revolt', 'said-8'], ['city', 'mass_migration', 'said-9'], ['city', 'slave_revolt', 'said-10'], ['town', 'mass_migration', 'said-11'], ['village', 'occupied', 'said-12'], ['city', 'occupied', 'said-13'], ['town', 'occupied', 'said-14']];
beforeAll(async () => {
  await loadGenerationLawPayloads();
  BORN_IN_CRISIS = IN_CRISIS.map(([settType, crisis, seed, sliders]) => JSON.parse(JSON.stringify(generateSettlementPipeline({ ...birthConfig({ settType, selectedStresses: crisis ? [crisis] : [], selectedStressesRandom: false, ...sliders }), _seatLawVersion: 3 }, null, { seed, customContent: {} }))));
}, 120000);
const everyBirth = () => [...BORN, ...BORN_DEVOUT, ...BORN_IN_CRISIS];
beforeAll(() => { BORN_DEVOUT = Array.from({ length: 12 }, (_, i) => JSON.parse(JSON.stringify(generateSettlementPipeline({ settType: SIZES[i % 4], priorityReligion: 90, _seatLawVersion: 3 }, null, { seed: `own-line-devout-${i}`, customContent: {} })))); }, 120000);
beforeAll(() => { BORN = Array.from({ length: 30 }, (_, i) => JSON.parse(JSON.stringify(generateSettlementPipeline({ settType: SIZES[i % 6], _seatLawVersion: 3 }, null, { seed: `own-line-${i}`, customContent: {} })))); }, 120000);

describe('at a birth', () => {
  test('the power that rules says so, whatever its share, and nothing of a power beside the seat', () => {
    const ruled = BORN.map((s) => ({ s, f: s.powerStructure.factions.find((row) => row.isGoverning) })).filter(({ f }) => f.faction !== 'The Occupiers');
    expect(ruled.length).toBeGreaterThan(20);
    for (const { s, f } of ruled) {
      // the ruler's line of Religion speaks of the clergy: where nobody of them stands a ready line takes its place
      const lines = f.faction === 'Religion' && !standsHere(s).clergy ? POWER_DESCRIPTION_LINES.Religion : [HOLDER_LINES[GRID_POWER_OF_ROW[f.faction]]];
      expect(lines.some((line) => f.desc.startsWith(line)), `${f.faction} (${f.powerLabel}): ${f.desc}`).toBe(true);
      expect(f.desc, f.faction).not.toMatch(BESIDE_THE_SEAT);
    }
  });
  test('no other power says it rules, and none of weight has little', () => {
    const others = BORN.flatMap((s) => s.powerStructure.factions.filter((f) => !f.isGoverning));
    expect(others.length).toBeGreaterThan(100);
    for (const f of others) {
      expect(Object.values(HOLDER_LINES).some((line) => String(f.desc).startsWith(line)), `${f.faction}: ${f.desc}`).toBe(false);
      if (['Significant', 'Strong', 'Dominant'].includes(f.powerLabel)) expect(f.desc, `${f.faction} ${f.powerLabel}`).not.toMatch(/carry little weight|seldom about anything else|limited political reach; present|have little say in how/);
    }
  });
});

describe('a finished record', () => {
  test('only where a council or an assembly sits does a card name the council, under occupiers too', () => {
    const [held] = BORN_IN_CRISIS;
    expect(held.powerStructure.seat.way).toBe('office');
    expect(held.powerStructure.factions.find((f) => f.faction === 'Military').desc).toMatch(/^Town watch; [^.]* and reports to the hall\./);
    let read = 0;
    for (const s of everyBirth().filter((b) => !['council', 'assembly'].includes(b.powerStructure.seat.way))) for (const f of s.powerStructure.factions) { read += 1; expect(f.desc, `${s.name}: ${f.faction}`).not.toMatch(/\bcouncil\b/); }
    expect(read).toBeGreaterThan(40);
  });
  test('every card ends with its place on the finished list, a group with a line of its own among them', () => {
    for (const s of everyBirth()) for (const f of s.powerStructure.factions) {
      const place = standingToday(s.powerStructure, liveInstitutions(s), f.faction, s.npcs);
      expect(f.desc.endsWith(place) && f.desc.split(place || ' never ').length <= 2, `${s.name}: ${f.faction}: ${f.desc} | ${place}`).toBe(true);
    }
    expect(BORN_IN_CRISIS[1].powerStructure.factions.find((f) => f.faction === 'The Arcane Circle').desc).toMatch(/The clergy have more say in public affairs, [^.]*\.$/);
  });
  test('no card says what the clergy or armed people do where nobody of them stands', () => {
    const CLERGY = /clergy (?:with minds|have more say|cannot accept)|the clergy's shadow|clergy preach|from the pulpit|charitable work|Charity among the new arrivals|pastoral burden|Losing congregation|old faith is losing people/;
    const ARMED = /\barrests?\b|bribing the lower ranks|enough to keep them down|officers on their payroll|Fully deployed|taken up with containing|deals with bodies/;
    const read = { clergy: 0, armed: 0 };
    for (const s of everyBirth()) {
      const here = standsHere(s); const cards = s.powerStructure.factions.map((f) => f.desc).join(' ');
      if (!here.clergy) { read.clergy += 1; expect(cards, s.name).not.toMatch(CLERGY); }
      if (!here.armed) { read.armed += 1; expect(cards, s.name).not.toMatch(ARMED); }
    }
    expect(Math.min(read.clergy, read.armed), 'there are such places').toBeGreaterThan(5);
  });
});

describe('a crisis\'s sentence', () => {
  const hit = (type, settType, institutions = []) => { const rows = [['Military', 20], ['Merchant Guilds', 20], ['Merchants', 20], ['Craft Guilds', 20], ['Artisans', 20], ['Thieves\' Guild', 20], ['Organized Crime', 20], ['Religion', 20]].map(([faction, power]) => ({ faction, power, desc: 'Its own line.' }));
    applyStressEventFactions(rows, (t) => t === type, {}, {}, { settType }, institutions); return Object.fromEntries(rows.map((f) => [f.faction, f])); };
  test('the crafts\' chapters and the trades\' labour are told of the trades; the criminals\' share falls without a word', () => {
    const CHAPTER = 'it comes up at every chapter meeting.'; const LABOUR = 'The revolt has disrupted labour supply';
    for (const [type, sentence, told, share] of [['mass_migration', CHAPTER, ['Artisans', 'Craft Guilds'], 17], ['slave_revolt', LABOUR, ['Merchants', 'Merchant Guilds'], 17]]) {
      const rows = hit(type, 'town');
      for (const name of ['Merchants', 'Merchant Guilds', 'Artisans', 'Craft Guilds', 'Thieves\' Guild', 'Organized Crime']) {
        const says = rows[name].desc.includes(sentence);
        const may = told.includes(name) || (type === 'slave_revolt' && ['Artisans', 'Craft Guilds'].includes(name));
        expect(says, `${type}: ${name}`).toBe(may);
        expect(rows[name].power, `${type}: ${name}`).toBe(share);
      }
    }
  });
  const at = (faction, sentence, houses) => { const rows = [{ faction, power: 20, powerLabel: 'Moderate', desc: `Its own line. ${sentence} Behind the Merchants.` }]; return ownLinesToday({ tier: 'village', _seed: 'own', config: { _seatLawVersion: 3 }, institutions: houses.map((name) => ({ name, category: 'Any' })), powerStructure: { seat: { way: 'council' }, factions: rows } }, rows)[0].desc; };
  test('the sentence a crisis really writes is the one that goes with its people, so a new wording cannot slip by', () => {
    for (const [type, faction, house] of [['mass_migration', 'Religion', 'Parish church'], ['religious_conversion', 'Religion', 'Parish church'], ['wartime', 'Religion', 'Parish church'], ['slave_revolt', 'Military', 'Town watch']]) {
      const rows = [{ faction, power: 20, desc: 'Its own line.' }];
      applyStressEventFactions(rows, (t) => t === type, {}, {}, { settType: 'town' }, [{ name: house, category: 'Any' }], [{ type, schism: 0 }]);
      const said = rows[0].desc.slice('Its own line. '.length);
      expect(said, `${type}: ${faction}`).toMatch(/^[A-Z].*\.$/);
      expect(at(faction, said, []), `${type}: ${faction}`).toBe('Its own line. Behind the Merchants.');
      expect(at(faction, said, [house]), `${type}: ${faction}`).toBe(`Its own line. ${said} Behind the Merchants.`);
    }
  });
  test('speaks of armed people and of the clergy only where they stand; every other one stays', () => {
    for (const force of ['The watch', 'The militia\'s volunteers']) {
      // the sentence as it is said now, and as a saved town still holds it
      for (const line of [`It is fully taken up with containing the revolt. ${force} are being asked to do things that people here will hold against them.`,
        `Fully deployed for containment. ${force} are being asked to do things that will complicate their relationship with the civilian population.`]) {
        expect(at('Military', line, ['Parish church'])).toBe('Its own line. Behind the Merchants.');
        for (const armed of ['Town watch', 'Garrison', 'Citizen militia', 'Mercenary company HQ']) expect(at('Military', line, [armed])).toBe(`Its own line. ${line} Behind the Merchants.`);
      }
    }
    for (const line of ['Charity among the new arrivals has won the faith a good deal of respect.', 'The old faith is losing people to the new one faster than its leaders admit.',
      'The pastoral burden of wartime is heavy: soldiers pray before they leave, families grieve, and people need the faith more than they did before.', "The institution's charitable work among new arrivals has dramatically expanded its community standing.", 'Losing congregation to the new faith faster than leadership acknowledges publicly.',
      "The pastoral burden of wartime (funerals, comfort, moral guidance) has made the institution indispensable in a way it wasn't before."]) {
      expect(at('Religion', line, ['Town watch', 'Wayside shrine'])).toBe('Its own line. Behind the Merchants.');
      expect(at('Religion', line, ['Parish church'])).toBe(`Its own line. ${line} Behind the Merchants.`);
    }
    const both = 'Under pressure from both sides to publicly declare the revolt either just or sacrilegious. So far there has been no clear answer.';
    expect(at('Religion', both, [])).toBe(`Its own line. ${both} Behind the Merchants.`);
  });
});

describe('what goes with who stands here, or with the word, comes back with it', () => {
  const PLACE = ' Behind the Merchants.';
  const at = (row, { houses = [], people = [], tier = 'town', seat = 40 } = {}) => {
    const rows = [{ faction: 'Merchants', power: seat, powerLabel: 'Strong', isGoverning: true, desc: '' }, { power: 12, powerLabel: 'Minor', ...row, desc: row.desc + PLACE }];
    const desc = ownLinesToday({ tier, _seed: 'own', config: { _seatLawVersion: 3 }, institutions: houses.map((name) => ({ name, category: 'Any' })), npcs: people.map((role) => ({ name: 'Ana', role })), powerStructure: { seat: { way: 'office' }, factions: rows } }, rows)[1].desc;
    expect(desc.endsWith(PLACE)).toBe(true);
    return desc.slice(0, -PLACE.length);
  };
  test('the armed lines of the Military need somebody armed, and a word below Significant has no commander of weight', () => {
    for (const desc of ['Small for a place of this size; it cannot enforce the law everywhere at once, and it knows it.', 'Undermanned and underfunded; unable to enforce law consistently and aware of it.',
      'Kept small before the war, and the war has put more on it than it was built to carry.', 'Part-time armed volunteers with limited organization; authority is moral rather than institutional.']) {
      expect(at({ faction: 'Military', desc }, { houses: ['Town watch'] })).toBe(desc);
      expect(POWER_DESCRIPTION_LINES.Military, desc).toContain(at({ faction: 'Military', desc }));
    }
    const desc = "Significant military force for this scale; the commander's opinion on civic matters carries institutional weight.";
    expect(at({ faction: 'Military', desc, powerLabel: 'Significant' }, { houses: ['Citizen militia'], tier: 'village' })).toBe(desc);
    expect(POWER_DESCRIPTION_LINES.Military).toContain(at({ faction: 'Military', desc }, { houses: ['Citizen militia'], tier: 'village' }));
    expect(at({ faction: 'Military', desc }, { houses: ['Town watch'] })).toMatch(/^Town watch; [^.]* reports to the hall\.$/);
  });
  test('where nobody armed stands nobody bears arms, on the card of the ruler, of a second group and of any other; they come and the line is its own again', () => {
    const quiet = 'Those who carry arms here, paid or sworn; they are listened to when trouble comes and seldom before.';
    expect(at({ faction: 'Military', desc: quiet }, { houses: ['Garrison'] })).toBe(quiet);
    expect(at({ faction: 'Military', desc: quiet })).toMatch(/^No watch or patrol stands here; /);
    const ARMS = /carry arms|bear arms|steel|serves? with|Discipline|turns to blows|armed/;
    for (const desc of [quiet, HOLDER_LINES.military, ...POWER_DESCRIPTION_LINES.Military]) {
      expect(at({ faction: 'Military', desc }).replace(/^No watch.*/, ''), desc).not.toMatch(ARMS);
      if (desc === quiet) continue; // never the ruler's
      const rows = [{ faction: 'Military', power: 40, powerLabel: 'Strong', isGoverning: true, desc }];
      const ruler = (houses) => ownLinesToday({ tier: 'town', _seed: 'own', config: { _seatLawVersion: 3 }, institutions: houses.map((name) => ({ name, category: 'Any' })), npcs: [], powerStructure: { seat: { way: 'office' }, factions: rows } }, rows)[0].desc;
      expect(ruler([]), desc).toBe(POWER_DESCRIPTION_LINES.Military[5]);
      if (desc === HOLDER_LINES.military) expect(ruler(['Garrison'])).toBe(desc);
    }
  });
  test('where nobody works magic no card has mages at work; a tower or a mage and it may', () => {
    const lines = ['Arcane institutions hold substantial political leverage here. Contracts, security, and infrastructure all depend on magical services only they provide.',
      'Wizard towers and mage guilds hold genuine political weight; their services are structurally irreplaceable and they know it.',
      'Mages and arcane practitioners hold real influence through monopoly on magical services and the latent fear their capabilities inspire.'];
    const TRUE_OF_NOBODY = [0, 2, 5].map((i) => POWER_DESCRIPTION_LINES.Arcane[i]);
    for (const desc of [...lines, ...POWER_DESCRIPTION_LINES.Arcane, HOLDER_LINES.mages]) expect(TRUE_OF_NOBODY, desc).toContain(at({ faction: 'Arcane', powerLabel: 'Significant', desc }));
    // set to the new truth, 2026-12-25 (SLIPS POWER): "towers and mage guilds" need a tower and a guild
    for (const desc of lines) expect(at({ faction: 'Arcane', powerLabel: 'Significant', desc }, { houses: ["Wizard's tower", "Mages' guild"] })).toBe(desc);
    // a mage without a house has no tower and no guild
    expect(at({ faction: 'Arcane', powerLabel: 'Significant', desc: lines[2] }, { people: ['Court wizard'] })).toBe(lines[2]);
    expect(at({ faction: 'Arcane', powerLabel: 'Significant', desc: lines[1] }, { people: ['Court wizard'] })).not.toBe(lines[1]);
    const bloc = { faction: 'The Arcane Circle', of: 'arcane', contestsNiche: 'Arcane' };
    const without = at({ ...bloc, desc: BLOC_LINES.arcane });
    expect(TRUE_OF_NOBODY).toContain(without);
    for (const desc of [without, BLOC_LINES.arcane]) expect(at({ ...bloc, desc }, { houses: ["Wizard's tower"] })).toBe(BLOC_LINES.arcane);
  });
  test('merchants of a strong word are not yet anything no more', () => {
    const desc = 'Merchants with local reach; a consistent civic presence without yet being the dominant commercial voice.';
    for (const powerLabel of ['Strong', 'Dominant']) expect(POWER_DESCRIPTION_LINES.Merchants).toContain(at({ faction: 'Merchants', powerLabel, desc }));
    for (const powerLabel of ['Significant', 'Minor']) expect(at({ faction: 'Merchants', powerLabel, desc })).toBe(desc);
  });
  test('the crafts\' chapters are spoken of only where a guild of a craft stands', () => {
    const said = 'Its own line. The arrival of skilled workers outside guild structures could be the end of the guilds, and it comes up at every chapter meeting.';
    expect(at({ faction: 'Artisans', desc: said })).toBe('Its own line.');
    const rows = [{ faction: 'Artisans', power: 12, powerLabel: 'Minor', desc: said }];
    const s = { tier: 'town', _seed: 'own', config: { _seatLawVersion: 3 }, institutions: [{ name: 'Craft guilds (5-15)', category: 'Crafts' }], npcs: [], powerStructure: { seat: { way: 'office' }, factions: rows } };
    expect(ownLinesToday(s, rows)[0].desc).toBe(said);
  });
  test('an institution of the maker\'s own counts by its category, and is a guild by its name', () => {
    const own = (category, name = 'The Raven House') => standsHere({ institutions: [{ name, category, isCustom: true, source: 'custom' }], npcs: [] });
    expect([own('Defense').armed, own('military').armed, own('Economy', 'Raven Watch').armed]).toEqual([true, true, false]);
    expect([own('Religious').clergy, own('Economy', 'Raven Church').clergy]).toEqual([true, false]);
    expect([own('Magic').magic, own('arcane').magic, own('Economy').magic]).toEqual([true, true, false]);
    expect([own('Crafts', "The Glaziers' Guild").guilds, own('Crafts').guilds]).toEqual([true, false]);
    const rows = [['Merchants', 40], ['Organized Crime', 14], ['Military', 14]].map(([faction, power], i) => ({ faction, power, desc: '', isGoverning: i === 0 }));
    const beside = (institutions) => standingToday({ factions: rows, seat: { way: 'office' } }, institutions, 'Military', []);
    expect(beside([{ name: 'The Raven House', category: 'Defense', isCustom: true, source: 'custom' }])).toMatch(/arrests/);
    expect(beside([])).not.toMatch(/arrests/);
  });
  test('a second armed company is one only while somebody armed stands', () => {
    const bloc = { faction: "The Soldiers' Bloc", of: 'military', contestsNiche: 'Military' };
    const without = at({ ...bloc, desc: BLOC_LINES.military });
    expect(POWER_DESCRIPTION_LINES.Military).toContain(without);
    expect(at({ ...bloc, desc: BLOC_LINES.military }, { houses: ['Garrison'] })).toBe(BLOC_LINES.military);
    expect(at({ ...bloc, desc: without }, { houses: ['Garrison'] })).toBe(BLOC_LINES.military);
  });
  test('the clergy\'s weight, the practitioners and the shadows go both ways', () => {
    const chapel = { houses: ['Parish church'] };
    expect(at({ faction: 'Religion', desc: CLERGY_WITH_WEIGHT }, chapel)).toBe(CLERGY_AT_MARGINS);
    expect(at({ faction: 'Religion', desc: CLERGY_AT_MARGINS }, { ...chapel, seat: 12 })).toBe(CLERGY_WITH_WEIGHT);
    const [said, twin] = ARCANE_WITHOUT_PRACTITIONERS[0];
    for (const desc of [said, twin]) { expect(at({ faction: 'Arcane', desc })).toBe(twin); expect(at({ faction: 'Arcane', desc }, { houses: ["Wizard's tower"] })).toBe(said); }
    const shadows = (powerLabel) => at({ faction: 'Organized Crime', powerLabel, desc: "Criminal network operating in shadows; it keeps out of the law's sight and takes what it can from illicit trade." });
    expect(shadows('Suppressed')).toMatch(/keeps out of the law's sight/);
    expect(shadows('Minor')).toMatch(/controls illicit trade and profits/);
  });
  test('one of the clergy who has no house stands here, by the title they bear', () => {
    for (const role of ['the priest', 'Priest', 'the senior abbot', 'the bishop']) expect(standsHere({ institutions: [], npcs: [{ name: 'Ana', role }] }).clergy, role).toBe(true);
    for (const role of ['the baker', "the priest's cousin"]) expect(standsHere({ institutions: [], npcs: [{ name: 'Ana', role }] }).clergy, role).toBe(false);
  });
  test('a war that pays is told of the trades alone', () => {
    const rows = ['Merchants', 'Thieves\' Guild', 'Organized Crime'].map((faction) => ({ faction, power: 20, desc: 'Its own line.' }));
    applyStressEventFactions(rows, (t) => t === 'wartime', {}, {}, { settType: 'city' }, [], [{ type: 'wartime', pays: true }]);
    expect(rows[0].desc, 'the war pays').toMatch(/War contracts/);
    for (const f of rows.slice(1, 3)) expect(f.desc, f.faction).toBe('Its own line.');
    expect(rows[1].power, 'the share moves as before').toBe(rows[0].power);
  });
});

describe('the sentences on a power\'s place', () => {
  test('the ruler has no manner of getting its way, and its rivals stand as they are', () => {
    const rows = [row('Religion', 30), row('Merchants', 24), row('Artisans', 20, { isGoverning: true }), row('Military', 12)];
    expect(said(rows, 'Artisans')).toBe('');
    const without = rows.map((r) => ({ ...r, isGoverning: r.faction === 'Religion' }));
    expect(said(without, 'Artisans')).toContain('Running close behind the merchants');
    expect(said(without, 'Artisans').startsWith(LADDER.worthBuying[0])).toBe(true);
  });
  test('nobody\'s card says that the ruler is outpaced, in a shadow or kept down', () => {
    const craft = (ruler) => said([row('Merchants', 40), row('Artisans', 20), row('Gentry', 10)].map((r) => ({ ...r, isGoverning: r.faction === ruler })), 'Merchants');
    expect(craft('Gentry')).toContain('The artisans are present but outpaced');
    expect(craft('Artisans')).toBe('');
    const mages = (ruler) => said([row('Religion', 40), row('Arcane', 20), row('Gentry', 10)].map((r) => ({ ...r, isGoverning: r.faction === ruler })), 'Religion');
    expect(mages('Gentry')).toContain("in the clergy's shadow");
    expect(mages('Arcane')).toBe('');
    const crime = (ruler) => said([row('Military', 40), row('Organized Crime', 20), row('Gentry', 10)].map((r) => ({ ...r, isGoverning: r.faction === ruler })), 'Military');
    expect(crime('Gentry')).toContain('enough to keep them down');
    expect(crime('Organized Crime')).toBe('');
  });
  test('no guard deals with bodies where nobody armed stands', () => {
    const at = (body) => { const list = [row('Religion', 20, { isGoverning: true }), row('Military', 14)]; annotateFactionStanding(list, { body }); return list[1].desc; };
    expect(at('watch')).toContain('The watch deals with bodies and the clergy with minds');
    expect(at('guard')).not.toMatch(/deals with bodies|both keep people in line/);
    // and no birth says it
    for (const s of BORN) {
      const { watch, garrison, militia, mercenary } = defenceOf(s);
      if (!(watch || garrison || militia || mercenary)) for (const f of s.powerStructure.factions) expect(f.desc, s.name).not.toMatch(/deals with bodies/);
    }
  });
  test('nobody deals with the criminals by force where nobody armed stands', () => {
    const DEALS = /arrest|bribing the lower ranks|keep them down|officers on their payroll/;
    for (const [guard, crime] of [[40, 10], [22, 20], [10, 40]]) {
      const at = (body) => { const list = [row('Religion', 50, { isGoverning: true }), row('Military', guard), row('Organized Crime', crime)]; annotateFactionStanding(list, { body }); return [list.find((f) => f.faction === 'Military').desc, list.find((f) => f.faction === 'Organized Crime').desc]; };
      for (const card of at('watch')) expect(card, `${guard} and ${crime}`).toMatch(DEALS);
      for (const card of at('guard')) expect(card, `${guard} and ${crime}`).not.toMatch(DEALS);
    }
  });
  test('nobody of the clergy stands: no card says what they do or say, and a caller who does not know keeps the sentences', () => {
    const DO = /clergy|pulpit|arcane orders are present/;
    for (const [faith, magic, crime] of [[30, 20, 25], [20, 30, 25]]) {
      const at = (force) => { const list = [row('Merchants', 60, { isGoverning: true }), row('Religion', faith), row('Arcane', magic), row('Organized Crime', crime), row('Military', faith - 1)]; annotateFactionStanding(list, { body: 'watch', ...force }); return Object.fromEntries(list.map((f) => [f.faction, f.desc])); };
      const told = [at({}), at({ clergy: true })];
      expect(told[0]).toEqual(told[1]);
      expect(told[0].Religion).toMatch(DO);
      expect(told[0].Military).toMatch(/the clergy with minds/);
      expect(Object.values(at({ clergy: false })).join(' ')).not.toMatch(DO);
      // whose share is larger is so without them
      expect(at({ clergy: false }).Arcane.includes('Ahead of the religious authorities')).toBe(magic > faith);
    }
  });
  test('the ruler\'s own line is no claim that a small share lowers; the same line on another power is', () => {
    const rows = (governs) => [row('Merchants', 15, { powerLabel: 'Minor', isGoverning: governs, desc: HOLDER_LINES.merchants }), row('Religion', 40, { powerLabel: 'Dominant', isGoverning: !governs })];
    const ruling = rows(true); settleClaimsToLabel(ruling, 'town');
    expect(ruling[0].desc).toBe(HOLDER_LINES.merchants);
    const beside = rows(false); settleClaimsToLabel(beside, 'town');
    expect(beside[0].desc).toMatch(/^Merchants with local reach;/);
  });
});

describe('an own line that is not so gives way to a ready line of the power\'s kind', () => {
  const town = (factions, extra = {}) => ({ tier: 'village', _seed: 'own', config: { _seatLawVersion: 3 }, powerStructure: { seat: {}, factions }, ...extra });
  const settled = (factions, extra) => { const s = town(factions, extra); return withTrueOwnLines(s, factions); };
  test('the ruler\'s line on a power that rules no more; the sentences after it stay', () => {
    const [f] = settled([row('Merchants', 30, { desc: `${HOLDER_LINES.merchants} Behind Religion.` }), row('Religion', 40, { isGoverning: true, desc: HOLDER_LINES.religion })]);
    expect(f.desc.endsWith(' Behind Religion.')).toBe(true);
    expect(POWER_DESCRIPTION_LINES.Merchants).toContain(f.desc.slice(0, -' Behind Religion.'.length));
  });
  test('little weight beside a word of weight; beside a small one it stays', () => {
    const line = rowOfKind('craft', 'village').desc;
    const at = (powerLabel) => settled([row('Artisans', 20, { powerLabel, desc: line }), row('Religion', 40, { isGoverning: true })])[0].desc;
    expect(POWER_DESCRIPTION_LINES.Artisans).toContain(at('Strong'));
    expect(at('Minor')).toBe(line);
  });
  test('the lord\'s household gives way only where nobody is stronger', () => {
    const line = rowOfKind('noble', 'village').desc;
    const at = (power) => settled([row('Manor', power, { powerLabel: 'Strong', desc: line }), row('Religion', 35, { isGoverning: true })])[0].desc;
    expect(at(30)).toBe(line);
    expect(POWER_DESCRIPTION_LINES.Nobility).toContain(at(45));
  });
  test('the craft guilds give way where no guild of a craft stands, and the sentence after them stays', () => {
    const lines = ['Craft guilds regulating production and apprenticeships; a reliable secondary presence in civic life.', 'Artisan guilds maintaining standards in a thin economy; while trade is this poor they have little say.'];
    const at = (desc, institutions) => settled([row('Artisans', 14, { powerLabel: 'Moderate', desc }), row('Religion', 40, { isGoverning: true })], { institutions })[0].desc;
    for (const line of lines) {
      for (const none of [undefined, [{ name: 'Blacksmiths', category: 'Crafts' }], [{ name: 'Merchant guilds (3-8)', category: 'Economy' }], [{ name: 'Craft guilds (5-15)', category: 'Crafts', status: 'removed' }]]) {
        const said = at(`${line} Behind Religion.`, none);
        expect(said.endsWith(' Behind Religion.')).toBe(true);
        expect(POWER_DESCRIPTION_LINES.Artisans).toContain(said.slice(0, -' Behind Religion.'.length));
      }
      expect(at(line, [{ name: 'Craft guilds (5-15)', category: 'Crafts' }])).toBe(line);
    }
    // and no birth names a guild of the crafts where none stands
    for (const s of BORN) {
      const guilds = s.institutions.some((i) => /guild/i.test(i.name) && i.category === 'Crafts');
      const craft = s.powerStructure.factions.find((f) => f.faction === 'Artisans' && !f.isGoverning);
      if (craft && !guilds) expect(craft.desc, s.name).not.toMatch(/\b(?:craft|artisan) guilds\b/i);
    }
  });
  test('a watch, and "no watch or patrol", are said only where it is so', () => {
    const at = (desc, ...names) => settled([row('Military', 14, { powerLabel: 'Minor', desc: `${desc} Behind Religion.` }), row('Religion', 40, { isGoverning: true })], { institutions: names.map((name) => ({ name, category: 'Defense' })) })[0].desc;
    const gaveWay = (said) => { expect(said.endsWith(' Behind Religion.')).toBe(true); expect(POWER_DESCRIPTION_LINES.Military).toContain(said.slice(0, -' Behind Religion.'.length)); };
    for (const line of ['Town watch; it enforces ordinances, manages disorder, and reports to the council.', 'Town watch; it enforces ordinances, manages disorder, and reports to the hall.',
      'City watch; it answers for keeping order and is growing more sure of its own authority.', 'City watch; law enforcement and external defence, stretched between multiple responsibilities.']) {
      for (const none of [[], ['Citizen militia'], ['Garrison'], ['Watchtower']]) gaveWay(at(line, ...none));
      for (const watch of ['Town watch', 'Professional city watch']) expect(at(line, watch)).toBe(`${line} Behind Religion.`);
    }
    for (const line of ["No watch or patrol stands here; those who would take up arms if trouble came speak for the settlement's defence.", "No watch or patrol stands here; those who have taken up arms speak for the settlement's defence."]) {
      expect(at(line, 'Parish church')).toBe(`${line} Behind Religion.`);
      for (const armed of ['Garrison', 'Mercenary company HQ', 'Village watch', 'Citizen militia']) gaveWay(at(line, armed));
    }
  });
  test('an army of genuine weight needs a garrison, and a word that bears it out', () => {
    const line = 'Standing army with genuine political weight; command appointments are patronage, and the council knows it.';
    const at = (powerLabel, ...names) => { const rows = [row('Military', 14, { powerLabel, desc: `${line} Behind Religion.` }), row('Religion', 40, { isGoverning: true })]; return ownLinesToday({ ...town(rows, { tier: 'city', institutions: names.map((name) => ({ name, category: 'Defense' })) }), powerStructure: { seat: { way: 'council' }, factions: rows } }, rows)[0].desc; };
    for (const word of ['Moderate', 'Significant', 'Strong', 'Dominant']) {
      expect(at(word, 'Garrison'), word).toBe(`${line} Behind Religion.`);
      for (const none of [[], ['Town watch'], ['Citizen militia'], ['Mercenary company HQ']]) expect(at(word, ...none), `${word} ${none}`).not.toContain('Standing army');
    }
    for (const word of ['Minor', 'Suppressed']) {
      expect(POWER_DESCRIPTION_LINES.Military, word).toContain(at(word, 'Garrison').slice(0, -' Behind Religion.'.length));
      // set to the new truth, 2026-12-25 (SLIPS POWER): the line of the lowest word makes the watch the defence against outsiders, which a garrison is
      if (word === 'Minor') expect(at(word, 'Garrison', 'City watch'), word).toMatch(/^City watch; /);
      else expect(POWER_DESCRIPTION_LINES.Military, word).toContain(at(word, 'Garrison', 'City watch').slice(0, -' Behind Religion.'.length));
    }
    for (const s of everyBirth()) for (const f of s.powerStructure.factions) if (f.desc.startsWith('Standing army')) { expect(defenceOf(s).garrison, s.name).toBe(true); expect(['Minor', 'Suppressed'], s.name).not.toContain(f.powerLabel); }
  });
  test('the church and the priest are spoken of only where they stand', () => {
    const at = (desc, names, npcs = []) => settled([row('Religion', 20, { powerLabel: 'Minor', desc: `${desc} Behind the Merchants.` }), row('Merchants', 40, { isGoverning: true })], { institutions: names.map((name) => ({ name, category: 'Religious' })), npcs })[0].desc;
    const gaveWay = (said) => { expect(said.endsWith(' Behind the Merchants.')).toBe(true); expect(POWER_DESCRIPTION_LINES.Religion).toContain(said.slice(0, -' Behind the Merchants.'.length)); };
    const priests = [[['Parish church']], [['Priest (resident)']], [[], [{ name: 'Ana', role: 'Priest' }]]];
    for (const line of ['The village priest is the most educated person for miles; in a place this small, people follow the priest in practical matters too.', 'The hamlet priest is the most educated person for miles; moral authority and practical influence are inseparable at this scale.',
      'The local clergy serve a real pastoral role; their moral authority has limited political reach but is genuinely respected.', 'The clergy stand at the margins of civic life; people respect them, but they have little say in politics.',
      'There are clergy here, but the church has little say in how the place is run; organized crime has pushed it aside.', 'Clergy are present but operate at the margins of civic life; their moral authority is real but their political leverage is limited.' /* as a saved town holds it */]) {
      gaveWay(at(line, ['Wayside shrine', 'Access to parish church']));
      for (const [names, npcs] of priests) expect(at(line, names, npcs)).toBe(`${line} Behind the Merchants.`);
    }
    for (const line of ['The faith has a settled place in public life; its leaders are asked about appointments, taxes and laws, and are usually listened to.', "Church holds substantial temporal power; tithes fund civic works and the clergy's opinion on appointments carries decisive weight.",
      'Major church institutions hold structural influence. Land grants, charity and moral authority give them a say in most public matters.', 'Clergy and church institutions exercise meaningful civic influence through moral authority, land ownership, and popular trust.']) {
      gaveWay(at(line, ['Priest (resident)', 'Access to parish church']));
      expect(at(line, ['Parish churches (2-5)'])).toBe(`${line} Behind the Merchants.`);
    }
  });
  test('no birth speaks of a watch, a church or a priest that does not stand there, nor calls a hamlet a village', () => {
    let read = 0;
    for (const s of [...BORN, ...BORN_DEVOUT]) for (const f of s.powerStructure.factions.filter((x) => !x.isGoverning)) {
      const { faith } = factsOf(s);
      const said = [/^(?:Town|City) watch;/, /^The \w+ priest is/, /^(?:Major c|C)hurch (?:institutions|holds)/].map((line) => line.test(f.desc));
      if (said[0]) expect(defenceOf(s).watch, `${s.name}: ${f.desc}`).toBe(true);
      if (said[1]) { expect(faith.hasChurch || faith.seniorCleric !== null || liveInstitutions(s).some((i) => i.name === 'Priest (resident)'), `${s.name}: ${f.desc}`).toBe(true); expect(f.desc.startsWith(`The ${s.tier} priest`)).toBe(true); }
      if (said[2]) expect(faith.hasChurch, `${s.name}: ${f.desc}`).toBe(true);
      read += said.filter(Boolean).length;
    }
    expect(read, 'such lines are said').toBeGreaterThan(5);
  });
  test('the same settlement gives the same line, a renamed power has its kind\'s, and an older law moves nothing', () => {
    const rows = [row('The Silver Hand', 30, { formerNames: ['Merchants'], desc: HOLDER_LINES.merchants }), row('Religion', 40, { isGoverning: true })];
    expect(settled(rows)).toEqual(settled(rows));
    expect(POWER_DESCRIPTION_LINES.Merchants).toContain(settled(rows)[0].desc);
    expect(settled(rows, { config: {} })).toBe(rows);
  });
});
