/** @vitest-environment jsdom */

import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import PrioritySliders from '../../src/components/generate/PrioritySliders.jsx';
import {
  NearbyResourcesPanel,
  StressPanel,
} from '../../src/components/ConfigurationPanel.jsx';
import {
  traceResultLabel,
  traceTargetLabel,
  traceTokenLabel,
} from '../../src/domain/display/tracePresentation.js';

afterEach(cleanup);

describe('Create controls — meaning before numeric precision', () => {
  it('pairs every priority setting with its canonical band', () => {
    render(
      <PrioritySliders
        config={{
          priorityEconomy: 50,
          priorityMilitary: 92,
          priorityMagic: 12,
          priorityReligion: 70,
          priorityCriminal: 30,
        }}
        updateConfig={vi.fn()}
      />,
    );

    expect(screen.getByLabelText('Economy').getAttribute('aria-valuetext'))
      .toBe('Economy priority: Medium, setting 50');
    // RE-AIMED 2026-12-22 (RUN 2, the plain rows of the Forge page, 21b4b8658d): the figure stands in brackets after the word.
    expect(screen.getByText('Medium (50)').textContent).toBe('Medium (50)');
    expect(screen.getByText('Very high (92)').textContent).toBe('Very high (92)');
  });

  // re-aimed (JOIN CURES 5, 2026-12-14): the page that makes a settlement no longer prints the Random state's sentence
  // (the plain surface's cut, N-90; its OLD-NEW.md): the region prints its label and its pressed Random switch, and no formula
  it('the stress control in its Random state prints its label and its switch, and claims no formula', () => {
    const { container } = render(
      <StressPanel
        config={{ selectedStressesRandom: true }}
        updateConfig={vi.fn()}
      />,
    );

    expect(container.textContent).toMatch(/Crises/);
    expect(container.querySelector('button[aria-pressed="true"]')?.textContent).toBe('Random');
    expect(container.textContent).not.toMatch(/40%|chance/i);
    expect(container.textContent).not.toMatch(/Settlement conditions decide|may have none/); // anchored: the region prints its label and its pressed Random switch above
  });

  // re-aimed (JOIN CURES 5, 2026-12-14): the resources' key no longer prints the Random state's sentence (the plain
  // surface's cut, N-90; "said once in the Guide"): the region prints its label and its pressed Random switch, and no roll
  it('the resources control in its Random state prints its label and its switch, and no raw roll', () => {
    const { container } = render(
      <NearbyResourcesPanel
        config={{
          settType: 'town',
          tradeRouteAccess: 'road',
          terrainOverride: 'auto',
          nearbyResourcesRandom: true,
        }}
        updateConfig={vi.fn()}
      />,
    );

    expect(container.textContent).toMatch(/Nearby resources/);
    expect(container.querySelector('button[aria-pressed="true"]')?.textContent).toBe('Random');
    expect(container.textContent).not.toMatch(/% chance|% depleted/);
    expect(container.textContent).not.toMatch(/Some may begin depleted|pressure rising as settlement size grows/); // anchored: the region prints its label and its pressed Random switch above
  });
});

// THE RAIL PRINTS NO LINE OF A TRACE (N-96 point 6, candidate (A); tests/components/pipelineRailNoTrace.test.jsx),
// so this describe holds the translation where it is made: a trace's words, translated, carry no machine vocabulary.
describe('Pipeline trace: its translated words contain no machine vocabulary', () => {
  it('translates target, result, source, and downstream target', () => {
    const trace = {
      targetType: 'condition',
      targetId: 'tradeRoute.crossroads',
      result: 'present_but_depleted',
      causes: [{
        source: 'config.tradeRouteAccess=random_trade',
        effect: 'trade_access_input',
        reason: 'The route was chosen from the eligible options.',
      }],
      downstreamEffects: [{
        target: 'economicViability',
        effect: 'trade_access_input',
      }],
    };
    const words = [
      traceTargetLabel(trace),
      traceResultLabel(trace.result),
      traceTokenLabel(trace.causes[0].source),
      traceTargetLabel({ targetId: trace.downstreamEffects[0].target }),
    ].join(' | ');
    expect(words).toMatch(/Trade access: Crossroads/);
    expect(words).toMatch(/Present, but depleted/);
    expect(words).toMatch(/Your trade access choice: Random/);
    expect(words).toMatch(/Economic viability/);
    expect(words).not.toMatch(
      /tradeRoute|present_but_depleted|tradeRouteAccess|economicViability|trade_access_input/,
    );
  });
});
