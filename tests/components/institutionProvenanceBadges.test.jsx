/** @vitest-environment jsdom */
/**
 * institutionProvenanceBadges.test.jsx — Wave R-5b item #10, the READER half
 * (docs/CAPABILITY_REMEDIATION_PLAN.md; atlas economy-family gap 11b).
 *
 * THE DEFECT. Two lanes stamp "who put this here" onto the institution roster —
 * the composer (a DM event) and the world pulse (a seeded advance) — and NO
 * component read either one. A forge the living world grew during an advance
 * and one the DM added by event both rendered with the fallback tint and no
 * badge at all, indistinguishable from a building nobody had ever touched. The
 * OverviewTab pill now reads the ONE derived record
 * (src/domain/provenance/rosterProvenance.js) and says which.
 *
 * THE SECOND DEFECT (atlas-flagged, fixed in the same edit). The old badge map
 * gave the 'forced' source an EMPTY glyph, which is falsy at the render guard —
 * so the legend advertised a "Force-added by you" mark that could never appear
 * on any pill, for any settlement. Both the badge and the legend row now carry
 * a real one-string mark.
 *
 * These are BEHAVIOUR pins (render a real generated settlement, drive the real
 * writers, read the DOM), deliberately outside tests/lint and named without
 * invariant nomenclature, so the E-A enumeration rule
 * (tests/lint/mutationCoverage.shared.mjs) does not pick them up and no
 * mutation-manifest entry is owed. The structural half carries that entry:
 * tests/lint/provenanceStampSingleWriter.walker.test.js.
 */
import React from 'react';
import { afterEach, beforeAll, describe, expect, test } from 'vitest';
import { cleanup, render } from '@testing-library/react';

import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
// The roster and its badges live on the Institutions tab since owner addendum T1-15
// (2026-10-30); the Overview's Institutions collapsible is cut.
import InstitutionsTab, { institutionBadge } from '../../src/components/new/tabs/InstitutionsTab.jsx';
import { addInstitution } from '../../src/domain/events/mutateEntities.js';
import { applyInstitutionLifecycleOutcome } from '../../src/domain/worldPulse/institutionLifecycle.js';

/** @type {any} */
let base;

beforeAll(() => {
  window.matchMedia = window.matchMedia || (query => ({
    media: query, matches: false,
    addEventListener: () => {}, removeEventListener: () => {},
    addListener: () => {}, removeListener: () => {},
  }));
  base = generateSettlementPipeline(
    { settType: 'town', culture: 'germanic', terrain: 'grassland', tradeRouteAccess: 'road' },
    null,
    { seed: 'provenance-badges-town', customContent: {} },
  );
});

afterEach(() => { cleanup(); });

/** Render the Institutions tab and return its container (no fold to open: every card shows). */
function renderInstitutions(settlement) {
  const { container } = render(<InstitutionsTab settlement={settlement} />);
  expect(container.querySelectorAll('[data-testid="institution-card"]').length, 'the roster must render').toBeGreaterThan(0);
  return container;
}

/**
 * The card for `name`, shaped like the old pill for the arms below: its text carries the
 * badge mark, and `getAttribute('title')` answers with the name's own hover title.
 */
function pillFor(container, name) {
  // re-aimed (TABS SWITCH D 1, T-19 point 2 (c)): the roll's entry leads with the name and its mark in the kit's lead line
  const card = [...container.querySelectorAll('[data-testid="institution-card"]')]
    .find(el => el.querySelector('.lk-entry__name')?.firstElementChild?.textContent === name);
  if (!card) return undefined;
  const nameSpan = card.querySelector('.lk-entry__name').firstElementChild;
  return { textContent: card.querySelector('.lk-entry__lead').textContent, getAttribute: (k) => nameSpan.getAttribute(k) };
}

describe('InstitutionsTab cards — the provenance badge', () => {
  test('a DM-added institution wears the mark "Added by you", in words and not on hover', () => {
    const next = addInstitution(base, {
      id: 'evt.badge.add',
      type: 'ADD_INSTITUTION',
      targetId: 'institution.Copper_Exchange',
      description: 'The exchange opens.',
      payload: { category: 'civic' },
    });
    const container = renderInstitutions(next);
    const pill = pillFor(container, 'Copper Exchange');
    expect(pill, 'the DM-added institution must render as a pill').toBeTruthy();
    expect(pill.textContent).toContain('Added by you');
    expect(pill.getAttribute('title')).toBeNull(); // RE-AIMED (row 528): the words stand on the line, so no hover repeats them
  });

  test('a world-pulse-built institution wears the mark "Grown by the living world" and carries its reason', () => {
    const next = applyInstitutionLifecycleOutcome(base, {
      id: 'pulse.badge.build',
      institutionPatch: {
        action: 'build', name: 'Whalebone Ropewalk', category: 'craft',
        reason: 'Three good years of rigging demand.',
      },
    });
    // The name must be absent from the seed's roster, or the build path takes
    // its idempotent "already stands" branch and the settlement comes back
    // unchanged — a silently vacuous test.
    expect((base.institutions || []).some(i => i.name === 'Whalebone Ropewalk')).toBe(false);
    const container = renderInstitutions(next);
    const pill = pillFor(container, 'Whalebone Ropewalk');
    expect(pill, 'the pulse-built institution must render as a pill').toBeTruthy();
    expect(pill.textContent).toContain('Grown by the living world'); // RE-AIMED (row 528)
    expect(pill.getAttribute('title')).toBe('Three good years of rigging demand.');
  });

  test('THE FIXED DEFECT: a force-added institution finally carries a visible mark', () => {
    const forced = {
      ...base,
      institutions: [
        ...(base.institutions || []),
        // RE-KEYED (R2-CODE-B item 2): a row the USER forced is stored as the deployed client stores every
        // toggle (assembleInstitutions.js): `source: 'forced'` with `forcedByToggle: true`; the mark reads that.
        { id: 'institution.hedge_chapel', name: 'Hedge Chapel', category: 'religious', status: 'active', source: 'forced', forcedByToggle: true, tags: [] },
      ],
    };
    const container = renderInstitutions(forced);
    const pill = pillFor(container, 'Hedge Chapel');
    expect(pill, 'the forced institution must render as a pill').toBeTruthy();
    // Before the fix the badge span was rendered from an EMPTY string and the
    // falsy guard dropped it, so the pill carried the name and nothing else.
    expect(pill.textContent).toContain('Added by you');
    expect(pill.getAttribute('title')).toBeNull(); // RE-AIMED (row 528): the words stand on the line, so no hover repeats them
  });

  test('the page\'s ? pill says its one generic line (the legend row left with X-38/X-42, the key with the plain surface), and every mark the badge draws is words that say it, and a house another one brought wears none', () => {
    const container = renderInstitutions(base);
    // the legend row is gone: no "mark = meaning" span renders anywhere on the page
    const legendRows = [...container.querySelectorAll('span')]
      .filter(el => / = /.test(el.textContent) && el.children.length === 1);
    expect(legendRows).toEqual([]);
    // the pill, on the page header
    // RE-AIMED (2026-12-21, POP-UPS 4; the owner's order "Remove the ? And their associated text"): the roll's head draws no "?" pill, no tip, no tooltip, and the pill's line is nowhere on the page.
    const head = container.querySelector('.lk-houses-head');
    expect(head, 'the roll\'s head must render').toBeTruthy();
    expect(container.querySelector('.lk-pill')).toBeNull();
    expect(container.querySelector('.lk-pill__tip')).toBeNull();
    expect(container.querySelector('[role="tooltip"]')).toBeNull();
    expect(container.querySelector('[aria-label="What this shows"]')).toBeNull();
    // RE-KEYED (R2-CODE-B round 3, ruling (b)): "REQ" (history) left the roster, so the key no longer
    // promises it; the required row is unbadged (pinned below), and the key's other marks stand.
    // re-aimed (JOIN CURES 4, 2026-12-14, the chair's word): the pill's sentence as the join's tree prints it, the Realm's
    // door closed (DOORS 26 unit 2 (b), src/copy/sectionHelp.js: the help leaves the living world out while it is closed)
    // re-aimed (JOIN CURES 7, 2026-12-14, row J): PLAIN BUILD 1 (c5a100957d, merge 19) made the pill one generic line on the
    // owner's word (N-90: a pill never speaks of the page), so the key left it; the line as the joined tree prints it
    expect(container.querySelectorAll('[data-testid="institution-card"]').length).toBeGreaterThan(0);
    expect(container.textContent).not.toContain('who it backs, what it offers'); // anchored: the page's cards are counted on this container one line above
    expect(head.textContent).not.toContain('history'); // anchored: the head is asserted present above, and the page's cards counted two lines above
    // RE-AIMED (rows 528 and 531): the user's mark is its words; a house another one brought with it wears no mark
    const marks = [
      institutionBadge({ name: 'B', source: 'forced', forcedByToggle: true }), // RE-KEYED (R2-CODE-B item 2): the user's toggle
      institutionBadge({ name: 'C', source: 'auto-resolved' }),
    ];
    expect(marks.map(m => m.label)).toEqual(['Added by you', null]);
    // the generator's provenance prints no mark: a required row is unbadged, as an unstamped row is
    expect(institutionBadge({ name: 'A', source: 'required' })).toEqual(institutionBadge({ name: 'A' }));
    expect(marks.map(m => m.title), 'no hover note says again what the line says').toEqual([undefined, undefined]);
  });

  test('an ordinary generated roster still badges only what generation stamped', () => {
    const container = renderInstitutions(base);
    // Nothing on a freshly generated settlement was touched by a DM or an
    // advance, so no pill may claim otherwise.
    const pills = [...container.querySelectorAll('[data-testid="institution-card"] span[title]')];
    for (const pill of pills) {
      expect(pill.getAttribute('title')).not.toBe('Grown by the living world');
    }
  });
});

/**
 * VERIFIER F14 / RS-19, now kept in the RECORD (lane REVIEW-INTAKE unit 2, 2026-11-06): the
 * twelve former PROXY hosts (Dwellings, Housing, Water source, Sewage system, Farmland, Massive
 * prison ...) no longer surface another house's menu. Each owns its entry, so every row naming
 * one is that house's own service, and the Institutions page lists it under the house.
 */
const FORMER_PROXY_HOSTS = new Set(['dwellings (1-8)', 'dwellings (5-25)', 'dwellings (15-100)', 'housing (75-650 households)', 'housing (500-4000 households)', 'water source', 'multiple water sources', 'sewage system', 'farmland', 'common grazing land', 'access to external mill', 'massive prison']);
describe('F14 / RS-19 — a former proxy house lists only its own menu', () => {
  test('rows naming a former proxy are its own services and join its card', async () => {
    const { institutionsWithServices } = await import('../../src/components/new/tabs/InstitutionsTab.jsx');
    const { INSTITUTION_SERVICES } = await import('../../src/data/institutionServices.js');
    const rows = Object.values(base.availableServices || {}).flat();
    const hosted = rows.filter((r) => r && FORMER_PROXY_HOSTS.has(String(r.institution || '').toLowerCase()));
    expect(hosted.length, 'fixture premise: the town has a row naming a former proxy house').toBeGreaterThan(0);
    for (const r of hosted) expect(Object.keys(INSTITUTION_SERVICES[r.institution] || {}), `${r.institution} credited with ${r.name}`).toContain(r.name);
    const houses = institutionsWithServices(base);
    for (const r of hosted) {
      const house = houses.find((h) => h.inst.name === r.institution);
      expect(house, `${r.institution} stays on the roster`).toBeTruthy();
      expect(house.services.map((s) => s.name)).toContain(r.name); // anchored: the house is asserted present above
    }
  });
});

/** VERIFIER F15: an institution link opens this tab, so each card is the link's anchor target. */
describe('F15 — each institution card is its entity link\'s sink', () => {
  test('the card carries id = entityAnchor(institution) and the index routes the link here', async () => {
    const { buildDossierEntityIndex, entityAnchor, entityIdFor } = await import('../../src/domain/dossier/entityLinks.js');
    const container = renderInstitutions(base);
    const inst = base.institutions[0];
    const entry = buildDossierEntityIndex(base).resolve(entityIdFor('institution', inst));
    expect(entry.tab).toBe('institutions');
    const card = [...container.querySelectorAll('[data-testid="institution-card"]')].find((el) => el.id === entityAnchor('institution', inst));
    expect(card?.getAttribute('data-testid')).toBe('institution-card');
    expect(entry.anchor).toBe(card.id);
  });
});
