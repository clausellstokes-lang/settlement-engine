/** @vitest-environment jsdom */
/**
 * lookSystemsMount.test.jsx: THE SYSTEMS GROUP'S THREE TABS IN THE NEW LOOK, THE MOUNT'S GUARD (LOOK SYSTEMS 1, the
 * twentieth chair, 2026-12-14; LOOK-ALL-COMMON point F): the Outlook, Magic and Defense (LOOK SYSTEMS 3). Each tab is rebuilt in place, at its own path and under its own
 * name; on each of its faces the page draws it in the kit's devices: the page is the kit's sheet (`article.lk-page`), every
 * section is a section head the frame's list reads (`h2.lk-sechead__text` with an address), and none of the old surface's
 * own boxes is drawn (no element of the page paints its own ground, edge, corner or shadow inline).
 *
 * THE FACES: the owner's page; the owner's page for a staff viewer (the Outlook's staff panel); the maker's player view;
 * the players' page (public and player view, the saved town as a save writes it, projected for the players at rest); the
 * shared page with the DM's content (public, not the player view). THE TOWNS: two stored births (the validation fixture,
 * whose first birth carries the staff panel's rows) and one hand-built record that fills every list the Outlook prints.
 */
import React from 'react';
import { afterEach, describe, expect, test } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { useStore } from '../../src/store/index.js';
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { withPublicProse } from '../../src/domain/display/publicProse.js';
import { composePublicProse } from '../../src/components/new/publicProseCompose.js';
import { projectShareVeil, writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { ViabilityTab } from '../../src/components/new/tabs/ViabilityTab.jsx';
import MagicTab from '../../src/components/new/tabs/MagicTab.jsx';
import { DefenseTab } from '../../src/components/new/tabs/DefenseTab.jsx';
import { readFileSync } from 'node:fs';
import BIRTHS from '../fixtures/readerValidationOnPage.births.json';

afterEach(cleanup);

const clone = (x) => JSON.parse(JSON.stringify(x));
const saved = (s) => withPublicProse(s, composePublicProse(s));
const forPlayers = (s) => projectShareVeil(toPublicSafe(saved(s)), writeShareVeil({}, []));

/** The faces a tab is met on: each its record's projection, the host's props and whether the viewer is staff. */
const FACES = [
  { name: 'the owner\'s page', project: (s) => s, props: { publicDossier: false, playerView: false } },
  { name: 'the owner\'s page, a staff viewer', project: (s) => s, props: { publicDossier: false, playerView: false }, staff: true },
  { name: 'the maker\'s player view', project: (s) => s, props: { publicDossier: false, playerView: true } },
  { name: 'the players\' page', project: forPlayers, props: { publicDossier: true, playerView: true } },
  { name: 'the shared page with the DM\'s content', project: (s) => toPublicSafe(saved(s)), props: { publicDossier: true, playerView: false } },
];

/** A hand-built Outlook that fills every list the tab prints. */
const HAND_BUILT = {
  name: 'Testholt', tier: 'town',
  economicViability: {
    viable: false, summary: 'NOT VIABLE: the town cannot feed itself.',
    metrics: { criticalIssueCount: 1 },
    issues: [
      { severity: 'critical', type: 'logic_violation', category: 'food_security', title: 'Famine', description: 'Stores run out before spring.', priorityNote: 'Feed the town first.', suggestedFixes: ['Open the granary'] },
      { severity: 'high', type: 'logic_violation', category: 'structural', title: 'Kept Structural Issue', description: 'a genuine viability problem', suggestedFixes: ['Mend it'] },
      { severity: 'medium', type: 'stress_consequence', title: 'Bread queues', description: 'Lines form at the bakers.' },
    ],
    warnings: [{ severity: 'warning', category: 'Structural', title: 'Kept Warning', description: 'a genuine warning', impact: 'Trade slows', suggestedFixes: ['Watch it'] }],
    byDesign: [],
  },
};

const TOWNS = [
  { name: 'the first stored birth', record: () => clone(BIRTHS['soak1k-0']) },
  { name: 'the second stored birth', record: () => clone(BIRTHS['soak1k-24']) },
  { name: 'the hand-built Outlook', record: () => clone(HAND_BUILT) },
];

/** The inline marks of a box the kit does not draw: a ground, an edge, a corner, a shadow. */
const BOX_MARKS = /(^|;)\s*(background|border|border-(left|right|top|bottom)|border-radius|box-shadow)\s*:/i;

function asStaff(staff, fn) {
  const prev = useStore.getState().auth;
  if (staff) useStore.setState({ auth: { ...prev, role: 'developer' } });
  try { return fn(); } finally { if (staff) useStore.setState({ auth: prev }); }
}

/** What a page owes the look, as faults (an empty list is a page drawn in the kit's devices). */
function lookFaults(container) {
  const faults = [];
  const page = container.firstElementChild;
  if (!page || page.tagName !== 'ARTICLE' || !page.classList.contains('lk-page')) faults.push('the page is not the kit\'s sheet (article.lk-page)');
  for (const el of container.querySelectorAll('[style]')) {
    const style = el.getAttribute('style') || '';
    if (BOX_MARKS.test(style)) faults.push(`an old box drawn inline: <${el.tagName.toLowerCase()} style="${style}">`);
  }
  const folds = container.querySelectorAll('details.lk-secfold');
  const heads = container.querySelectorAll('h2.lk-sechead__text[id]');
  if (heads.length < folds.length) faults.push(`${folds.length} sections but ${heads.length} heads with an address`);
  return faults;
}

const SURFACES = [
  { name: 'the Outlook', mount: (rec, props) => <ViabilityTab settlement={rec} narrativeNote={null} {...props} />, sections: true },
  { name: 'Magic', mount: (rec, props) => <MagicTab settlement={rec} {...props} />, sections: true },
  { name: 'Defense', mount: (rec, props) => <DefenseTab settlement={rec} narrativeNote={null} {...props} />, sections: true },
];

describe('the Systems group\'s tabs draw in the kit\'s devices on every face', () => {
  for (const surface of SURFACES) {
    for (const town of TOWNS) {
      for (const face of FACES) {
        test(`${surface.name}, ${town.name}, ${face.name}`, () => {
          const rec = face.project(town.record());
          const { container } = asStaff(face.staff, () => render(surface.mount(rec, face.props)));
          expect(container.textContent.length, 'the page rendered').toBeGreaterThan(0);
          expect(lookFaults(container)).toEqual([]);
          cleanup();
        });
      }
    }
  }

  test('Magic\'s sections are heads the list reads: a stored birth prints its standing and its roles, each with its address', () => {
    const { container } = render(<MagicTab settlement={clone(BIRTHS['soak1k-0'])} />);
    const heads = [...container.querySelectorAll('h2.lk-sechead__text[id]')].map((h) => h.id);
    expect(heads.slice(0, 2)).toEqual(['magic-standing', 'magic-roles-head']);
  });

  test('Magic\'s six facets take the kit\'s line between rows: every row but the first of a column (the chair\'s ruling on LOOK SYSTEMS 2\'s pictures)', () => {
    // The lane's sheet is read, as the browser reads it: a rule that draws the kit's hairline above a facet row, and the rule
    // that takes it from the first row of a column. jsdom applies no sheet, so each row is matched against the selectors.
    const sheet = readFileSync('src/styles/organicSystems.css', 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    const rules = [...sheet.matchAll(/([^{}]+)\{([^}]*)\}/g)].map(([, sel, body]) => ({ sel: sel.trim(), body }));
    const line = rules.filter((r) => /border-top:\s*1px solid var\(--_hairline\)/.test(r.body) && r.sel.includes('lk-magic-facet')).map((r) => r.sel);
    const none = rules.filter((r) => /border-top:\s*0/.test(r.body) && r.sel.includes('lk-magic-facet')).map((r) => r.sel);
    const { container } = render(<MagicTab settlement={clone(BIRTHS['soak1k-0'])} />);
    const rows = [...container.querySelectorAll('[data-facet]')];
    expect(rows).toHaveLength(6);
    const columns = Number(container.querySelector('[data-name-columns]')?.getAttribute('data-name-columns'));
    const perColumn = Math.ceil(rows.length / columns);
    const lined = rows.map((row) => line.some((s) => row.matches(s)) && !none.some((s) => row.matches(s)));
    expect(columns, 'the facets stand in two columns at the desk').toBe(2);
    expect(lined).toEqual(rows.map((_, i) => i % perColumn !== 0));
  });

  test('Defense\'s sections are heads the list reads: a stored birth prints its threats, its order, its forces and its capabilities, each with its address', () => {
    const { container } = render(<DefenseTab settlement={clone(BIRTHS['soak1k-0'])} narrativeNote={null} />);
    const heads = [...container.querySelectorAll('h2.lk-sechead__text[id]')].map((h) => h.id).filter((id) => id !== 'defense-vulnerabilities');
    expect(heads).toEqual(['defense-threat', 'defense-crime', 'defense-forces', 'defense-supporting']);
  });

  test('the Outlook\'s verdict prints its word and no drawn mark before it (the owner: no icon that is not a logo; T-34 point 3 (d))', () => {
    for (const [viable, word] of [[true, 'Viable'], [false, 'Not viable']]) {
      const { container } = render(<ViabilityTab settlement={{ ...clone(HAND_BUILT), economicViability: { ...clone(HAND_BUILT).economicViability, viable } }} narrativeNote={null} />);
      const shown = container.querySelector('.lk-outlook-verdict__word .lk-rating__word');
      expect(shown?.textContent).toBe(word);
      cleanup();
    }
  });

  test('the Outlook\'s sections are heads the list reads: the hand-built town prints four, each with its address', () => {
    const { container } = asStaff(true, () => render(<ViabilityTab settlement={clone(HAND_BUILT)} narrativeNote={null} />));
    const heads = [...container.querySelectorAll('h2.lk-sechead__text[id]')].map((h) => h.id);
    expect(heads).toEqual(['viability-critical', 'viability-issues', 'viability-stress', 'viability-warnings']);
  });
});
