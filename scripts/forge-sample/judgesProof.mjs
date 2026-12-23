/** forge-sample/judgesProof.mjs: every judge catches its fault once on a planted one, and says nothing of it where it was not planted.  node scripts/forge-sample/judgesProof.mjs */
import { addUp, counter, empty, read, variety } from './counts.mjs';
import { forgeRow } from './forge.mjs';
import { askedFor, beyondTheDelta, didAsAsked, printedWords, recordWords, sameRecord, sense, stillKept, whereApart, wordFaults, asRuled } from './judges.mjs';
import { planOf } from './plan.mjs';
import { openSite, site } from './site.mjs';

const out = console.log.bind(console);
await openSite();
const plan = planOf(9); const { settlement: town } = await forgeRow(plan); const none = { institutions: { force: [], exclude: [] }, goods: { force: [], exclude: [] }, services: { force: [], exclude: [] } };
let bad = 0;
/** @param {string} name @param {RegExp} kind @param {(t: any) => Array<[string, string]>} judge @param {(t: any) => void} plant */
function plantOne(name, kind, judge, plant) {
  const count = (/** @type {any} */ t) => judge(t).filter(([k]) => kind.test(k)).length;
  const t = structuredClone(town); const clean = count(t); plant(t); const caught = count(t); const right = caught > clean;
  if (!right) bad += 1; out(`${right ? 'caught' : 'MISSED'}  ${name}`);
}
const line = (/** @type {string} */ text) => printedWords([{ from: 'Here', text, pieces: [text], empty: true }]);
for (const [name, text, want] of /** @type {const} */ ([['undefined', 'The undefined stands.', 'undefined'], ['NaN', 'NaN people', 'NaN'], ['null', 'led by null', 'null'], ['an object', 'x [object Object]', '[object'], ['a slot', 'The {place} is quiet', 'an unfilled slot'], ['a word twice', 'over the the hill', 'a word twice in a row'], ['a double space', 'a  b', 'a double space'], ['a space before a mark', 'gone , they say', 'a space before a mark']])) {
  const right = wordFaults(text).includes(want) && line(text).some(([k]) => k.includes(want)) && !wordFaults('The mill stands by the river.').length; if (!right) bad += 1; out(`${right ? 'caught' : 'MISSED'}  words: ${name}`);
}
if (!line('').length) { bad += 1; out('MISSED  print: an empty line'); } else out('caught  print: an empty line');
plantOne('words in the record', /^words: a word twice/, recordWords, (t) => { t.history.founding.reason = 'on the the hill'; });
const s = (/** @type {any} */ t) => sense(t); const born = (/** @type {any} */ t) => sense(t, true);
plantOne('a tie to nobody', /^graph: .*first NPC/, s, (t) => { t.relationships[0].from = 'npc_nobody'; });
plantOne('a power nobody holds on a card', /^graph: .*missing power/, s, (t) => { t.npcs[0].memberships = [{ power: 'The Unknown', rank: 1, share: 1 }]; });
plantOne('a quarrel with no such power', /^graph: Conflict/, s, (t) => { t.conflicts[0].parties[0] = 'The Unknown'; });
plantOne('shares that do not add up', /^adds up: Faction/, s, (t) => { t.powerStructure.factions[0].power += 5; });
plantOne('incomes that do not add up', /^adds up: Income/, s, (t) => { t.economicState.incomeSources[0].percentage += 5; });
plantOne('history out of order', /^chronology/, s, (t) => { t.history.historicalEvents[0].yearsAgo = 0; });
plantOne('no share', /^powers: a share/, s, (t) => { t.powerStructure.factions[0].power = -1; });
plantOne('no ruler marked', /^seat: no power/, s, (t) => { t.powerStructure.factions.forEach((/** @type {any} */ f) => { f.isGoverning = false; }); });
plantOne('two rulers', /^seat: more than one/, s, (t) => { t.powerStructure.factions.forEach((/** @type {any} */ f) => { f.isGoverning = true; }); });
plantOne('a ruler under another name', /^seat: the ruler's name/, s, (t) => { t.powerStructure.governingName = 'X'; });
plantOne('no government', /^seat: no government/, s, (t) => { t.powerStructure.government = ''; });
plantOne('nobody in the seat', /^seat: nobody holds/, s, (t) => { const name = t.powerStructure.governingName; t.npcs.forEach((/** @type {any} */ p) => { p.memberships = (p.memberships || []).filter((/** @type {any} */ m) => m.power !== name); p.role = 'hand'; p.title = 'hand'; }); });
plantOne('half a person', /^population: no whole/, s, (t) => { t.population = 10.5; });
plantOne('too many for the size', /^population: outside/, s, (t) => { t.population = 9000; });
plantOne('more named than living', /^population: more people/, s, (t) => { t.population = 3; });
plantOne('a house that is gone', /^people: a house/, s, (t) => { const key = t.npcs.find((/** @type {any} */ p) => p.institution?.kind === 'house').institution.key; t.institutions = t.institutions.filter((/** @type {any} */ i) => i.name !== key); });
for (const [what, plant] of /** @type {const} */ ([['an institution', (/** @type {any} */ t) => t.institutions.push(t.institutions[0])], ['a person', (/** @type {any} */ t) => t.npcs.push({ ...t.npcs[0], id: 'x' })], ['a power', (/** @type {any} */ t) => t.powerStructure.factions.push(t.powerStructure.factions[0])], ['an export', (/** @type {any} */ t) => t.economicState.primaryExports.push(t.economicState.primaryExports[0])],
  ['an import', (/** @type {any} */ t) => t.economicState.primaryImports.push(t.economicState.primaryImports[0])], ['a tie', (/** @type {any} */ t) => t.relationships.push(t.relationships[0])], ['a quarrel', (/** @type {any} */ t) => t.conflicts.push(t.conflicts[0])], ['a past event', (/** @type {any} */ t) => t.history.historicalEvents.push(t.history.historicalEvents[0])], ['a tension', (/** @type {any} */ t) => t.history.currentTensions.push(t.history.currentTensions[0])], ['a crisis', (/** @type {any} */ t) => { t.stress = [t.stress, t.stress].flat(); }]])) plantOne(`${what} twice`, new RegExp(`^twice: ${what}$`), s, plant);
plantOne('sold and bought', /^trade: a good both/, s, (t) => { t.economicState.primaryImports.push(t.economicState.primaryExports[0]); });
plantOne('brought in and made here', /^trade: a good both brought/, s, (t) => { t.economicState.localProduction = [...(t.economicState.localProduction || []), 'Moon cheese']; t.economicState.primaryImports.push('Moon cheese'); });
plantOne('a man as the madam', /^people: a man is the madam/, s, (t) => { t.npcs[0].gender = 'male'; t.npcs[0].secret = { what: 'x', stakes: 'some would sooner see the madam gone' }; });
plantOne('two powers under one sentence', /^powers: two of them/, s, (t) => { const [a, b] = t.powerStructure.factions; b.desc = a.desc = 'They keep the mill, the bridge and the road here. More.'; });
plantOne('an institution of magic with magic off', /^magic off: an institution/, s, (t) => { t.config.magicExists = false; t.institutions.push({ name: 'Wizard\'s tower' }, { name: 'Mages\' guild (100-300 members)' }, ...Object.values(site.lookups.getFullCatalogWithTierMeta()).flatMap((r) => Object.keys(/** @type {any} */ (r))).map((name) => ({ name }))); });
plantOne('a service of magic with magic off', /^magic off: a service/, s, (t) => { t.config.magicExists = false; t.availableServices.magic = [{ name: 'Spells' }]; });
{ // two claims the site lists as excluding each other, both said to hold: the site's own reader of a claim is replaced for this one judge and put back
  const real = site.atoms; const clean = sense(town).some(([k]) => k.startsWith('excluded together')); site.atoms = { ...real, atomHolds: () => true };
  const caught = sense(town).some(([k]) => k.startsWith('excluded together')); site.atoms = real; const right = caught && !clean; if (!right) bad += 1; out(`${right ? 'caught' : 'MISSED'}  a claim beside its contrary`);
}
plantOne('nothing at all', /^empty: no institution/, s, (t) => { t.institutions = []; });
plantOne('nobody at all', /^empty: nobody/, s, (t) => { t.npcs = []; });
plantOne('the forge\'s own receipt says no', /^receipt: food_verdict/, born, (t) => { t.generationCoherenceReceipt.checks.find((/** @type {any} */ c) => c.id === 'food_verdict').status = 'fail'; t.generationCoherenceReceipt.checks.find((/** @type {any} */ c) => c.id === 'food_verdict').findings = [{ path: 'a', detail: 'b' }]; });
const asked = (/** @type {any} */ bag, /** @type {any} */ p = {}) => (/** @type {any} */ t) => askedFor(t, { ...p, crises: p.crises ?? [] }, { ...none, ...bag });
const drop = (/** @type {any} */ t) => { t.institutions = t.institutions.slice(1); t.economicState.primaryExports = []; t.stress = null; t.availableServices = {}; };
const house = town.institutions[0].name; const good = town.economicState.primaryExports[0]; const [service] = /** @type {any[]} */ (Object.values(town.availableServices).flat()); const o = { key: 'k', house: service.institution, houses: [service.institution, town.institutions[3].name], name: service.name };
plantOne('forced and absent', /forced institution/, asked({ institutions: { force: [{ name: house }], exclude: [] } }), drop);
plantOne('excluded and standing', /excluded institution/, asked({ institutions: { force: [], exclude: [{ name: 'The Folly' }] } }), (t) => { t.institutions.push({ name: 'The Folly' }); });
plantOne('a forced good not sold', /forced good/, asked({ goods: { force: [{ name: good }], exclude: [] } }), drop);
plantOne('an excluded good sold', /excluded good/, asked({ goods: { force: [], exclude: [{ name: 'Moon cheese' }] } }), (t) => { t.economicState.primaryExports.push('Moon cheese'); });
plantOne('a forced service not offered', /forced service/, asked({ services: { force: [o], exclude: [] } }), (t) => { t.availableServices = {}; });
plantOne('an excluded service offered', /excluded service/, asked({ services: { force: [], exclude: [{ ...o, name: 'Folly' }] } }), (t) => { t.availableServices.food.push({ name: 'Folly', institution: service.institution }); });
plantOne('a chosen crisis gone', /chosen crisis/, asked({}, { crises: ['plague_onset'] }), drop);
plantOne('a crisis nobody asked for', /no crisis was asked/, (t) => asked({}, { crisis: 'none' })(t.__planted ? t : { ...t, stress: null }), (t) => { t.__planted = true; });
plantOne('another size', /the size is not/, asked({}, { size: 'town' }), (t) => { t.tier = 'city'; });
// a change
const row = { id: 'x', settlement: town }; const change = { kind: 'remove-tie', id: String(town.relationships[0].id) }; const done = site.door.applyTownChange(row, change);
const over = (/** @type {any} */ t) => beyondTheDelta(town, t, done.delta, change); const did = (/** @type {any} */ t) => didAsAsked(change, town, t, done.left);
/** @param {string} name @param {(t: any) => any[]} judge @param {(t: any) => void} plant */
const planted = (name, judge, plant) => { const t = structuredClone(done.town.settlement); const clean = judge(t).length; plant(t); const right = clean === 0 && judge(t).length > 0; if (!right) bad += 1; out(`${right ? 'caught' : 'MISSED'}  ${name}`); };
planted('a change that moves another thing', over, (t) => { t.npcs[1].role = 'the fool'; });
planted('a change that did nothing', did, (t) => { t.relationships = town.relationships; });
planted('a record that opens as another', (t) => (sameRecord(t, done.town.settlement) ? [] : whereApart(done.town.settlement, t)), (t) => { t.population += 1; });
const taken = site.door.applyTownChange(row, { kind: 'remove-institution', name: town.institutions[5].name });
{ const t = structuredClone(taken.town.settlement); const judge = () => didAsAsked({ kind: 'remove-institution', name: town.institutions[5].name }, town, t, taken.left).filter(([k]) => k.startsWith('gone')); const clean = judge().length; t.pressureSentence = `All eyes are on the ${town.institutions[5].name}.`; const right = judge().length > clean; if (!right) bad += 1; out(`${right ? 'caught' : 'MISSED'}  a name that stays behind`); }
{ // a name given, a house taken away: later both are undone
  const held = new Map(); const [first] = town.powerStructure.factions; const t = structuredClone(town); t.powerStructure.factions[0].faction = 'The Quiet Hands'; t.institutions = t.institutions.slice(1); const gone = town.institutions[0].name;
  const clean = [...stillKept(held, { kind: 'rename-powers', renames: [[first.faction, 'The Quiet Hands']] }, t), ...stillKept(held, { kind: 'remove-institution', name: gone }, t), ...stillKept(held, { kind: 'remove-tie' }, t)].length;
  const right = !clean && stillKept(held, { kind: 'remove-tie' }, town).length === 2; if (!right) bad += 1; out(`${right ? 'caught' : 'MISSED'}  what a maker gave or took away, undone by a later change`); }
for (const [kind, words, step, let_] of /** @type {Array<[string, string, string, boolean]>} */ ([
  ['graph: A house carries more than one face. npcs[].institution', '', 'change 2: add-person', true], ['graph: A house carries more than one face. npcs[].institution', '', 'forged', false], ['trade: a good both sold and bought', 'Alum', 'forged', false], ['trade: a good both sold and bought', 'Alum, forced', 'forged', true], ['trade: a good both sold and bought', 'Alum', 'change 1: add-import', true],
  ['receipt: world_law_magic, Functional-magic claim. npcs[].role', '', 'change 3: add-person', true], ['receipt: world_law_magic, Functional-magic claim. npcs[].role', '', 'forged', false],
  ['receipt: world_law_magic, Functional-magic claim. powerStructure.factions[].desc', '', 'change 3: add-import', false], ['graph: NPC references a missing power faction. npcs[]', '', 'change 1: choose-ruler', false],
  ['receipt: resource_truth, A chain prints a resource whose row refuses the town', 'crossroads_position: road', 'forged', true], ['receipt: resource_truth, A chain prints a resource whose row refuses the town', 'iron_deposits', 'forged', false],
  ['change: set-backs did not do what it was asked', 'Mill: Military 14 / 0', 'change 1: set-backs', true], ['change: set-backs did not do what it was asked', 'Mill: Manor 2 / 0, a power is gone', 'change 2: set-backs', false],
])) { const right = asRuled(kind, words, step).startsWith('let be') === let_; if (!right) bad += 1; out(`${right ? 'caught' : 'MISSED'}  ${let_ ? 'let be' : 'still a fault'}: ${kind.slice(0, 70)}, ${step}`); }
{ // two blocks added up read as one, and the bins hold every value
  const one = empty(); const two = empty(); const whole = empty(); const values = Array.from({ length: 101 }, (_, i) => i);
  for (const v of values) { counter(v % 2 ? one : two).spread('all', 'legitimacy', v); counter(whole).spread('all', 'legitimacy', v); counter(v % 2 ? one : two).same('x', String(v % 10)); }
  const sum = addUp(addUp(empty(), one), two); const got = read(sum).all.legitimacy; const alike = variety(sum).x;
  const right = JSON.stringify(got) === JSON.stringify(read(whole).all.legitimacy) && got[0] === 101 && got[1] === 50 && Math.abs(got[5] - 50) < 1 && Math.abs(got[4] - 10) < 1 && alike['pairs alike'] === 11 * 5 + 9 * 45 && alike.given === 101;
  if (!right) bad += 1; out(`${right ? 'caught' : 'MISSED'}  the spread of a figure and the answers alike, over two blocks  ${JSON.stringify([got, alike['pairs alike']])}`); }
out(bad ? `${bad} judges missed` : 'every judge caught its planted fault'); process.exit(bad ? 1 : 0);
