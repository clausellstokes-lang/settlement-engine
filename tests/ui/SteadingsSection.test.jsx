/**
 * @vitest-environment jsdom
 *
 * tests/ui/SteadingsSection.test.jsx — W-LIFECYCLE stage 3: the dossier
 * steadings section (design §3). Zero footprint for a world without lifecycle
 * state; remnant + ancient banners and the steading cards when lit.
 */

import { describe, test, expect, afterEach } from 'vitest';
import { render, cleanup, screen } from '@testing-library/react';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';
import SteadingsSection from '../../src/components/new/tabs/SteadingsSection.jsx';
import { useStore } from '../../src/store/index.js';

afterEach(() => {
  cleanup();
  useStore.setState({ campaigns: [] });
});

const baseSettlement = (over = {}) => ({ id: 'a', name: 'Ashford', config: {}, ...over });

describe('SteadingsSection — render gates', () => {
  test('ZERO FOOTPRINT: renders nothing for a settlement without lifecycle state', () => {
    const { container } = render(<SteadingsSection settlement={baseSettlement()} />);
    expect(container.firstChild).toBeNull();
  });

  test('a remnant settlement shows the grade banner: the label and ONE line, the desk\'s (chair ruling T1-11)', () => {
    const { container } = render(<SteadingsSection settlement={baseSettlement({ lifecycleStatus: 'relic_ruin' })} />);
    expect(screen.getByText('Relic ruin')).toBeTruthy();
    // The fixed "This settlement has died; ... The interior is yours." sentence is CUT (BUILD-T1 U2); the
    // banner carries the DS-GEN-8 remnant line (the corpus keeps the preserve-verbatim clauses where its
    // variants carry them), so the banner holds exactly one prose line under the label.
    const text = container.textContent || '';
    expectAbsentWithAnchor(text, 'This settlement has died;', 'Relic ruin', 'the fixed remnant sentence is back');
    // RE-AIMED 2026-12-22 (RUN 2, LOOK SUMMARY 1, c4203669aa): the banner is the kit's entry, its lead the label alone and under it one line
    const banner = screen.getByText('Relic ruin').closest('section.lk-entry');
    expect(banner.querySelector('.lk-entry__lead').textContent).toBe('Relic ruin');
    expect(banner.querySelectorAll('p').length, 'the banner is the label and one line').toBe(2);
    expect(banner.querySelectorAll('.lk-entry__desc > p').length, 'the one line stands under the label').toBe(1);
  });

  test('a generation-seeded ancient shows the nearby-ruin banner', () => {
    render(<SteadingsSection settlement={baseSettlement({ history: { ancientRuin: { name: 'Vaelakar', yearsAgo: 320 } } })} />);
    expect(screen.getByText('Ancient ruin nearby')).toBeTruthy();
    // GEN3's DS-GEN-8 steadings sentence names the ruin beside the banner, so the name appears twice on
    // purpose (the banner's datum and the corpus sentence that reads it); one match is the banner's.
    expect(screen.getAllByText(/Vaelakar/).length).toBeGreaterThanOrEqual(1);
  });

  test('satellite steadings render as cards from the campaign ledger (charter-pending visible)', () => {
    useStore.setState({
      campaigns: [{
        id: 'c1', settlementIds: ['a'],
        worldState: {
          spatialLedgers: {
            satellites: {
              a: {
                steadings: {
                  s1: { id: 's1', name: 'Weirbrook', tier: 'hamlet', population: 412, provenance: 'growth', orbit: 0, charterPending: true },
                  s2: { id: 's2', name: 'Ironditch', tier: 'thorp', population: 24, provenance: 'resource_strike', resourceKey: 'iron_deposits', orbit: 1 },
                },
              },
            },
          },
        },
      }],
    });
    render(<SteadingsSection settlement={baseSettlement()} />);
    expect(screen.getByText('Steadings (2)')).toBeTruthy();
    expect(screen.getByText('Weirbrook')).toBeTruthy();
    expect(screen.getByText(/a charter awaits/)).toBeTruthy();
    expect(screen.getByText(/iron deposits/)).toBeTruthy();
  });
});
