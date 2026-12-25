/**
 * tests/copy/livingWorldClaim.test.js — P10 of the sixteenth chair's site defects
 * (section C): the words that sell a living realm say what the code does.
 *
 * THE MECHANISM (read in source, 2026-12-06): nothing on a server advances a world.
 * A realm set to Living or Autonomous is caught up in the browser when it is
 * opened again (store/campaignSlice.js setActiveCampaign -> catchUpCampaignWorld ->
 * store/campaignAdvanceSession.js runCatchUpCampaignWorld), by the whole weeks of
 * real time since the world was last seen, at most CATCH_UP_CAP_WEEKS
 * (domain/worldPulse/simulationRules.js). No scheduled job in supabase/migrations
 * advances a world.
 *
 * So Pricing may not say the simulation is "our servers doing it", and the rule
 * line for Autonomous may not say the realm advances "while you are away". The
 * Roadmap's "Building" stands. The two sentences below are the chair's words
 * (COMMON-SITE-DEFECTS.md section C, P10), on the owner's veto table.
 */

import { describe, it, expect } from 'vitest';
import { pricingPage } from '../../src/copy/pricingPage.js';
import { AXES } from '../../src/components/map/SimulationRulesAxes.jsx';
import { CATCH_UP_CAP_WEEKS } from '../../src/domain/worldPulse/simulationRules.js';

const PRICING_LIVING =
  'Set a realm to living and, when you come back, time has passed. Wars end, prices move, and the Chronicle records it.'; // 2026-12-25: the words of the pass over every sentence, the same claim
const AUTONOMOUS_LINE = 'The realm carries its own story forward. It catches up when you return, and acts on its own.';

// What the code does not do: run a world on a server, or move it while no one has it open.
const CLAIMS_A_SERVER_RUN = /\bservers?\b|while you are away|while you're away|while you sleep/i;

describe('P10: the living realm is sold as the code runs it', () => {
  it('Pricing says time has passed when you come back, and names no server', () => {
    expect(pricingPage.band2.serviceLine).toBe(PRICING_LIVING);
    // anchored: the line above holds the sentence to its exact words
    expect(pricingPage.band2.serviceLine).not.toMatch(CLAIMS_A_SERVER_RUN);
  });

  it('the Autonomous rule line says the realm catches up when you return', () => {
    const time = AXES.find((axis) => axis.key === 'worldProgression');
    const autonomous = time.options.find(([value]) => value === 'autonomous');
    expect(autonomous[2]).toBe(AUTONOMOUS_LINE);
    for (const [value, , description] of time.options) {
      // anchored: the Autonomous option is found and held exactly above
      expect(description, value).not.toMatch(CLAIMS_A_SERVER_RUN);
    }
  });

  it('the catch-up the words describe is bounded (a season is inside the cap)', () => {
    // "a week or a season": a season is about 13 weeks, inside the 26-week cap.
    expect(CATCH_UP_CAP_WEEKS).toBeGreaterThanOrEqual(13);
  });
});
