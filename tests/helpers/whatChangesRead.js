/**
 * WHAT A CHANGE OF THE PEOPLE MOVED, READ FROM THE TWO RECORDS ALONE (WHAT CHANGES, 2026-12-25): the lines the column should have, worked out with none of
 * the column's own code (townPages/followsTold.js), from the stored fields. The settlements the proof runs on, and the changes it makes.
 */
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { applyTownChange } from '../../src/domain/townEdit/door.js';
import { personAttributeOptions } from '../../src/domain/townEdit/personAttribute.js';
import { addablePersonRoles } from '../../src/domain/townEdit/addPerson.js';
import { listedPowersOf } from '../../src/domain/dossier/powerSupport.js';
import { offeredPointsOf } from '../../src/domain/townEdit/pushedPowers.js';
import { institutionChoices } from '../../src/domain/townEdit/institutionChoices.js';
import { npcGoalShownOf } from '../../src/domain/display/npcInteriorityRead.js';
import { dealingShown } from '../../src/domain/display/dealingShown.js';
import { calledAnewBetween } from '../../src/domain/seat/majorPowers.js';
import { tieChoices } from '../../src/domain/townEdit/setTie.js';
import { quarrelChoices } from '../../src/domain/townEdit/setQuarrel.js';
import { CARD_KINDS } from '../../src/domain/display/galleryVeil.js';
import { unityOf } from '../../src/generators/people/unity.js';
import { rowMarkText } from '../../src/domain/display/supplyShown.js';
import { institutionHouseLabelShownIn } from '../../src/domain/display/institutionDisplayNameShown.js';
import { statusCase } from '../../src/domain/display/labelCase.js';
import { tieKindShown } from '../../src/domain/relationships/cardTies.js';
import { powerNameWithArticle } from '../../src/data/people/powerSentenceName.js';

export const SIZES = Object.freeze(['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis']);
/** The crises laid in turn: every third settlement has one, the occupation among them. */
const CRISES = Object.freeze(['under_siege', 'occupied', 'famine', 'succession_void', 'insurgency', 'plague_onset']);
const list = (v) => (Array.isArray(v) ? v.filter((x) => x && typeof x === 'object') : []);
const wire = (v) => JSON.parse(JSON.stringify(v));
/** @param {unknown} v */
function freeze(v) { if (v && typeof v === 'object' && !Object.isFrozen(v)) { Object.freeze(v); Object.values(v).forEach(freeze); } return v; }

/** `n` settlements of one size, every third under a crisis. @param {string} size @param {number} n @param {string} [family] */
export function townsOf(size, n, family = 'what-changes') {
  return Array.from({ length: n }, (_, i) => {
    const s = wire(generateSettlementPipeline({ settType: size, tradeRouteAccess: ['road', 'river', 'port', 'crossroads', 'isolated'][i % 5] }, null, { seed: `${family}-${size}-${i}`, customContent: {} }));
    if (i % 3) return freeze(s);
    const at = i ? (Math.floor(i / 3) + SIZES.indexOf(size)) % CRISES.length : 1; // the first of each size stands occupied
    for (let k = 0; k < CRISES.length; k += 1) {
      const done = applyTownChange({ id: 'x', settlement: s }, { kind: 'add-crisis', type: CRISES[(at + k) % CRISES.length] });
      if (done.ok) return freeze(wire(done.town.settlement));
    }
    throw new Error(`no crisis could be laid on ${size} ${i}`);
  });
}

/** The changes the pages can make of a settlement's people and backing, each with its kind. @param {any} s @param {number} i @param {number} each how many people of it */
export function changesOf(s, i, each = 4) {
  const out = [];
  const roles = addablePersonRoles();
  const houses = list(s.institutions).map((h) => h.name);
  out.push(['add', { kind: 'add-person', role: roles[(i * 7) % roles.length], institution: null }]);
  for (let k = 0; k < 3; k += 1) out.push(['add in an institution', { kind: 'add-person', role: roles[(i * 5 + k) % roles.length], institution: houses[(i + k * 3) % houses.length] }]);
  out.push(['add in own words', { kind: 'add-person', role: 'keeper of the eel weir', roleTyped: true, institution: houses[i % houses.length], name: 'Wenna Hartley' }]);
  const people = list(s.npcs).filter((_, k) => k % Math.max(1, Math.floor(list(s.npcs).length / each)) === 0);
  for (const p of people) {
    out.push(['remove', { kind: 'remove-person', id: String(p.id) }]);
    const set = { kind: 'set-person-attribute', id: p.id };
    for (const [attribute, part] of [['temperament', 'temperament'], ['temperament', 'flaw'], ['goal', 'short'], ['goal', 'long'], ['secret'], ['presentation'], ['hook'], ['constraint'], ['tie']]) {
      const had = personAttributeOptions(s, p.id, attribute, part ? { part } : {});
      if (!had.ok || !had.options.length) continue;
      out.push([part ?? attribute, { ...set, attribute, ...(part ? { part } : {}), value: had.options[(i * 3 + 1) % had.options.length] }]);
      if (attribute === 'tie' && had.none && had.current) out.push(['no tie', { ...set, attribute, value: 'none' }]);
    }
    out.push(['own words', { ...set, attribute: 'secret', typed: 'Sold the weir twice over' }]);
    out.push(['name', { ...set, attribute: 'name', value: 'Oswin Thackeray' }]);
  }
  // the pages of one tie and of one conflict: another kind, another end, and the whole of it deleted
  const tie = list(s.relationships)[i % Math.max(1, list(s.relationships).length)];
  if (tie) {
    const may = tieChoices(s, String(tie.id), {});
    const kind = may?.kinds.find((k) => k.fits && k.key !== may.tie);
    if (kind) out.push(['kind of tie', { kind: 'set-tie', id: tie.id, from: may.from, to: may.to, tie: kind.key }]);
    const other = may?.second.find((id) => id !== may.to && id !== may.from);
    if (other) out.push(['end of a tie', { kind: 'set-tie', id: tie.id, from: may.from, to: other, tie: may.tie }]);
    out.push(['delete a tie', { kind: 'remove-tie', id: String(tie.id) }]);
  }
  const fight = list(s.conflicts)[i % Math.max(1, list(s.conflicts).length)];
  if (fight) {
    const id = CARD_KINDS.conflict.idOf(fight);
    const may = quarrelChoices(s, id, {});
    const about = may?.kinds.find((k) => k.fits && k.key !== may.about);
    if (about) out.push(['kind of conflict', { kind: 'set-quarrel', id, from: may.from, to: may.to, about: about.key }]);
    out.push(['delete a conflict', { kind: 'remove-quarrel', id }]);
  }
  const house = houses[i % houses.length];
  const read = offeredPointsOf(s, house);
  if (read && read.listed.length > 1) {
    const at = i % read.listed.length;
    out.push(['backs', { kind: 'set-backs', house, split: read.listed.map((n, k) => [n, k === at ? 100 : 0]) }]);
  }
  // the pages that change a thing of the settlement: what comes with an institution, a crisis and another size, and what goes
  const newHouse = institutionChoices(s).groups.flatMap((g) => g.rows).filter((c) => c.fit.fits && !houses.includes(c.name));
  if (newHouse.length) out.push(['add an institution', { kind: 'add-institution', name: newHouse[(i * 5) % newHouse.length].name }]);
  const peopled = houses.filter((h) => list(s.npcs).some((p) => p.institution?.key === h));
  if (peopled.length) out.push(['remove an institution', { kind: 'remove-institution', name: peopled[i % peopled.length] }]);
  const held = [s.stress].flat().filter((c) => c?.type).map((c) => c.type);
  out.push(['add a crisis', { kind: 'add-crisis', type: CRISES.filter((c) => !held.includes(c))[i % (CRISES.length - held.length)] }]);
  if (held.length) out.push(['remove a crisis', { kind: 'remove-crisis', type: held[0] }]);
  const [size, population] = OTHER_SIZE[s.tier];
  out.push(['another size', { kind: 'change-place', size, population }]);
  return out;
}
/** The size each is changed to, over the line where the powers of a small place are called otherwise. */
const OTHER_SIZE = Object.freeze({ thorp: ['town', 900], hamlet: ['village', 300], village: ['town', 1500], town: ['city', 9000], city: ['village', 300], metropolis: ['town', 1500] });

const words = (v) => (typeof v === 'string' ? v.trim() : '');
/** What comes, goes and moves between two and two: the same two on both sides, whatever their order, are one thing that moved. */
function betweenBoth(a, b, read, say) {
  const pair = ([x, y]) => [x, y].sort().join('\n');
  const rest = [...read(a)];
  const out = { came: [], went: [], moved: [] };
  const left = read(b).filter((n) => { const at = rest.findIndex((o) => o.join('\n') === n.join('\n')); if (at >= 0) rest.splice(at, 1); return at < 0; });
  for (const n of left) {
    const at = rest.findIndex((o) => pair(o) === pair(n));
    if (at < 0) { out.came.push(say(...n)); continue; }
    const [o] = rest.splice(at, 1);
    out.moved.push(`${say(...o)}, now ${o[0] === n[0] ? say(...n).slice(say(n[0], n[1], '').length) : say(...n)}`);
  }
  out.went = rest.map((o) => say(...o));
  for (const k of Object.keys(out)) out[k].sort();
  return out;
}
const rolesOf = (s) => list([s.stress].flat()).map((c) => [c.type, new Map(), c]).map(([type, , c]) => {
  const by = {};
  for (const r of list(c.cast?.roles)) (by[r.role] ??= []).push(String(r.id ?? r.name));
  return [type, Object.fromEntries(Object.entries(by).map(([k, v]) => [k, v.sort().join('|')]))];
});

/**
 * WHO STANDS FOR EACH POWER IN A CONFLICT, read here with none of the code under test (CONFLICT PEOPLE, 2026-12-25): a person is on the side of the
 * power they lead, else of the power their institution gives most to; two are at odds by an open tie of type enemy or rival, or of a tense kind;
 * the best pair is the one whose worse place is best, then the two places together, enemies and rivals before a tense tie, then the roster. Where
 * no two stand at odds, the first in rank of each side. @param {any} s @param {any} c @returns {{ people: Array<string | null>, atOdds: boolean, pairs: string[][] }}
 */
// set to the chair's ruling of 2026-12-25: an old debt and money on account are no strain
const TENSE = ['gov_mil_friction', 'mutual_leverage', 'secret_between', 'econ_crim_exploitation', 'gov_econ_dependence', 'family_complication'];
const TENSE_NAMES = ['Jurisdictional Tension', 'Mutual Leverage', 'A Secret Between Them', 'Protection Arrangement', 'Financial Dependence', 'Family Complication'];
/** Is this tie a tense one? Never an enemy's or a rival's, never a covert one. @param {any} t */
const tenseTie = (t) => t.covert !== true && !['enemy', 'rival'].includes(t.type) && (TENSE.includes(t.archetypeKey) || (t.archetypeKey == null && TENSE_NAMES.includes(t.typeName)));
/** Does this tie set its two at odds? @param {any} t */
const oddsTie = (t) => t.covert !== true && (['enemy', 'rival'].includes(t.type) || tenseTie(t));
function standFor(s, c) {
  const [A, B] = c.parties;
  const roster = list(s.npcs).filter((p) => p.id != null && p.ousted !== true);
  const ms = (p) => list(p.memberships).filter((m) => typeof m.power === 'string');
  const leads = (p, power) => ms(p).some((m) => m.power === power && m.rank === 1);
  const home = (p) => ms(p).reduce((best, m) => (best === null || (Number(m.share) || 0) > (Number(best.share) || 0) ? m : best), null)?.power ?? null;
  const side = (p) => (leads(p, A) !== leads(p, B) ? (leads(p, A) ? A : B) : [A, B].includes(home(p)) ? home(p) : null);
  const place = (p, power) => { const r = ms(p).find((m) => m.power === power)?.rank; return [1, 2, 3].includes(r) ? r : 4; };
  const at = new Map(roster.map((p, i) => [String(p.id), i]));
  const pairs = [];
  for (const t of list(s.relationships)) {
    const tense = tenseTie(t);
    if (t.covert === true || (!['enemy', 'rival'].includes(t.type) && !tense)) continue;
    const [x, y] = [roster[at.get(String(t.from))], roster[at.get(String(t.to))]];
    if (!x || !y || x === y || !side(x) || !side(y) || side(x) === side(y)) continue;
    const [p, q] = side(x) === A ? [x, y] : [y, x];
    pairs.push({ p, q, worse: Math.max(place(p, A), place(q, B)), both: place(p, A) + place(q, B), soft: tense ? 1 : 0 });
  }
  pairs.sort((u, v) => (u.worse - v.worse) || (u.both - v.both) || (u.soft - v.soft) || (at.get(String(u.p.id)) - at.get(String(v.p.id))) || (at.get(String(u.q.id)) - at.get(String(v.q.id))));
  const all = pairs.map(({ p, q }) => [String(p.id), String(q.id)]);
  if (pairs.length) return { people: [String(pairs[0].p.id), String(pairs[0].q.id)], atOdds: true, pairs: all };
  // whoever is on the other side stands for it, never for this one (the chair's ruling of 2026-12-25)
  const first = (power, other, not) => roster.filter((p) => p !== not && side(p) !== other && ms(p).some((m) => m.power === power))
    .map((p) => ({ p, own: side(p) === power ? 0 : 1, place: place(p, power), i: at.get(String(p.id)) }))
    .sort((u, v) => (u.own - v.own) || (u.place - v.place) || (u.i - v.i))[0]?.p ?? null;
  const one = first(A, B, null);
  const two = first(B, A, one);
  return { people: [one ? String(one.id) : null, two ? String(two.id) : null], atOdds: false, pairs: all };
}
/** A power as a sentence names it, for the names the settlements of this proof hold. @param {string} power */
const inSentence = (power) => powerNameWithArticle(power);

/** The words an institution's own mark opens with where it lacks a good, and those of one that lacks it no more. */
const LACKS = /^(?:Stopped for lack of|Short of|No longer (?:stopped for lack of|short of)) /;
/** What the marks on the cards of the institutions that stand on both sides say of a lack that they did not say, or say no more. @param {any} a @param {any} b @returns {string[]} */
function lacksBetween(a, b) {
  const out = new Set();
  for (const h of list(b.institutions).filter((x) => list(a.institutions).some((o) => o.name === x.name))) {
    const [was, now] = [a, b].map((s) => rowMarkText(s, 'house', list(s.institutions).find((x) => x.name === h.name)));
    const lack = (mark) => (mark && LACKS.test(mark) ? mark.replace(/\.$/, '') : null);
    const name = institutionHouseLabelShownIn(h.name, b) || h.name;
    if (lack(now) && now !== was) out.add(`${lack(now)}: ${name}`);
    else if (lack(was) && !now) out.add(`No longer ${was[0].toLowerCase()}${was.slice(1, -1)}: ${name}`);
  }
  return [...out].sort();
}

/** What moved, from the stored fields. @param {any} a @param {any} b */
export function movedBetween(stood, b) {
  // a power that another size calls otherwise is one power: the earlier record read under the later name
  const anew = new Map(calledAnewBetween(stood, b));
  const hidden = new Set([stood, b].flatMap((s) => list(s.powerStructure?.factions).filter((f) => f.hidden === true).map((f) => f.faction ?? f.name)));
  const a = anew.size ? JSON.parse(JSON.stringify(stood), (_k, v) => (typeof v === 'string' && anew.has(v) ? anew.get(v) : v)) : stood;
  const people = (s) => new Map(list(s.npcs).map((p) => [String(p.id), p]));
  const [was, now] = [people(a), people(b)];
  const nameOf = (id) => (now.get(String(id)) ?? was.get(String(id))).name;
  const ties = betweenBoth(a, b, (s) => list(s.relationships).map((t) => [String(t.from), String(t.to), tieKindShown(t.typeName || t.type)]), (x, y, k) => `${nameOf(x)} and ${nameOf(y)}: ${k}`);
  // a tie that keeps its two and its kind and is told in other words; one whose words only took a new name, of a person or of a power, is not
  const given = new Set([...[...anew].map((pair) => pair.join(' ')), ...[...was].filter(([id, p]) => now.has(id) && now.get(id).name !== p.name).flatMap(([id, p]) => `${p.name} ${now.get(id).name}`)].flatMap((names) => names.toLowerCase().split(/[\s'\u2019,.;:-]+/)));
  /** two sentences less every word of a name that was given or lost */
  const less = (said) => said.split(/[\s'\u2019,.;:-]+/).filter((w) => !given.has(w.toLowerCase())).join(' ');
  const saysOther = (x, y) => (given.size ? less(x) !== less(y) : x !== y);
  const keyOf = (t) => [t.from, t.to, tieKindShown(t.typeName || t.type)].join('>');
  const said = (t) => [words(t.description), words(t.tension)].join(' | ');
  const otherWords = list(b.relationships).filter((t) => { const old = list(a.relationships).find((o) => keyOf(o) === keyOf(t)); return old && saysOther(said(old), said(t)); })
    .map((t) => `${nameOf(t.from)} and ${nameOf(t.to)}: ${tieKindShown(t.typeName || t.type)}`);
  const fights = betweenBoth(a, b, (s) => list(s.conflicts).filter((c) => !c.parties.some((x) => hidden.has(x))).map((c) => [words(c.parties[0]), words(c.parties[1]), words(c.issue)]), (x, y, k) => `${x} against ${y}: ${k}`);
  const at = (s, name) => list(s.npcs).filter((p) => p.institution?.kind === 'house' && p.institution.key === name).length;
  const place = (p, power) => { const m = list(p?.memberships).find((x) => x.power === power); return m ? m.rank ?? 0 : null; };
  const ids = [...new Set([...was.keys(), ...now.keys()])];
  const powers = (s) => new Map(list(s.powerStructure?.factions).filter((f) => f.hidden !== true).map((f) => [f.faction ?? f.name, f.power]));
  const [pa, pb] = [powers(a), powers(b)];
  const [ca, cb] = [new Map(rolesOf(a)), new Map(rolesOf(b))];
  const wants = (s, p) => npcGoalShownOf(s, p).goal; // of two wants that cross, the site prints one
  const unity = (s, power) => unityOf(power, list(s.npcs), list(s.relationships));
  /** The conflicts a page tells: none with a power no page names. */
  const told = (s) => list(s.conflicts).filter((c) => !c.parties.some((name) => hidden.has(name)));
  return {
    tiesNew: ties.came, tiesEnded: ties.went, tiesChanged: [...ties.moved, ...otherWords].sort(),
    conflictsNew: fights.came,
    // a conflict that went where two who stood at odds across its two powers have no tie at odds left, everybody who stood at odds still there, is told
    // as ended in peace (set to the chair's ruling of 2026-12-25: whoever the places laid anew set at odds, it ended)
    conflictsEnded: fights.went.map((line) => {
      const c = told(a).find((x) => `${words(x.parties[0])} against ${words(x.parties[1])}: ${words(x.issue)}` === line);
      const stood = c ? standFor(a, c).pairs : [];
      const here = new Set(list(b.npcs).filter((p) => p.id != null && p.ousted !== true).map((p) => String(p.id)));
      const still = ([x, y]) => list(b.relationships).some((t) => oddsTie(t) && [String(t.from), String(t.to)].sort().join('>') === [x, y].sort().join('>'));
      return stood.length && stood.every(([x, y]) => here.has(x) && here.has(y)) && !stood.every(still) ? `The conflict between ${inSentence(c.parties[0])} and ${inSentence(c.parties[1])} ends.` : line;
    }).sort(),
    // who stands for a power in a conflict that stands on both sides, where it is another now
    conflictsChanged: [...told(b).filter((c) => told(a).some((x) => JSON.stringify([x.parties, x.issue]) === JSON.stringify([c.parties, c.issue]))).flatMap((c) => {
      const [was, is] = [standFor(a, c).people, standFor(b, c).people];
      return is.flatMap((id, i) => (id && id !== was[i] ? [`${nameOf(id)} now stands for ${inSentence(c.parties[i])} in the conflict over ${words(c.issue).charAt(0).toLowerCase()}${words(c.issue).slice(1)}.`] : []));
    }), ...fights.moved].sort(),
    lacks: lacksBetween(a, b),
    houses: list(b.institutions).filter((h) => list(a.institutions).some((o) => o.name === h.name) && at(a, h.name) !== at(b, h.name)).map((h) => `from ${at(a, h.name)} to ${at(b, h.name)}`).sort(),
    /** the people whose place in some power moved, and how many places */
    places: ids.map((id) => {
      const [p, q] = [was.get(id), now.get(id)];
      const all = new Set([...list(p?.memberships), ...list(q?.memberships)].map((m) => m.power).filter((x) => !hidden.has(x)));
      return [(q ?? p).name, [...all].filter((power) => place(p, power) !== place(q, power)).length];
    }).filter(([, n]) => n).map(([name, n]) => `${name} ${n}`).sort(),
    influence: [...new Set([...pa.keys(), ...pb.keys()])].filter((n) => (pa.get(n) ?? 0) !== (pb.get(n) ?? 0)).map((n) => `${n}: influence from ${pa.get(n) ?? 0} to ${pb.get(n) ?? 0}`).sort(),
    unity: listedPowersOf(b).filter((n) => listedPowersOf(a).includes(n) && Math.abs(unity(b, n) - unity(a, n)) > 1e-9).map((n) => `${n}: unity ${unity(b, n) > unity(a, n) ? 'rises' : 'falls'}`).sort(),
    legitimacy: Math.sign((b.powerStructure?.publicLegitimacy?.score ?? 0) - (a.powerStructure?.publicLegitimacy?.score ?? 0)),
    /** how many parts of the crises that stand on both sides somebody else has */
    crisis: [...cb].filter(([type]) => ca.has(type)).reduce((n, [type, roles]) => n + [...new Set([...Object.keys(roles), ...Object.keys(ca.get(type))])].filter((r) => (roles[r] ?? '') !== (ca.get(type)[r] ?? '')).length, 0),
    /** each person's parts that moved, of those who stood and stand */
    cards: Object.fromEntries(ids.filter((id) => was.has(id) && now.has(id)).map((id) => {
      const [p, q] = [was.get(id), now.get(id)];
      const moved = [['Name', p.name, q.name], ['Temperament', p.personality?.dominant, q.personality?.dominant], ['Flaw', p.personality?.flaw, q.personality?.flaw], ['Wants now', wants(a, p)?.short, wants(b, q)?.short], ['Wants in life', wants(a, p)?.long, wants(b, q)?.long],
        ['Secret', p.secret?.what, q.secret?.what], ['How they deal', dealingShown(p, a), dealingShown(q, b)], ['Hook', list(p.plotHooks).length ? '' : p.plotHooks?.join('\n'), list(q.plotHooks).length ? '' : q.plotHooks?.join('\n')], ['Constraint', p.activeConstraint, q.activeConstraint]]
        .filter(([k, x, y]) => words(x) !== words(y) && (k === 'Name' || saysOther(words(x), words(y)))).map(([k]) => k);
      return [q.name, moved];
    }).filter(([, moved]) => moved.length)),
  };
}

/** The same out of the column's own answer. @param {import('../../src/components/townPages/followsTold.js').Follows} told */
export function movedAsTold(told, crises = []) {
  const of = (id) => told.parts.find((p) => p.id === id)?.lines ?? [];
  const powers = of('powers');
  /** @type {Record<string, string[]>} */
  const cards = {};
  for (const line of [...told.cards.added, ...told.cards.changed, ...told.cards.removed]) {
    if (/: (?:Hook, )?Stakes$/.test(line) || crises.some((c) => line === `${c}: Hook`)) continue; // a crisis's own words, held in the test itself
    const m = /^(.*?): (.*)$/.exec(line);
    if (m) cards[m[1]] = [...(cards[m[1]] ?? []), ...m[2].split(', ')];
  }
  return {
    tiesNew: [...of('ties-new')].sort(), tiesEnded: [...of('ties-ended')].sort(), tiesChanged: [...of('ties-changed')].sort(), conflictsChanged: [...of('conflicts-changed')].sort(), conflictsNew: [...of('conflicts-new')].sort(), conflictsEnded: [...of('conflicts-ended')].sort(),
    houses: of('institutions').filter((l) => !LACKS.test(l)).map((l) => l.slice(l.lastIndexOf(': ') + 2).replace(/ NPCs?$/, '')).sort(),
    lacks: of('institutions').filter((l) => LACKS.test(l)).flatMap((l) => { const at = l.indexOf(': '); const names = l.slice(at + 2); return names.split(names.includes('; ') ? '; ' : ', ').map((name) => `${l.slice(0, at)}: ${name}`); }).sort(),
    places: of('places').map((l) => { const at = l.indexOf(': '); return `${l.slice(0, at)} ${l.slice(at + 2).split('; ').length}`; }).sort(),
    influence: powers.filter((l) => / influence from /.test(l)).map((l) => l.replace(/, now .*$/, '')).sort(),
    unity: powers.filter((l) => /: unity /.test(l)).sort(),
    legitimacy: powers.some((l) => l.startsWith('Legitimacy rises')) ? 1 : powers.some((l) => l.startsWith('Legitimacy falls')) ? -1 : 0,
    crisis: told.parts.filter((p) => p.id.startsWith('crisis:')).flatMap((p) => p.lines).filter((l) => !/: held by /.test(l)).length,
    cards,
  };
}
