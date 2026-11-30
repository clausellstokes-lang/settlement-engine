/**
 * tests/domain/playersTrustGrade.test.js — POINT 128 U2 (PAGE-TRUTH, 2026-11-30): THE PLAYERS' TRUST GRADE ANSWERS FROM
 * WHAT THE PLAYERS' PAGE SHOWS.
 *
 * THE DEFECT (COLD-READ PILOT 2, SIZING.md (d), CONFIRMED on 900 + 900 births at b340f50a0). `causalState.js ::
 * deriveSocialTrust` takes -4 ("No one here stands out as a leader people look to.") when no NPC profile ranks
 * 'dominant'. The rank is the card's `structuralRank`, which `publicSafe.js :: NPC_PUBLIC_KEYS` keeps off the players'
 * record, so EVERY players' record took the -4 (C 100.0%, V 100.0%) and the owner's never did, while the same players'
 * page names the leader ("Standing first of Elder Council", "The seat Li Li"). The printed grade moved wherever the -4
 * crossed a band edge: C 49.2%, V 28.1% of towns.
 *
 * THE CURE, AND WHAT IT MAY NOT DO. The rank is read where the record carries it; on a card that carries none (the
 * players' record) it is read from the standing the card SHOWS, its own memberships (`people/membership.js ::
 * structuralStandingOf`, the standing the generator writes `structuralRank` from: rank 1 = head = 'dominant'). The veil
 * is NOT widened: `structuralRank` stays off the public keys, and a card whose house is veiled shows no membership, so it
 * leads nothing on the players' page and the -4 stands there (the surveyor sees no leader).
 *
 * THE MUTANT: the fallback taken out (the rank read from `structuralRank` alone) reds the first case.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { toPublicSafe, NPC_PUBLIC_KEYS } from '../../src/domain/display/publicSafe.js';
import { projectShareVeil, writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { deriveSystemVariable } from '../../src/domain/causalState.js';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';

/** Born as SAMENESS-MEASURE births a C row (the size alone), the corpus the defect was sized on. */
const born = (size, seed) => generateSettlementPipeline(birthConfig({ settType: size }), null, { seed, customContent: {} });
/** The players' record, as the party link reads it: the public projection, then the DEFAULT veil (gallery.js :: sanitizeDossier). */
const playersRecordOf = (town) => projectShareVeil(toPublicSafe(town), writeShareVeil(null, []));
const trust = (rec) => /** @type {{ score: number, band: string, contributors: Array<{ source: string, effect: string, delta: number }> }} */ (deriveSystemVariable('social_trust', rec));
const noLeader = (v) => v.contributors.filter((c) => c.source === 'npcs' && c.effect === 'no_dominant');
const showsAHead = (rec) => (rec.npcs || []).some((n) => Array.isArray(n?.memberships) && n.memberships.some((m) => m && m.rank === 1));

beforeAll(async () => { await loadGenerationLawPayloads(); });

describe('POINT 128 U2: the players\' trust grade reads the leader the players\' page shows', () => {
  // The pilot's own town: owner "Social trust Adequate", players "Social trust Strained" at b340f50a0.
  it('C dp-town-102: the players\' record shows a head, so it takes no "No one here stands out" and grades as the owner\'s', () => {
    const town = born('town', 'dp-town-102');
    const players = playersRecordOf(town);
    // PRECONDITIONS: the rank never reaches the players' record (the veil is not widened), and the head is shown.
    expectAbsentWithAnchor(NPC_PUBLIC_KEYS, 'structuralRank', 'title', 'the card\'s public keys: its title travels, its rank never');
    expect((players.npcs || []).some((n) => n && 'structuralRank' in n)).toBe(false);
    expect(showsAHead(players)).toBe(true);
    // THE OWNER'S GRADE: no -4, as on every owner's record.
    expect(noLeader(trust(town))).toEqual([]);
    // THE PLAYERS' GRADE: no -4 either, and the same score and band.
    expect(noLeader(trust(players))).toEqual([]);
    expect({ score: trust(players).score, band: trust(players).band }).toEqual({ score: trust(town).score, band: trust(town).band });
  });

  it('a card whose house the page does not show leads nothing there: the -4 stands (the veil is never widened)', () => {
    const players = playersRecordOf(born('town', 'dp-town-102'));
    // As a veiled house leaves a card: no memberships on any card. The record shows no head, so the surveyor sees none.
    const veiled = { ...players, npcs: (players.npcs || []).map((n) => { const { memberships: _m, ...rest } = n; return rest; }) };
    expect(showsAHead(veiled)).toBe(false);
    expect(noLeader(trust(veiled))).toHaveLength(1);
  });

  it('where the record carries the rank, the rank governs: a ranked card is never re-read from its memberships', () => {
    const town = born('village', 'dp-village-0');
    // The owner's record with every card's rank set to a non-leading standing, memberships untouched.
    const unranked = { ...town, npcs: (town.npcs || []).map((n) => ({ ...n, structuralRank: 'member' })) };
    expect(showsAHead(unranked)).toBe(true);
    expect(noLeader(trust(unranked))).toHaveLength(1);
  });
});
