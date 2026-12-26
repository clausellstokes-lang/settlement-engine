/**
 * round1VoicesQuotes.test.js: WHO SPEAKS ON A CARD, AND WHAT EVERY POWER SAYS OF ANOTHER, BESIDE WHAT THE RECORD HOLDS OF THEM. Births of every size as
 * the forge's button sends them, and births under the crises a bystander is quoted in. The lines are read by their own words and by lists of
 * this file's own.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { voicePlanOf } from '../../../src/domain/voices/voicePlan.js';
import { SAID_LINES } from '../../../src/data/voices/saidLines.js';
import { POWER_LINES } from '../../../src/data/powerSays/index.js';
import { powerSaysOf } from '../../../src/domain/display/powerSays.js';
import { birthsOfEverySize, bornUnder, SIZES } from '../../helpers/round1Births.js';

const CRISES = ['famine', 'politically_fractured', 'succession_void', 'insurgency', 'mass_migration', 'infiltrated', 'indebted', 'religious_conversion', 'under_siege', 'wartime'];
/** @type {any[]} */ let births = [];
/** Every quote: the settlement, the quote, its speaker, and the names of the powers they sit in. @type {Array<{ s: any, q: any, who: any, card: any, powers: string[], pool: string }>} */
let quotes = [];
beforeAll(async () => {
  births = [...await birthsOfEverySize(10, 'q'), ...CRISES.flatMap((crisis) => SIZES.map((size) => bornUnder(size, `q-${crisis}-${size}`, crisis))),
    // two where the old faith is the power that the crisis raised
    ...['hamlet-2', 'city-1'].map((seed) => bornUnder(seed.split('-')[0], `c-religious_conversion-${seed}`, 'religious_conversion'))];
  const poolOf = new Map(Object.entries(SAID_LINES).flatMap(([pool, lines]) => lines.map((/** @type {any} */ l) => [l.id, pool])));
  quotes = births.flatMap((s) => {
    const plan = voicePlanOf(s, { audience: 'owner' });
    return [...plan.quotes.values()].map((q) => {
      const who = s.npcs.find((/** @type {any} */ n) => n.id === q.speaker.id);
      return { s, q, who, card: plan.cards.find((c) => c.kind === q.kind && c.id === q.id), powers: (who.memberships || []).map((/** @type {any} */ m) => m.power), pool: String(poolOf.get(q.lineId) || '') };
    });
  });
}, 120000);
const at = (/** @type {any} */ x) => `${x.s._seed} ${x.q.kind} ${x.q.id}: "${x.q.text}" ${x.q.speaker.name}, ${x.q.speaker.role} [${x.powers}]`;
const RAISED = /^The (?:Grain Holders|Creditors|Newcomers|Rebels|New Faith|Breakaway Faith|Old Faith)$/;

describe('who speaks on a card', () => {
  test('there is something to read', () => { expect(births.length).toBe(122); expect(quotes.filter((x) => x.q.kind === 'power').length).toBeGreaterThan(80); expect(quotes.filter((x) => x.q.kind === 'crisis').length).toBeGreaterThan(20); });
  test('a power\'s card quotes its own people; the seat\'s card the people of the seat', () => {
    expect(quotes.filter((x) => x.q.kind === 'power' && !x.powers.includes(x.card.power) && !x.card.state.startsWith('seat-')).map(at)).toEqual([]);
    const seat = (/** @type {any} */ s) => [s.powerStructure.governingName, ...s.powerStructure.factions.filter((/** @type {any} */ f) => f.isGoverning).map((/** @type {any} */ f) => f.faction)];
    expect(quotes.filter((x) => x.q.kind === 'power' && x.card.state.startsWith('seat-') && !x.powers.some((/** @type {string} */ p) => p === x.card.power || seat(x.s).includes(p))).map(at)).toEqual([]);
  });
  test('a doubted and a captured seat each have lines its own people can say, in every temper', () => {
    for (const pool of ['power.seat-doubted', 'power.seat-captured', 'power.seat-contested', 'power.seat-secure']) {
      const own = /** @type {any} */ (SAID_LINES)[pool].filter((/** @type {any} */ l) => l.speaker.includes('member'));
      expect(own.length, pool).toBeGreaterThanOrEqual(2);
      for (const temper of ['welcoming', 'transactional', 'cautious', 'dismissive']) expect(own.some((/** @type {any} */ l) => l.versions[temper].text), `${pool} ${temper}`).toBe(true);
    }
  });
  test('nobody who is in a crisis speaks of it as one who watches', () => {
    const watched = /^crisis\.(?:seat|rising|newcomers|hunger|infiltrated|debt|faith)$/;
    const cast = (/** @type {any} */ x) => [].concat(x.s.stress || []).flatMap((/** @type {any} */ c) => c?.cast?.roles || []).filter((/** @type {any} */ r) => r.id === x.who.id).map((/** @type {any} */ r) => r.role);
    const inIt = (/** @type {any} */ x) => x.powers.some((/** @type {string} */ p) => RAISED.test(p)) || cast(x).some((/** @type {string} */ r) => /^(?:voice|face|instigator|target|exploiter|profiteer|collaborator)$/.test(r));
    // one place may stand under two crises: the card's own cast is asked, by its kind
    const own = (/** @type {any} */ x) => [].concat(x.s.stress || []).filter((/** @type {any} */ c) => `crisis.${c?.type}` === x.q.id).flatMap((/** @type {any} */ c) => c.cast?.roles || []).some((/** @type {any} */ r) => r.id === x.who.id && /^(?:voice|face|instigator|target|exploiter|profiteer|collaborator)$/.test(r.role));
    expect(quotes.filter((x) => x.q.kind === 'crisis' && watched.test(x.pool) && (own(x) || x.powers.some((/** @type {string} */ p) => RAISED.test(p)))).map(at)).toEqual([]);
    expect(quotes.filter((x) => /^person\.stress-/.test(x.pool) && inIt(x)).map(at)).toEqual([]);
  });
  test('the head of a guild, a bank or a trading house speaks no stallholder\'s line and no crafter\'s', () => {
    const great = /merchant guilds?|craft guilds?|banking|trade center|warehouse|auction house|customs house|\bmint\b|assay/i;
    const wrong = quotes.filter((x) => /^institution\.(?:market|workshop)-ordinary$/.test(x.pool) && great.test(x.card.house || '')).map(at);
    expect(wrong).toEqual([]);
    // what each such house would be given to say, whether or not its card speaks today
    const pools = births.flatMap((s) => voicePlanOf(s, { audience: 'owner' }).cards.filter((c) => c.kind === 'institution' && great.test(c.house || '')).flatMap((c) => c.pools));
    expect(pools.length).toBeGreaterThan(40);
    expect(pools.filter((p) => /market-ordinary|workshop-ordinary/.test(p))).toEqual([]);
  });
  test('nobody praises, on their card, the one whom the same card doubts', () => {
    const wrong = quotes.filter((x) => /^person\.(?:head-member|member-head)$/.test(x.pool)).filter((x) => {
      const other = x.s.npcs.find((/** @type {any} */ n) => n !== x.who && x.q.text.includes(n.name));
      return other && (`${x.who.goal?.short} ${x.who.goal?.long} ${x.who.secret?.what}`.includes(other.name)
        || x.s.relationships.some((/** @type {any} */ t) => [t.from, t.to].includes(other.id) && [t.from, t.to].includes(x.who.id) && /^(?:rival|enemy|political|family)$/.test(t.type)));
    });
    expect(wrong.map(at)).toEqual([]);
  });
});

describe('what every power says of another', () => {
  /** @type {Array<{ s: any, name: string, of: string, text: string }>} */ let said = [];
  beforeAll(() => { said = births.flatMap((s) => [...powerSaysOf(s, POWER_LINES)].flatMap(([name, rows]) => rows.map((r) => ({ s, name, of: r.of, about: r.about, text: r.text })))); });
  const line = (/** @type {any} */ x) => `${x.s._seed} ${x.name} of ${x.of}: ${x.text}`;
  test('one that a crisis raised is spoken of as that, never as any small or great power is', () => {
    const general = Object.entries(POWER_LINES).flatMap(([, f]) => [...(f.rest['other.more'] || []), ...(f.rest['other.less'] || [])]).concat(Object.values(POWER_LINES.general.pairs.anyone).flat());
    // who did not know it before: the old faith was everybody's, and the creditors came with the officials' own papers (the second reading of round 1)
    const known = (/** @type {any} */ x) => x.of === 'The Old Faith' || (x.of === 'The Creditors' && x.name === 'Officials');
    const of = said.filter((x) => RAISED.test(x.of) && !known(x));
    const as = (/** @type {any} */ x) => Object.values(POWER_LINES).flatMap((f) => f.rest.raised).some((l) => x.text.startsWith(l));
    expect(said.filter((x) => RAISED.test(x.of) && known(x) && as(x)).map(line)).toEqual([]);
    expect(said.filter((x) => RAISED.test(x.of) && known(x)).length).toBeGreaterThan(5);
    expect(of.length).toBeGreaterThan(60);
    expect(of.filter((x) => general.some((l) => x.text.startsWith(l.replaceAll('{place}', x.s.tier)))).map(line)).toEqual([]);
    // every power still speaks of every other
    for (const s of births) for (const [name, rows] of powerSaysOf(s, POWER_LINES)) expect(rows.filter((r) => r.about === 'power').length, `${s._seed} ${name}`).toBe(powerSaysOf(s, POWER_LINES).size - 1);
  });
  test('two that share a member are no strangers', () => {
    const strange = /couldn't tell you (?:which|their names)|None of us could tell you their names|never met whoever signs|ever quite learned their names|to us if we happen to be standing there|really ought to know the name|introduced to us over and over|hardly see them except/;
    const share = (/** @type {any} */ x) => x.s.npcs.some((/** @type {any} */ n) => { const p = (n.memberships || []).filter((/** @type {any} */ m) => !m.veiled).map((/** @type {any} */ m) => m.power); return p.includes(x.name) && p.includes(x.of); });
    expect(said.filter((x) => strange.test(x.text) && share(x)).map(line)).toEqual([]);
  });
  test('a craft is named where a house works it', () => {
    const craft = /** @type {Array<[RegExp, RegExp]>} */ ([[/waiting for their shoes|their boots to us|doing their boots|ask for new boots/, /cobbler|craft guild/i], [/the pots they bring back/, /potter|craft guild/i],
      [/want carving on everything|a carved chair's a sin|pull up their own floors for the wood/, /carpenter|woodcarver|sawmill|cooper|craft guild/i]]);
    expect(said.filter((x) => craft.some(([says, house]) => says.test(x.text) && !x.s.institutions.some((/** @type {any} */ i) => house.test(i.name)))).map(line)).toEqual([]);
  });
  test('the graves lie behind the enemy only where the burying ground does', () => {
    const outside = (/** @type {any} */ s) => s.institutions.some((/** @type {any} */ i) => /cemetery network|charnel house/i.test(i.name)) || !s.institutions.some((/** @type {any} */ i) => /burial|graveyard/i.test(i.name));
    expect(said.filter((x) => /graves are out there/.test(x.text) && !outside(x.s)).map(line)).toEqual([]);
  });
});
