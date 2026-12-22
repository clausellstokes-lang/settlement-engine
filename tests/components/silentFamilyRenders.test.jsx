/** @vitest-environment jsdom */
/**
 * tests/components/silentFamilyRenders.test.jsx — A PLAYERS' PAGE WHOSE INCOME OR POWERS ARE SILENT STILL RENDERS (FIGURES, the
 * fifteenth chair's ruling on R1, form F1, of 2026-12-05). A players' page prints a share only when it can compute it from the
 * rows it prints; where it cannot, it prints neither the rows nor the share (`domain/display/printedFigures.js`). No birth makes
 * a town whose family is silent, so this is the proof the page survives one: every tab renders, and its text holds no "NaN",
 * no "undefined", no "%" without a figure before it, and no "0 percent".
 */
import React from 'react';
import { afterEach, beforeAll, describe, expect, test } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { atRestDossier } from '../../src/lib/gallery.js';

const TABS = { overview: 'OverviewTab', economics: 'EconomicsTab', services: 'ServicesTab', institutions: 'InstitutionsTab', power: 'PowerTab', defense: 'DefenseTab', npcs: 'NPCsTab', relationships: 'RelationshipsTab', history: 'HistoryTab', resources: 'ResourcesTab', viability: 'ViabilityTab', daily_life: 'DailyLifeTab', traditions: 'TraditionsTab', magic: 'MagicTab', war: 'WarTab', faith: 'FaithTab', rumors: 'RumorsTab', substrate: 'SubstrateTab' };
/** @type {Record<string, any>} */
const T = {};
const P = { publicDossier: true, playerView: true };
function el(k, s) {
  const C = T[k];
  switch (k) {
    case 'services': return <C services={s.availableServices} settlement={s} narrativeNote={null} {...P} />;
    case 'institutions': return <C settlement={s} canAuthor={false} {...P} />;
    case 'power': return <C powerStructure={s.powerStructure} settlement={s} narrativeNote={null} {...P} worldState={null} />;
    case 'npcs': return <C npcs={s.npcs} settlement={s} narrativeNote={null} {...P} />;
    case 'substrate': return <C settlement={s} reader />;
    case 'history': return <C settlement={s} narrativeNote={null} recentEvents={[]} onReroll={null} {...P} />;
    default: return <C settlement={s} narrativeNote={null} saveId={null} aiSettlement={null} onNavigateTab={() => {}} {...P} />;
  }
}
/** One tab rendered with every fold open: its text and its markup, or the error it threw. */
function pageOf(k, s) {
  try {
    const { container } = render(el(k, s));
    for (let pass = 0; pass < 6; pass += 1) {
      const shut = [...container.querySelectorAll('[aria-expanded="false"]')];
      if (!shut.length) break;
      for (const b of shut) fireEvent.click(b);
    }
    // RE-AIMED 2026-12-22 (RUN 2, the site's account): a table of shares names its unit once, in its column's head, and its figures stand under it. The head
    // is taken out of the text read below only where every figure under it is a number; a unit over anything else stays in and reds.
    for (const unit of container.querySelectorAll('.lk-account__unit')) {
      const figures = [...unit.closest('table').querySelectorAll('.lk-account__fig')].map((f) => (f.textContent || '').trim());
      if (figures.length > 0 && figures.every((f) => /^\d+(\.\d+)?$/.test(f))) unit.remove();
    }
    const out = { text: container.textContent || '', html: container.innerHTML };
    cleanup();
    return out;
  } catch (e) {
    cleanup();
    return { error: String(/** @type {Error} */ (e)?.message ?? e) };
  }
}

/** @type {any} */ let TOWN;
beforeAll(async () => {
  await loadGenerationLawPayloads();
  for (const [k, f] of Object.entries(TABS)) { const m = await import(`../../src/components/new/tabs/${f}.jsx`); T[k] = m[f] || m.default; }
  TOWN = generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: 'city', priorityCriminal: 80 }), null, { seed: 'silent-family-renders', customContent: {} });
}, 600000);
afterEach(cleanup);

describe('a players\' page with a silent family renders', () => {
  test('income silent, and powers silent: every tab renders, with no NaN, no undefined, no bare "%", no "0 percent"', () => {
    // Each plant writes a figure the players' page cannot read (not a finite number at least 0; a fractional figure is read,
    // the AMEND of 2026-12-06). The income plant writes every income row the players' page prints: a criminal income row
    // leaves that page before its shares are taken (`galleryVeil.js`), so a plant on one silences nothing.
    const plants = {
      'income silent': (s) => { for (const r of s.economicState.incomeSources) if (r.isCriminal !== true) r.percentage = Number.NaN; },
      'powers silent': (s) => { for (const f of s.powerStructure.factions) f.power = Number.NaN; },
    };
    const bad = [];
    for (const [name, write] of Object.entries(plants)) {
      const s = structuredClone(TOWN);
      write(s);
      const page = atRestDossier({ id: 'silent', public_slug: 'silent', name: s.name, tier: s.tier, data: s, gallery_share_dm: false }).settlement;
      const silent = name === 'income silent' ? page.economicState?.incomeSources : page.powerStructure?.factions;
      expect(silent, name).toEqual([]);
      for (const k of Object.keys(TABS)) {
        const out = pageOf(k, page);
        if ('error' in out) { bad.push(`${name} ${k}: threw ${out.error.slice(0, 120)}`); continue; }
        for (const [label, re] of [['NaN', /\bNaN\b/], ['undefined', /\bundefined\b/], ['a bare %', /(?<![\d.\s])\s*%|(?<!\d)\s%/], ['0 percent', /(?<![\d.])0 percent/]]) {
          const where = out.text.search(re);
          if (where !== -1) bad.push(`${name} ${k}: ${label} in "${out.text.slice(Math.max(0, where - 40), where + 20)}"`);
        }
        const aria = /aria-label="[^"]*(?<![\d.])0 percent[^"]*"|aria-label="[^"]*\bundefined\b[^"]*"|aria-label="[^"]*\bNaN\b[^"]*"/.exec(out.html);
        if (aria) bad.push(`${name} ${k}: ${aria[0].slice(0, 120)}`);
      }
    }
    expect(bad).toEqual([]);
  }, 600000);
});
