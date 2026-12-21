/** @vitest-environment jsdom */
/**
 * customContentDrawCloseout.test.jsx — THE WIZARD'S CLOSE-OUT UNDER THE CUSTOM CONTENT
 * DOOR (src/lib/customContentDraw.js; the owner's order of 2026-12-06).
 *
 * Guarantees, at `generate/WizardCloseout.jsx`:
 *   CLOSED — a stored patron deity is not named in the summary (a new town is not given
 *            it while the page is closed); a summary steered only by that patron reads as
 *            fully procedural; a chosen campaign is still named; the stored config is
 *            neither written nor cleared.
 *   OPENED — with the door opened by the shared helper, the patron is named as today.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';

afterEach(cleanup);

const doors = vi.hoisted(() => ({ open: false }));
vi.mock('../../src/lib/underDevelopment.js', async (importOriginal) => {
  const actual = await importOriginal();
  const opened = (await import('../helpers/openDoors.js')).openDoors(actual);
  return {
    ...actual,
    doorClosed: (name) => (doors.open ? opened.doorClosed(name) : actual.doorClosed(name)),
  };
});

const data = vi.hoisted(() => ({}));
vi.mock('../../src/store/index.js', () => {
  function useStore(selector) { return selector(data); }
  useStore.getState = () => data;
  return { useStore };
});

import WizardCloseout from '../../src/components/generate/WizardCloseout.jsx';
import { buildRegistry } from '../../src/lib/customRegistry.js';

const DEITY = { id: 'd1', localUid: 'd1', name: 'Oru of the Ford', alignmentAxis: 'good', rankAxis: 'lesser', domain: 'rivers' };
const REF = buildRegistry({ deities: [DEITY] }).listCustom('deities')[0].refId;

function seed(config) {
  Object.assign(data, {
    config,
    institutionToggles: {}, servicesToggles: {}, goodsToggles: {},
    campaigns: [{ id: 'c1', name: 'The Marches' }],
    customContent: { deities: [DEITY] },
  });
  return config;
}

beforeEach(() => { doors.open = false; });

describe('the wizard close-out while the custom content page is closed', () => {
  it('closed: a stored patron is not named, and the summary reads as procedural', () => {
    const config = seed({ primaryDeityRef: REF });
    const frozen = JSON.stringify(config);
    const { container } = render(<WizardCloseout />);
    expect(screen.queryByText(/Oru of the Ford/)).toBeNull();
    expect(screen.queryByText(/patron/)).toBeNull();
    expect(container.querySelector('.cr-closeout-focal'), 'procedural: no focal line (STRICT C, row A53)').toBeNull();
    expect(JSON.stringify(data.config)).toBe(frozen);
    expect(data.config).toBe(config);
  });

  it('closed: a chosen campaign is still named, without the patron', () => {
    seed({ primaryDeityRef: REF, targetCampaignId: 'c1' });
    render(<WizardCloseout />);
    expect(screen.getByText('Placed in The Marches')).toBeTruthy();
  });

  it('opened: the patron is named as today', () => {
    doors.open = true;
    seed({ primaryDeityRef: REF, targetCampaignId: 'c1' });
    render(<WizardCloseout />);
    expect(screen.getByText('Placed in The Marches · patron Oru of the Ford')).toBeTruthy();
    cleanup();
    seed({ primaryDeityRef: REF });
    const { container } = render(<WizardCloseout />);
    expect(screen.getByText('Placed in patron Oru of the Ford')).toBeTruthy();
    expect(container.querySelector('.cr-closeout-focal'), 'not procedural: the focal line is drawn').not.toBeNull();
  });
});
