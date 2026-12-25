/**
 * foundingSeeds.probe.test.js — R-2 CLAIMS-PARITY: each seed's synopsis proven.
 *
 * The editorial promise made testable. Every `receipts` line in the registry maps
 * to an assertion here: the seed is GENERATED (same seed + config ⇒ same world) and
 * the claimed dramatic elements are asserted present. If the generator drifts and a
 * claim no longer holds, THIS reds — the synopsis can never out-run what the engine
 * actually forges (the owner's claims-parity law).
 */
import { beforeAll, describe, it, expect } from 'vitest';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { archetypePatch, ARCHETYPES } from '../../src/components/generate/characterPresets.js';
import { FOUNDING_SEEDS, foundingSeedById } from '../../src/data/foundingSeeds.js';

beforeAll(async () => { await loadGenerationLawPayloads(); });

/** Forge the settlement exactly as the store's basic forge does: a birth, under today's law (randomSliderMode on). */
function forge(entry) {
  const cfg = { ...DEFAULT_CONFIG, settType: entry.settType, ...archetypePatch(entry.archetype), _randomizePriorities: true };
  return generateSettlementPipeline(birthConfig(cfg), null, { seed: entry.seed, customContent: {} });
}
const eventsOf = (t) => (Array.isArray(t.history?.historicalEvents) ? t.history.historicalEvents : []);
const goalsOf = (t) => (Array.isArray(t.npcs) ? t.npcs : []).filter((n) => n?.goal?.short).map((n) => n.goal.short);
const legitOf = (t) => t.powerStructure?.publicLegitimacy || {};
const instNamesOf = (t) => (Array.isArray(t.institutions) ? t.institutions : []).map((i) => i?.name || '');

describe('every founding seed forges deterministically', () => {
  for (const entry of FOUNDING_SEEDS) {
    it(`${entry.id} (${entry.seed}) is deterministic and valid`, () => {
      expect(archetypePatch(entry.archetype)).toBeTruthy();
      expect(ARCHETYPES.some((a) => a.key === entry.archetype)).toBe(true);
      const a = forge(entry);
      const b = forge(entry);
      expect(a.name).toBe(b.name);
      expect(a.population).toBe(b.population);
      expect(JSON.stringify(a.history)).toBe(JSON.stringify(b.history));
      expect(typeof a.name).toBe('string');
      expect(a.name.length).toBeGreaterThan(0);
    });
  }
});

describe('claims-parity — each synopsis is proven by the forged world', () => {
  it('THE CROWN THAT WILL NOT HOLD — a brewing coup in a legitimacy crisis', () => {
    const t = forge(foundingSeedById('the-contested-crown'));
    const legit = legitOf(t);
    // Receipt 1: Legitimacy Crisis, governance fractured.
    expect(legit.label).toBe('Legitimacy Crisis');
    expect(legit.governanceFractured).toBe(true);
    // Receipt 2: plague at its onset.
    const stressTypes = (Array.isArray(t.stress) ? t.stress : [t.stress]).filter(Boolean).map((e) => e.type);
    expect(stressTypes).toContain('plague_onset');
    // THE SPECIFICS THE SYNOPSIS QUOTES, re-pinned 2026-12-22 (the chair's yes, 21:25 UTC) to crown-3 as the site forges it
    // under the seat law 3. "The harvests come in short": the food record reads short (past Secure).
    expect(['Pressured', 'Import-Dependent', 'Deficit', 'Deficit — Active Famine']).toContain(t.economicState?.foodSecurity?.label);
    // RE-PINNED 2026-12-23: since 81215189b0 (R126, R128 to R132) the plague's houses lend their backing to Religion, and the
    // artisans hold crown-3's seat. "The artisans hold the seat, and every master has a vote in the Guild Assembly."
    expect(t.powerStructure?.government).toBe('Guild Assembly');
    expect(t.powerStructure?.seat?.desc).toMatch(/^Every master of every craft has a vote/);
    expect(governingOf(t)?.faction).toBe('Artisans');
    // Receipt 3: "Religion outweighs it", and the dean heads Religion.
    expect(religionOf(t)?.power).toBeGreaterThan(governingOf(t)?.power);
    expect(deanOf(t)?.role).toBe('the dean');
  });

  it('THE MILL THAT OUTLIVED ITS WARS — a scarred survivor', () => {
    const t = forge(foundingSeedById('the-enduring-mill'));
    // RE-CHOSEN 2026-12-23 (RUN 24; the forge's figures set for the opening, SAMPLE CURES S1 to S18 and the six commits of the
    // tuning): besi-1 -> besi-1242, the lowest besi- seed that proves the five receipts, each word for word. The synopsis
    // names five of these six, in this order, each of the first rank or worse, and nothing after the occupation it closes on.
    expect(eventsOf(t).filter((e) => ['major', 'catastrophic'].includes(e.severity)).sort((a, b) => b.yearsAgo - a.yearsAgo).map((e) => e.name))
      .toEqual(['The Great Fire', 'The Plague Years', 'The Siege', 'The Debt Crisis', 'The Flood', 'The Occupation']);
    expect(Math.min(...eventsOf(t).map((e) => e.yearsAgo)), 'the occupation is within the last generation').toBe(18);
    expect(eventsOf(t).find((e) => e.name === 'The Occupation')?.yearsAgo, 'and it is the last of them').toBe(18);
    // Receipt 1: five or more MAJOR upheavals.
    expect(eventsOf(t).filter((e) => e.severity === 'major').length).toBeGreaterThanOrEqual(5);
    // Receipt 2: a major siege in its history.
    expect(eventsOf(t).some((e) => /siege/i.test(e.name) && e.severity === 'major')).toBe(true);
    // Receipt 3: it developed around an important river ford.
    //
    // RE-VERIFIED 2026-11-14 (R2-CODE-A-5, the chair's ruling on the History tab's Origin row: the draw reads
    // the record). The old receipt's row, "grew from a single logging operation whose owner refused to leave when
    // the contract ended", was a commodity hook dealt because the lead export "Sacred wood" scans as timber; this
    // town has no timber near (river fish, river clay, an ancient grove, a stone quarry, foraging), so the row is
    // refused and resolves draw-free to the next admitted one, "developed around an important river ford": true of
    // a riverside town on a river route. The synopsis and the receipt are re-verified to the forged world; every
    // other receipt is unchanged. (The notes below are the earlier re-verifications, for the record.)
    //
    // RE-VERIFIED 2026-09-30 (the urban band, ODQ §934.86). Same mechanism as the note below:
    // the founding reason is one draw from a pool the settlement's exports widen, and the
    // urban band gave this town new trades and so new exports, so the SAME draw now lands on
    // "grew from a single logging operation whose owner refused to leave when the contract
    // ended". Every other receipt is byte-identical: the six major upheavals (economic rift
    // to the siege 25 years ago), the mills (governance re-verified to 'Tolerated' 2026-10-01, below), and a riverside town on a river route,
    // so "this river town" still holds. The seed is kept and the founding clause re-verified, in
    // the synopsis and here. No besi- seed in 0-2999 forges all five original receipts.
    //
    // (The 2026-07-26 note, for the record:)
    // RE-VERIFIED 2026-07-26 (generation remediation). This receipt previously read
    // "founded on mill rights granted by an absent lord" and matched /mill/. The
    // founding reason moved, and the cause is UPSTREAM of the narrative lane:
    // the economy now derives its exports from availableNativeResourceKeys(config)
    // — the condition-filtered native roster (docs/GENERATION_CONTRACTS.md,
    // "Resource truth") — instead of the full display roster. This seed's
    // river_clay seam is depleted, so "Pottery and ceramics" no longer leads its
    // primaryExports; "River fish" does. deriveTradeCommodity therefore resolves
    // 'fish' where it resolved null at the committed base, which appends the
    // commodity founding hooks in genArrivalDetail and widens the reason pool from
    // 6 to 8 — so the SAME rng draw lands on a different, terrain-coherent hook.
    // Everything else this seed forges (name, population, every historical event,
    // foundedBy, initialChallenge, overcoming, legitimacy) is byte-identical to the
    // committed base, which is why only this one assertion moved. The new reason is
    // the truer one: the old roster's lead export came from an exhausted seam.
    expect(/developed around an important river ford/i.test(t.history?.founding?.reason || '')).toBe(true);
    // Receipt 4: the mills the title names are still standing. Added with the
    // re-verification above so the seed's title and synopsis keep a proven anchor
    // once the founding clause stopped carrying one (the claims-parity law).
    expect(instNamesOf(t).some((n) => /mill/i.test(n))).toBe(true);
    // Receipt 5: governance its people tolerate today. RE-VERIFIED 2026-10-01: the urban band's
    // final source moved besi-1's legitimacy from 'Approved' to 'Tolerated'; every other receipt
    // still holds, so the claim was re-verified to the forged world (synopsis line and receipt
    // with it) rather than the seed re-chosen.
    expect(legitOf(t).label).toBe('Tolerated');
  });

  it('THE ROT BENEATH THE ORE — contested authority, a recent uprising, criminal arrangements', () => {
    const t = forge(foundingSeedById('the-rot-beneath-the-ore'));
    // Receipt 1: contested legitimacy.
    expect(legitOf(t).label).toBe('Contested');
    // Receipt 2: an uprising of the first rank within the last fifteen years.
    expect(eventsOf(t).some((e) => /uprising/i.test(e.name) && e.severity === 'major' && e.yearsAgo <= 15)).toBe(true);
    // Receipt 3: figures in the town answer in secret to its criminal houses (the hidden allegiance, car 1's field).
    // RE-WORDED 2026-11-09 by the owner's word ("Yes", ~03:5x UTC, relayed by the chair) under the chair's ruling on
    // ALLEGIANCE-CAR2's STOP (claims-parity: a receipt says what the seed holds): the old receipt read npcStructure's
    // corruption-condition goals, which printed while the strengths-only classifier called the hall 'corrupted'; the
    // state is DERIVED from the hall's agents now (A6), and mini-3's ruling three hold no allegiance (its hall reads
    // 'equilibrium', the climate's). Scanned mini-0..2999: no seed holds Contested + a major uprising + an agent in the
    // ruling three, so the seed is kept and the receipt says what it holds: cards that carry an allegiance.
    expect((Array.isArray(t.npcs) ? t.npcs : []).filter((n) => n?.allegiance && typeof n.allegiance === 'object' && n.allegiance.house).length,
      'figures (plural) in the town answer in secret to its criminal houses').toBeGreaterThanOrEqual(2);
  });
});

// ── LINK CLAIMS (LANDING-7 G3, the chair's ruling R-G3, 2026-11-06) ─────────────────────────────────────────
// A synopsis may join two facts with a causal word ONLY where the forged record holds the link: a record field
// that names one fact as the cause, trigger, consequence or reason of the other. The links are DATA beside the
// claims (`links` on the registry entry: cause fact, effect fact, the record field, the synopsis words that
// state it); each row is proven here by the forged world, like the facts. A row names a field from LINK_FIELDS
// below, and each field proves exactly one (cause → effect) pair, so a row cannot borrow another link's proof.

// The dean: Religion's rank-1 face, whose STRUCTURAL ROW is a power's head under fractured governance, in the faith's own words
// for that place (npcStructure.js).
const deanOf = (t) => (Array.isArray(t.npcs) ? t.npcs : []).find((n) => (n?.memberships || []).some((m) => m.power === 'Religion' && m.rank === 1)
  && n?.settlementCondition === 'governance_fractured' && n?.structuralRank === 'head'
  && /Leads the faith, which more and more people ask to judge in place of the seat\./.test(n?.structuralPosition || ''));
const governingOf = (t) => (t.powerStructure?.factions || []).find((f) => f.isGoverning);
const religionOf = (t) => (t.powerStructure?.factions || []).find((f) => f.faction === 'Religion');
/** The showcase story's five facts, each a predicate on the forged world (the same truths the claims above pin). */
const FACTS = {
  'poor harvests': (t) => ['Pressured', 'Import-Dependent', 'Deficit', 'Deficit — Active Famine'].includes(t.economicState?.foodSecurity?.label),
  plague: (t) => (Array.isArray(t.stress) ? t.stress : [t.stress]).filter(Boolean).some((e) => e.type === 'plague_onset'),
  'title unhonoured': (t) => legitOf(t).label === 'Legitimacy Crisis' && legitOf(t).governanceFractured === true
    && t.powerStructure?.government === 'Guild Assembly' && governingOf(t)?.faction === 'Artisans',
  'religion outweighs': (t) => (religionOf(t)?.power ?? -1) > (governingOf(t)?.power ?? Infinity),
  'dean placed': (t) => Boolean(deanOf(t)),
};

/**
 * The record fields that can hold a link, each proving ONE (cause → effect) pair on the forged world. A field
 * whose `holds` answers false is a link the town does not have; a synopsis row citing it reds.
 */
const LINK_FIELDS = {
  // foodBalance's plague branch cuts local production (×0.75) and writes the stress's consequence for food.
  'economicViability.issues[stress_consequence]': { cause: 'plague', effect: 'poor harvests',
    holds: (t) => (t.economicViability?.issues || []).some((i) => i?.type === 'stress_consequence'
      && i?.category === 'Food Supply' && /^The sickness has reached those who work the fields\. The harvest will be short,/.test(i?.message || '')) }, // re-keyed with the note's rewrite (W1 ECO second seat, 2026-11-07); re-keyed again (R2-CODE-A-3, round three #1312): the onset's note reads the record's food source, and this world's is its fields
  // computePublicLegitimacy's safety term reads the safety label, whose strain is the plague's own.
  'powerStructure.publicLegitimacy.breakdown.safety': { cause: 'plague', effect: 'title unhonoured',
    holds: (t) => (legitOf(t).breakdown?.safety ?? 0) < 0
      && /Plague Conditions/.test(t.economicState?.safetyProfile?.safetyLabel || '') },
  // computePublicLegitimacy's food term reads the food label.
  'powerStructure.publicLegitimacy.breakdown.food': { cause: 'poor harvests', effect: 'title unhonoured',
    holds: (t) => (legitOf(t).breakdown?.food ?? 0) < 0 },
  // npcStructure: the dean's place is the template of the settlement condition the record stamps on them.
  'npcs[].settlementCondition': { cause: 'title unhonoured', effect: 'dean placed',
    holds: (t) => deanOf(t)?.settlementCondition === 'governance_fractured' },
  // npcStructure: the dean's standing, `head` (rank 1 of their first-rank power).
  'npcs[].structuralRank': { cause: 'religion outweighs', effect: 'dean placed',
    holds: (t) => deanOf(t)?.structuralRank === 'head' },
  // The stressor's own trace: would hold "harvests → plague" if a cause named the food record. resolveStress runs
  // before the economy, so its causes name tier, threat and the stress generator.
  'simulationTrace[stressor.plague_onset].causes': { cause: 'poor harvests', effect: 'plague',
    holds: (t) => (Array.isArray(t.simulationTrace) ? t.simulationTrace : Object.values(t.simulationTrace || {}))
      .filter((e) => e?.targetId === 'stressor.plague_onset')
      .some((e) => (e.causes || []).some((c) => /food|harvest|grain/i.test(`${c?.source} ${c?.effect || ''}`))) },
};

/** Words that make a causal or sequential claim; in a synopsis with links each must sit inside a link's words. */
const CAUSAL_WORDS = /\b(because|so|which|therefore|thus|since|hence|and now|newly|followed|between|lifted|handed)\b/gi;

describe('link claims — each connective in the synopsis is a link the forged record holds', () => {
  const entry = foundingSeedById('the-contested-crown');
  let world = null;
  const forged = () => (world ??= forge(entry));
  const links = Array.isArray(entry.links) ? entry.links : [];

  it('the entry declares its links', () => {
    expect(links.length).toBeGreaterThan(0);
  });

  for (const fact of Object.keys(FACTS)) {
    it(`fact: ${fact}`, () => {
      expect(FACTS[fact](forged())).toBe(true);
    });
  }

  for (const link of links) {
    it(`link: ${link.cause} → ${link.effect} (${link.field})`, () => {
      const t = forged();
      expect(entry.synopsis).toContain(link.words);
      expect(FACTS[link.cause]?.(t)).toBe(true);
      expect(FACTS[link.effect]?.(t)).toBe(true);
      const field = LINK_FIELDS[link.field];
      expect(field, `no record field "${link.field}"`).toBeTruthy();
      expect([field.cause, field.effect]).toEqual([link.cause, link.effect]);
      expect(field.holds(t), `the record does not hold ${link.cause} → ${link.effect}`).toBe(true);
    });
  }

  it('every causal word in the synopsis sits inside a declared link', () => {
    const spans = links.map((l) => [entry.synopsis.indexOf(l.words), entry.synopsis.indexOf(l.words) + l.words.length]);
    const loose = [...entry.synopsis.matchAll(CAUSAL_WORDS)]
      .filter((m) => !spans.some(([a, b]) => a >= 0 && m.index >= a && m.index < b))
      .map((m) => m[0]);
    expect(loose).toEqual([]);
  });
});
