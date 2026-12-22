/** @vitest-environment node */
/**
 * tests/domain/voices/voicesPersonGrounds.test.js: A PERSON'S CARD SPEAKS ON ITS GROUNDS (N-77 point 3, N-78 point 1, N-82
 * point 1, N-95 point 2; PEOPLE VOICES 1).
 *
 * Over born towns: a person's card speaks on a ground beyond its trade (its roots, its memory); every ground a card holds
 * is a fact of the record (the debt's ends, the head, the tie, the roots); a quote of a ground was the card's own ground;
 * on a page no two person cards speak on one ground where the later card held a ground still unspoken with a line it could
 * say; one side of a tie speaks of it; missing home is said once a page at most, and only by one who came grown; the town's
 * talk is never the seat's head's or inner circle's; "I remember" only where the speaker's age reaches the event; no
 * reader's page gains a quote. THE LEAN (PEOPLE VOICES 4, N-115 point 8 (c)): where a card could speak on a ground whose
 * line names what is the town's own, most such cards do.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { OWNER_AUDIENCE, MISSING_HOME_POOL, voicePlanOf, speakerAdmits, filled, temperOf } from '../../../src/domain/voices/voicePlan.js';
import { cardAdmits } from '../../../src/domain/voices/cardWords.js';
import { factsOf } from '../../../src/domain/facts/factsOf.js';
import { declarationAdmits, declarationOf } from '../../../src/domain/facts/factVocabulary.js';
import { SAID_LINES } from '../../../src/data/voices/saidLines.js';
import { rootsOf, ageLowerOf } from '../../../src/domain/voices/roots.js';
import { CHILD_YEARS } from '../../../src/domain/voices/personGrounds.js';
import { rankIn } from '../../../src/domain/people/membership.js';
import { collectSeedFailures, expectNoSeedFailures } from '../../helpers/seedFailures.js';

const TOWNS = Object.freeze([
  ['pv-village-3', 'village', 'isolated'], ['pv-village-7', 'village', 'port'], ['pv-town-1', 'town', 'river'], ['pv-town-4', 'town', 'crossroads'],
  ['pv-town-8', 'town', 'road'], ['pv-city-2', 'city', 'port'], ['pv-city-5', 'city', 'road'], ['pv-city-9', 'city', 'crossroads'],
]);
/** @type {Array<{ seed: string, s: Record<string, any> }>} */ const born = [];
beforeAll(async () => {
  const pipe = await import('../../../src/generators/generateSettlementPipeline.js');
  const dens = await import('../../../src/domain/density/densityCreateBoundary.js');
  await dens.loadGenerationLawPayloads();
  for (const [seed, settType, route] of TOWNS) born.push({ seed, s: pipe.generateSettlementPipeline(dens.birthConfig({ settType, tradeRouteAccess: route }), null, { seed, customContent: {} }) });
}, 120_000);

/** line id → its pool */
const poolOf = new Map(Object.entries(SAID_LINES).flatMap(([pool, lines]) => /** @type {any[]} */ (lines).map((l) => [l.id, pool])));
const personQuotes = (/** @type {any} */ plan) => [...plan.quotes.values()].filter((q) => q.kind === 'person');

describe('a person\'s card on its grounds', () => {
  it('cards speak on grounds beyond their trade', () => {
    const grounds = new Set();
    for (const { s } of born) {
      const plan = voicePlanOf(s, { audience: OWNER_AUDIENCE });
      for (const q of personQuotes(plan)) {
        const card = plan.cards.find((c) => c.kind === 'person' && c.id === q.id);
        const g = card.grounds.find((x) => x.pool === poolOf.get(q.lineId));
        expect(g, `${q.lineId} on ${q.id}: the quote's pool is one of the card's grounds`).toBeTruthy();
        grounds.add(g.ground);
      }
    }
    expect([...grounds].filter((g) => g !== 'work').length, `grounds spoken: ${[...grounds]}`).toBeGreaterThan(0);
  });

  it('every ground is a fact of the record', () => {
    expectNoSeedFailures(collectSeedFailures(born, ({ seed, s }) => {
      const plan = voicePlanOf(s, { audience: OWNER_AUDIENCE });
      const seat = s.powerStructure.governingName;
      for (const card of plan.cards.filter((c) => c.kind === 'person')) {
        const npc = card.npc;
        for (const g of card.grounds) {
          const where = `${seed} ${npc.name} ${g.pool}`;
          if (g.ground === 'debt' || g.ground === 'tie') {
            const t = s.relationships.find((r) => r.id === g.tie);
            expect(t && (t.from === npc.id || t.to === npc.id), where).toBe(true);
            if (g.ground === 'debt') expect(g.pool, where).toBe(t.from === npc.id ? 'person.debt-debtor' : 'person.debt-creditor');
          }
          if (['ruler', 'favour', 'standing', 'economy', 'stress'].includes(g.ground)) {
            const r = rankIn(npc, seat);
            expect(r === 1 || r === 2, `${where}: the town's talk is not the seat's head's or inner circle's`).toBe(false);
          }
          const roots = rootsOf(s).get(npc.id);
          if (g.ground === 'roots') expect(roots && roots.kind !== 'withheld', where).toBe(true);
          if (g.pool === MISSING_HOME_POOL) expect(roots?.kind, where).toBe('came-grown');
          if (g.pool === 'person.memory-seen') {
            const ev = s.history.eventsTimeline.find((e) => g.fill.event === e.name.replace(/^The\s+/, 'the '));
            expect(/** @type {number} */ (ageLowerOf(npc.physical.age)) - ev.yearsAgo, where).toBeGreaterThanOrEqual(CHILD_YEARS);
          }
        }
      }
    }), 'every ground is a fact of the record');
  });

  it('on a page: no two cards on one ground while another stood open; one side of a tie; missing home once', () => {
    let repeats = 0; let quotes = 0;
    expectNoSeedFailures(collectSeedFailures(born, ({ seed, s }) => {
      const plan = voicePlanOf(s, { audience: OWNER_AUDIENCE });
      const seen = new Set(); const ties = new Set(); let home = 0;
      for (const q of personQuotes(plan)) {
        quotes += 1;
        const card = plan.cards.find((c) => c.kind === 'person' && c.id === q.id);
        const g = card.grounds.find((x) => x.pool === poolOf.get(q.lineId));
        if (seen.has(g.ground)) {
          repeats += 1;
          // the rule: a card speaks on a ground already spoken on only where none of its own grounds holding lines stood
          // unspoken (its trade's pools set aside: their card words and needs may refuse every line)
          const open = card.grounds.filter((x) => x.ground !== 'work' && !seen.has(x.ground) && (SAID_LINES[x.pool] || []).length);
          expect(open.map((x) => x.pool), `${seed} ${q.id}: spoke on ${g.ground} again while these stood unspoken`).toEqual([]);
        }
        seen.add(g.ground);
        if (g.tie) { expect(ties.has(g.tie), `${seed}: ${g.tie} spoken of twice`).toBe(false); ties.add(g.tie); }
        if (g.pool === MISSING_HOME_POOL) home += 1;
      }
      expect(home, `${seed}: missing home`).toBeLessThanOrEqual(1);
    }), 'no two cards on one ground while another stood open');
    expect(quotes).toBeGreaterThan(8);
    // a repeat stands only where the card had no other ground with a free line: rare across the set
    expect(repeats / quotes, `${repeats} of ${quotes}`).toBeLessThan(0.2);
  });

  // THE LEAN (PEOPLE VOICES 4, N-115 point 8 (c)): a line NAMES what is the town's own where its version carries a slot the
  // town fills (a person, a power or the seat, the ruler, an event, a good, a crisis). Of the person quotes on a ground the
  // lean governs (the place and the hearth go before it) whose card held a free line that names, most name. Without the
  // lean a third do (the eight towns: 4 of 12); with it, the weight's share and more.
  it('the lean: a card that could speak on what is the town\'s own mostly does', () => {
    const SLOT = /\{\w+\}/;
    const lineOf = new Map(Object.values(SAID_LINES).flatMap((lines) => /** @type {any[]} */ (lines).map((l) => [l.id, l])));
    let could = 0; let named = 0;
    for (const { s } of born) {
      const plan = voicePlanOf(s, { audience: OWNER_AUDIENCE });
      const facts = factsOf(s);
      const printed = new Set([...plan.quotes.values()].map((q) => q.lineId));
      for (const q of personQuotes(plan)) {
        const card = plan.cards.find((c) => c.kind === 'person' && c.id === q.id);
        const g = card.grounds.find((/** @type {any} */ x) => x.pool === poolOf.get(q.lineId));
        if (['likes', 'dislikes', 'hearth'].includes(g.ground)) continue;
        const npc = card.npc; const temper = temperOf(npc);
        const free = card.grounds.some((/** @type {any} */ src) => (SAID_LINES[src.pool] || []).some((/** @type {any} */ l) => {
          const v = l.versions[temper];
          if (!SLOT.test(v.text) || l.ineligible || v.ineligible || (l.id !== q.lineId && printed.has(l.id))) return false;
          if (!speakerAdmits(l.speaker || [], npc, card, plan.cards.context, true) || !cardAdmits(v, card)) return false;
          const text = filled(v.text, { ...card.fill, ...src.fill });
          return text !== null && declarationAdmits(declarationOf({ id: l.id, text, needs: v.needs || [], excludes: v.excludes || [], crisis: v.crisis || [] }), facts).admitted;
        }));
        if (!free) continue;
        could += 1;
        if (SLOT.test(lineOf.get(q.lineId).versions[temper].text)) named += 1;
      }
    }
    expect(could).toBeGreaterThan(10);
    expect(named / could, `${named} of ${could} name what is the town's own`).toBeGreaterThanOrEqual(0.75);
  });

  it('no reader\'s page gains a quote', () => {
    for (const { s } of born) for (const audience of ['reader', 'player', undefined]) expect(voicePlanOf(s, { audience }).quotes.size).toBe(0);
  });
});
