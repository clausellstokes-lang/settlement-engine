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
import { OWNER_AUDIENCE, voicePlanOf } from '../../../src/domain/voices/voicePlan.js';
import { whisperGroundOf } from '../../../src/domain/rumors/whisper.js';
import { townRumorsOf, rumorFactsOf } from '../../../src/domain/rumors/townRumors.js';
import { townRumorWordsOf } from '../../../src/domain/rumors/rumorWords.js';
import { firstRankMembershipOf, powerOrderOf } from '../../../src/domain/people/membership.js';
import { cardHouseOf } from '../../../src/domain/people/cardPowers.js';
import { spokenNameOf } from '../../../src/domain/voices/personGrounds.js';
import { collectSeedFailures, expectNoSeedFailures } from '../../helpers/seedFailures.js';

const TIERS = Object.freeze(['village', 'town', 'city', 'metropolis']);
/** @type {Array<{ seed: string, s: Record<string, any> }>} */ const born = [];
beforeAll(async () => {
  const pipe = await import('../../../src/generators/generateSettlementPipeline.js');
  const dens = await import('../../../src/domain/density/densityCreateBoundary.js');
  await dens.loadGenerationLawPayloads();
  // THE FIELD: eighteen a tier (RUMORS REDESIGN 4, signed by T-20 point 2 (b)): the smallest of the case's own widening fields
  // on which the whisper's rate holds its floor with three deviations of its count to spare, on the rumors dealt through the
  // one door (it was three a tier)
  for (const tier of TIERS) {
    for (let i = 0; i < 18; i += 1) {
      const seed = `wh-${tier}-${i}`;
      born.push({ seed, s: pipe.generateSettlementPipeline(dens.birthConfig({ settType: tier }), null, { seed, customContent: {} }) });
    }
  }
  // a birth whose page quotes a whisper (measured: one person quote in about a hundred is a whisper; re-aimed from
  // hxd-town-6 by RUMORS REDESIGN 1, whose dead wrong matters moved, to hxd-town-34; by RUMORS REDESIGN 3, whose rumors
  // were dealt on the stored seed, to hxd-town-4; and by RUMORS REDESIGN 4, whose rumors are dealt through the one door:
  // hxd-town-34 is the first of hxd-town-0 on to quote one)
  // RE-AIMED 2026-12-22 (the grid's law): of hxd-town-0 on, 112 is the first to quote one, a dead wrong debt whose maker's line opens
  // with the one named, and 131 the next; they stand for hxd-town-34 and wd-town-1303
  // RE-AIMED 2026-12-23 (81215189b0, R126: most places have one NPC more, so the rumours are dealt among others): of hxd-town-0 on, 163 is the
  // first to quote one, a true bond, and 348 the first dead wrong debt whose maker's line opens with the one named; they stand for 131 and 112
  // RE-AIMED 2026-12-23 (the tuning, 3d53e4737e to d4c98b156a): neither quotes a whisper now, and of hxd-town-0 to -806 none quotes a true bond or a wrong debt; of the
  // twelve hundred dp births of a village and up, dp-town-120 (the site's own defaults, its priorities rolled) quotes a true bond, and dp-city-88 is the first
  // to quote a dead wrong debt whose maker's line opens with the one named; they stand for hxd-town-163 and -348
  const { DEFAULT_CONFIG } = await import('../../../src/store/configSlice.js');
  born.push({ seed: 'dp-town-120', s: pipe.generateSettlementPipeline(dens.birthConfig({ ...DEFAULT_CONFIG, settType: 'town', _randomizePriorities: true }), null, { seed: 'dp-town-120', customContent: {} }) });
  // a birth whose page quotes a whisper of a dead wrong debt, whose maker's line opens with the one named (RUMORS REDESIGN
  // 2: measured, the first of wd-<tier>-0 to -284 to quote one; RUMORS REDESIGN 3, the rumors dealt on the stored seed:
  // wd-town-936, the first of wd-town-0 to -1199; RUMORS REDESIGN 4, the rumors dealt through the one door: wd-town-1303,
  // the first of wd-town-0 on)
  born.push({ seed: 'dp-city-88', s: pipe.generateSettlementPipeline(dens.birthConfig({ settType: 'city' }), null, { seed: 'dp-city-88', customContent: {} }) });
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
    }), 'every whisper has a reason the record gives');
    expect(seen).toBeGreaterThan(0);
  });

  it('THE BAR HOLDS THE TOP ALONE: the seat\'s head and the first of each power of the seat hold no whisper', () => {
    let heads = 0;
    expectNoSeedFailures(collectSeedFailures(born, ({ seed, s }) => {
      for (const id of rumorFactsOf(s).seatHeads) {
        heads += 1;
        expect(whisperGroundOf(s, s.npcs.find((n) => n.id === id)), `${seed} ${id}`).toBeNull();
      }
    }), 'the seat\u0027s head and the first of each power hold no whisper');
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
        // the note opens lower-case, but a line that opens with the one named keeps the name as it is spoken (RUMORS
        // REDESIGN 2: "{target} owes nobody.")
        const so = String(words.get(r.id)?.so);
        const keep = so.startsWith(spokenNameOf(s.npcs.find((n) => n.id === r.target)));
        if (r.kind === 'false') expect(`In truth, ${q.liar?.inTruth}.`, `${seed} ${q.id}`).toBe(`In truth, ${keep ? so.charAt(0) : so.charAt(0).toLowerCase()}${so.slice(1)}`);
        else expect(q.liar, `${seed} ${q.id}`).toBeNull();
      }
    }), 'a suspicion carries what is so, true talk of a bond none');
    expect(quoted).toBeGreaterThan(0);
  });

  it('no reader\'s page gains a quote', () => {
    expectNoSeedFailures(collectSeedFailures(born, ({ seed, s }) => {
      expect(voicePlanOf(s, { audience: 'player' }).quotes.size, seed).toBe(0);
    }), 'no reader\u0027s page gains a quote');
  });
});
