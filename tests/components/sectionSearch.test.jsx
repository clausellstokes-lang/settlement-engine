/** @vitest-environment jsdom */
// SITE-PAGE CREATE L: the one search of Create's "Institutions, services and trade" section (the owner's word of
// 2026-12-09 about 04:46 UTC). Its pin, tests/fixtures/sectionSearchBase.json, is the rows TODAY'S tree (934b5fc4d)
// showed with each text typed into each panel's own box, made by tools/sectionSearchMeasure.sh (never by hand).
import { afterEach, beforeEach, describe, expect, test } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { useInstitutionsMatchCount } from '../../src/components/InstitutionalGrid.jsx';
import { useServicesMatchCount } from '../../src/components/ServicesTogglePanel.jsx';
import { useGoodsMatchCount } from '../../src/components/TradeDynamicsPanel.jsx';
import { useStore } from '../../src/store/index.js';

const PIN = JSON.parse(readFileSync(join(process.cwd(), 'tests/fixtures/sectionSearchBase.json'), 'utf8'));
const TEXTS = Object.keys(PIN.texts);
const reset = () => useStore.setState({ institutionToggles: {}, categoryToggles: {}, goodsToggles: {}, servicesToggles: {} });
beforeEach(() => { useStore.setState({ config: { ...useStore.getState().config, settType: PIN.tier } }); reset(); });
afterEach(() => { cleanup(); reset(); });

function countsFor(query) {
  const out = {};
  function Probe() {
    out.institutions = useInstitutionsMatchCount(query);
    out.services = useServicesMatchCount(query);
    out.trade = useGoodsMatchCount(query);
    return null;
  }
  render(<Probe />);
  cleanup();
  return out;
}

describe('commit 2a: each fold\'s count comes from its panel\'s own filter', () => {
  test('for every text of the pin, each count equals the rows today\'s own box showed in the opened fold', () => {
    expect(TEXTS.length).toBeGreaterThan(5);
    const got = {}, want = {};
    for (const text of TEXTS) {
      got[text] = countsFor(text);
      want[text] = Object.fromEntries(['institutions', 'services', 'trade'].map((p) => [p, PIN.texts[text][p].rows.length]));
    }
    expect(got).toEqual(want);
  });
});
