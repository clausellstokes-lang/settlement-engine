/** @vitest-environment node */
/**
 * tests/domain/voices/voicesWhisper.test.js: THE WHISPER ON A CARD (RUMORS 1, unit 4; N-107 point 2 (e), N-108 point 1 (a)
 * and point 2 (f)).
 *
 * Over born towns: a whisper is one of the town's own rumors in one person's mouth (a dead wrong one, worded as a
 * suspicion, or true talk of an open bond between two others), so the cards and the tab agree; its speaker is never the
 * one named and has a reason the record gives (a cold tie to one named, a power cold to theirs, or the rumor's own place
 * is the speaker's house); THE BAR HOLDS THE TOP ALONE: the seat's head and the first of each power of the seat hold none
 * (one plant); it is the rarest ground; a suspicion's quote carries the maker's note, the tab's own "what is so", and true
 * talk of a bond carries none; no reader's page gains a quote.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { collectSeedFailures, expectNoSeedFailures } from '../../helpers/seedFailures.js';
import { OWNER_AUDIENCE, voicePlanOf } from '../../../src/domain/voices/voicePlan.js';
import { whisperGroundOf } from '../../../src/domain/rumors/whisper.js';
import { townRumorsOf, rumorFactsOf } from '../../../src/domain/rumors/townRumors.js';
import { townRumorWordsOf } from '../../../src/domain/rumors/rumorWords.js';
import { firstRankMembershipOf, powerOrderOf } from '../../../src/domain/people/membership.js';
import { cardHouseOf } from '../../../src/domain/people/cardPowers.js';

const TIERS = Object.freeze(['village', 'town', 'city', 'metropolis']);
/** @type {Array<{ seed: string, s: Record<string, any> }>} */ const born = [];
beforeAll(async () => {
  const pipe = await import('../../../src/generators/generateSettlementPipeline.js');
  const dens = await import('../../../src/domain/density/densityCreateBoundary.js');
  await dens.loadGenerationLawPayloads();
  for (const tier of TIERS) {
    for (let i = 0; i < 3; i += 1) {
      const seed = `wh-${tier}-${i}`;
      born.push({ seed, s: pipe.generateSettlementPipeline(dens.birthConfig({ settType: tier }), null, { seed, customContent: {} }) });
    }
  }
  // a birth whose page quotes a whisper (measured: one person quote in about a hundred is a whisper)
  born.push({ seed: 'hxd-town-6', s: pipe.generateSettlementPipeline(dens.birthConfig({ settType: 'town' }), null, { seed: 'hxd-town-6', customContent: {} }) });
}, 240_000);

const COLD_TIES = ['rival', 'enemy', 'political'];
const COLD_POWERS = ['competitive', 'tense', 'hostile', 'rival'];

describe('the whisper on a card', () => {
  it('a whisper is one of the town\'s rumors, never of its speaker, with a reason the record gives', () => {
    let seen = 0;
    expectNoSeedFailures(collectSeedFailures(born, ({ seed, s }) => {
      const set = new Map(townRumorsOf(s).map((r) => [r.id, r]));
      const order = powerOrderOf(s);
      for (const npc of s.npcs) {
        const w = whisperGroundOf(s, npc);
        if (!w) continue;
        seen += 1;
        const r = /** @type {any} */ (set.get(w.rumor));
        const where = `${seed} ${npc.id} ${w.rumor}`;
        expect(r, where).toBeTruthy();
        expect(r.kind === 'false' || r.matter === 'bond', where).toBe(true);
        const named = r.kind === 'false' ? [r.target] : [r.person, r.other];
        expect(named, where).not.toContain(npc.id); // anchored: named is the rumor's own people, built on the line above from the rumor asserted present
        const mine = firstRankMembershipOf(npc, order)?.power;
        const cold = named.some((id) => s.relationships.some((t) => COLD_TIES.includes(t.type) && ((t.from === npc.id && t.to === id) || (t.to === npc.id && t.from === id))))
          || named.some((id) => {
            const theirs = firstRankMembershipOf(s.npcs.find((n) => n.id === id), order)?.power;
            return !!mine && !!theirs && s.powerStructure.factionRelationships.some((x) => COLD_POWERS.includes(x.type) && x.pair.includes(mine) && x.pair.includes(theirs) && mine !== theirs);
          })
          || (!!r.place && r.place.name === cardHouseOf(npc));
        expect(cold, `${where}: the speaker's reason`).toBe(true);
      }
    }), 'every born town');
    expect(seen).toBeGreaterThan(0);
  });

  it('THE BAR HOLDS THE TOP ALONE: the seat\'s head and the first of each power of the seat hold no whisper', () => {
    let heads = 0;
    expectNoSeedFailures(collectSeedFailures(born, ({ seed, s }) => {
      for (const id of rumorFactsOf(s).seatHeads) {
        heads += 1;
        expect(whisperGroundOf(s, s.npcs.find((n) => n.id === id)), `${seed} ${id}`).toBeNull();
      }
    }), 'every born town');
    expect(heads).toBeGreaterThan(0);
  });

  it('the whisper is the rarest ground: about one person card in twelve holds it', () => {
    let cards = 0;
    let whispers = 0;
    for (const { s } of born) {
      for (const card of voicePlanOf(s, { audience: OWNER_AUDIENCE }).cards.filter((c) => c.kind === 'person')) {
        cards += 1;
        if (card.grounds.some((g) => g.ground === 'whisper')) whispers += 1;
      }
    }
    expect(whispers / cards, `${whispers} of ${cards}`).toBeGreaterThan(1 / 24);
    expect(whispers / cards, `${whispers} of ${cards}`).toBeLessThan(1 / 6);
  });

  it('a suspicion\'s quote carries the tab\'s own "what is so" for the maker; true talk of a bond carries none', () => {
    let quoted = 0;
    expectNoSeedFailures(collectSeedFailures(born, ({ seed, s }) => {
      const plan = voicePlanOf(s, { audience: OWNER_AUDIENCE });
      const words = new Map(townRumorWordsOf(s).map((w) => [w.id, w]));
      const rumors = new Map(townRumorsOf(s).map((r) => [r.id, r]));
      for (const q of [...plan.quotes.values()].filter((x) => x.kind === 'person' && /^SAID\.person\.whisper-/.test(x.lineId))) {
        quoted += 1;
        const card = plan.cards.find((c) => c.kind === 'person' && c.id === q.id);
        const g = card.grounds.find((x) => x.ground === 'whisper');
        const r = /** @type {any} */ (rumors.get(g.rumor));
        if (r.kind === 'false') expect(`In truth, ${q.liar?.inTruth}.`, `${seed} ${q.id}`).toBe(`In truth, ${String(words.get(r.id)?.so).charAt(0).toLowerCase()}${String(words.get(r.id)?.so).slice(1)}`);
        else expect(q.liar, `${seed} ${q.id}`).toBeNull();
      }
    }), 'every born town');
    expect(quoted).toBeGreaterThan(0);
  });

  it('no reader\'s page gains a quote', () => {
    expectNoSeedFailures(collectSeedFailures(born, ({ seed, s }) => {
      expect(voicePlanOf(s, { audience: 'player' }).quotes.size, seed).toBe(0);
    }), 'every born town');
  });
});
