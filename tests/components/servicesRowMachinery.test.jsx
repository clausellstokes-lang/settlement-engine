/** @vitest-environment jsdom */
/**
 * R2-CODE-B item 1 — THE PAGE STATES FACTS AND NEVER THE MACHINERY (the cold list REVIEW-W2A-3,
 * f385d487b: MEDIUM #249 #251 #430 #550 #607 #690 #692 #693 "Night patrol Vulnerable2-order chain";
 * #865 "Needs Timber … · covers Timber, Trade access + grain, Iron"; #85 #246 "(arcane underground)",
 * "(smuggling)" printed as a row's provider line).
 *
 * A Services row prints its name, "Trade dependent" where what it needs is brought in, what it lacks before its
 * description, and the house that offers it (`domain/display/supplyShown.js`). It never prints the chain depth the
 * model computed, a need's own label, the engine's sentence about it, or a stress or crime tag standing in the provider slot (institutionRename.js :: SERVICE_PROVENANCE_SENTINELS).
 */
import { afterEach, beforeAll, describe, expect, test } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { Service, ServicesTab } from '../../src/components/new/tabs/ServicesTab.jsx';
import { SERVICE_PROVENANCE_SENTINELS } from '../../src/domain/institutionRename.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';

afterEach(cleanup);

const SENTINEL_LINE = new RegExp(`^(?:${SERVICE_PROVENANCE_SENTINELS.map((w) => w.replace(/[()]/g, '\\$&')).join('|')})$`);

/** @param {HTMLElement} el @returns {string[]} the row's block lines */
const blockLines = (el) => [...el.querySelectorAll('div,p')].map((n) => (n.textContent || '').replace(/\s+/g, ' ').trim());

describe('a service row prints facts, never the machinery', () => {
  const town = (state) => ({
    name: 'Harrow', tier: 'town', config: { _fortuneLawVersion: 3 }, institutions: [{ name: 'Blacksmith', category: 'Crafts' }],
    availableServices: { equipment: [{ name: 'Weapons and armor', desc: 'Blades and mail.', institution: 'Blacksmith' }] },
    economicState: { primaryImports: ['Iron ore'], supplyMarks: [{ house: 'Blacksmith', state, wares: ['iron_ore'] }], tradeDependencies: [{ institution: 'Blacksmith', resource: 'Iron', severity: 'critical', impact: 'Supply route severed.' }] },
  });
  const rowOf = (state) => {
    const settlement = town(state);
    const { container } = render(<ServicesTab services={settlement.availableServices} settlement={settlement} />);
    return (container.querySelector('[data-testid="service-row"]').textContent || '').replace(/\s+/g, ' ');
  };
  test('a row says what it lacks once, before its description, and nothing of how the model found it', () => {
    for (const [state, said] of [['short', 'Short of iron ore. Blades and mail.'], ['stopped', 'Stopped for lack of iron ore. Blades and mail.']]) {
      const text = rowOf(state);
      expect(text).toContain(said);
      // anchored: the same text holds the row's own words, asserted present just above
      expect(text).not.toMatch(/order chain|covers|Needs |severed|Trade dependent/);
      cleanup();
    }
  });
  test('"Trade dependent" stands beside the name, with no mark', () => {
    const text = rowOf('bought');
    expect(text).toContain('Trade dependent');
    expect(text).not.toMatch(/Short of|for lack of|Needs /); // anchored: the word stands on the line above
  });

  test('a row whose provider slot holds any provenance tag prints no provider line', () => {
    expect(SERVICE_PROVENANCE_SENTINELS.length).toBe(11);
    for (const tag of SERVICE_PROVENANCE_SENTINELS) {
      const svc = { name: 'Contraband transport', desc: 'Goods taken past the checkpoints by people who know the routes and the hours.', institution: tag };
      const { container } = render(<Service svc={svc} sets={{}} settlement={null} />);
      expect(container.textContent).toContain('Contraband transport');
      // anchored: the row's own name is asserted present on the line above, in the same render
      expect(blockLines(container), tag).not.toContain(tag);
      cleanup();
    }
  });

  test('a row whose provider is a house still names the house', () => {
    const { container } = render(<Service svc={{ name: 'Fresh bread', institution: 'Bakers (5-15)' }} sets={{}} settlement={null} />);
    expect(container.textContent).toContain('Bakers');
  });
});

describe('the Services tab of generated towns', () => {
  const SEEDS = ['r2b-svc-siege-0', 'r2b-svc-siege-1', 'r2b-svc-city-2', 'r2b-svc-metro-3'];
  const CONFIGS = [
    { settType: 'city', stressTypes: ['under_siege'], magicExists: true, priorityCriminal: 80 },
    { settType: 'metropolis', stressTypes: ['under_siege'], magicExists: true, priorityCriminal: 80 },
    { settType: 'city', tradeRouteAccess: 'isolated', magicExists: true, priorityCriminal: 90, priorityMagic: 90 },
    { settType: 'metropolis', tradeRouteAccess: 'isolated', magicExists: true, priorityCriminal: 90, priorityMagic: 90 },
  ];
  /** @type {{ seed: string, lines: string[], rows: number, sentinelRows: number }[]} */
  const TABS = [];
  beforeAll(() => {
    SEEDS.forEach((seed, i) => {
      const s = generateSettlementPipeline(CONFIGS[i], null, { seed, customContent: {} });
      const { container } = render(<ServicesTab services={s.availableServices} settlement={s} />);
      const sentinelRows = Object.values(s.availableServices || {}).flat()
        .filter((svc) => svc && typeof svc === 'object' && SERVICE_PROVENANCE_SENTINELS.includes(svc.institution)).length;
      TABS.push({ seed, lines: blockLines(container), rows: container.querySelectorAll('[data-testid="service-row"]').length, sentinelRows });
      cleanup();
    });
  }, 300000);

  test('no line carries a chain depth, a covers list, or a provenance tag', () => {
    expect(TABS.reduce((n, t) => n + t.rows, 0)).toBeGreaterThan(40);
    expect(TABS.reduce((n, t) => n + t.sentinelRows, 0), 'no generated row carried a provenance tag').toBeGreaterThan(0);
    const offenders = TABS.flatMap(({ seed, lines }) => lines
      .filter((l) => /\d-order chain|· covers /.test(l) || SENTINEL_LINE.test(l)).map((l) => `${seed}: ${l}`));
    expect([...new Set(offenders)], offenders.slice(0, 20).join('\n')).toEqual([]);
  });

  test('no row prints a need\'s label or the engine\'s sentence about it', () => {
    const offenders = TABS.flatMap(({ seed, lines }) => lines.filter((l) => /^Needs |Supply route severed|running on existing stockpiles/.test(l)).map((l) => `${seed}: ${l}`));
    expect([...new Set(offenders)], offenders.slice(0, 20).join('\n')).toEqual([]); // anchored: the case above counts the rows
  });
});
