/**
 * @vitest-environment jsdom
 *
 * sectionHeadsDoNotFold.test.jsx: A SECTION OF A SETTLEMENT'S PAGE DOES NOT FOLD (CURES AFTER 12, unit C7; the owner's words of
 * about 04:53 UTC on 2026-12-19, on a picture of the History page: "Also this image shows that sections in the dossier itself are
 * collapsible. They should not be. Remove those."; ruled by the twenty-third chair, Z-15 point 5).
 *
 * (1) The kit's section (`organic/Devices.jsx :: SectionFold`) draws a plain heading over a body that always stands: no
 *     disclosure, no control in its head (no button, no focus stop, no press target, no expanded state), the heading's id kept,
 *     the head's line and the body under their old class names, the "?" pill kept; a section once told to stand folded stands
 *     open.
 * (2) On each of the nine tabs that draw it, on a generated town: no section is a disclosure, every section's body is in the
 *     first paint, and no section's head is a control.
 * (3) The sheets draw no fold's mark and no pointer on a plain head: the kit's mark, its pointer and its target stand on a
 *     disclosure alone, and the pointer's underline rule names the disclosure's head alone.
 * (4) The bookmark's own two folds ("Jump to" and "Actions"), in its box and in its row, stay disclosures with the kit's mark, shut and open.
 */
import React from 'react';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, test, expect, beforeAll, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import { SectionFold } from '../../src/components/organic/Devices.jsx';
import { HistoryTab } from '../../src/components/new/tabs/HistoryTab.jsx';
import { ServicesTab } from '../../src/components/new/tabs/ServicesTab.jsx';
import { ResourcesTab } from '../../src/components/new/tabs/ResourcesTab.jsx';
import { ViabilityTab } from '../../src/components/new/tabs/ViabilityTab.jsx';
import { DefenseTab } from '../../src/components/new/tabs/DefenseTab.jsx';
import { EconomicsTab } from '../../src/components/new/tabs/EconomicsTab.jsx';
import { RelationshipsTab } from '../../src/components/new/tabs/RelationshipsTab.jsx';
import { OverviewTab } from '../../src/components/new/tabs/OverviewTab.jsx';
import { PowerTab } from '../../src/components/new/tabs/PowerTab.jsx';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';

const e = React.createElement;
const read = (p) => readFileSync(resolve(process.cwd(), p), 'utf8');
const CONTROL = 'a[href], button, input, select, textarea, summary, details, [tabindex], [role="button"], [aria-expanded], [aria-controls]';

afterEach(() => { cleanup(); });

describe('(1) the kit\'s section is a plain heading over a body that always stands', () => {
  for (const open of [true, false]) {
    test(`told open=${open}: no disclosure, no control in the head, the id and the class names kept, the body drawn`, () => {
      const { container } = render(e(SectionFold, { head: 'Founding', id: 'history-founding', open, pill: 'What this shows.' },
        e('p', { className: 'probe' }, 'The body.')));
      expect(container.querySelector('details'), 'no disclosure').toBeNull();
      expect(container.querySelector('summary'), 'no disclosure head').toBeNull();
      const section = container.querySelector('.lk-secfold');
      expect(section, 'the section keeps its class').toBeTruthy();
      const head = section.querySelector(':scope > .lk-sechead.lk-secfold__summary');
      expect(head, 'the head\'s line keeps its two class names').toBeTruthy();
      const h2 = head.querySelector('h2.lk-sechead__text');
      expect(h2.id, 'the heading keeps its id').toBe('history-founding');
      expect(h2.textContent).toBe('Founding');
      expect(head.matches(CONTROL), 'the head\'s line is no control').toBe(false);
      expect(head.onclick, 'the head\'s line has no press').toBeFalsy();
      // RE-AIMED (2026-12-21, POP-UPS 4; the owner's order "Remove the ? And their associated text"): OLD the "?" pill was the head's one control and was kept; NEW the head holds no control at all, and a `pill` handed draws no mark, no words, no tooltip.
      expect(head.querySelectorAll(CONTROL).length, 'no control in the head').toBe(0);
      expect(head.querySelector('.lk-pill'), 'no pill').toBeNull();
      expect(container.querySelector('.lk-pill, [role="tooltip"], [aria-label="What this shows"], [title]'), 'no mark, no tooltip, no name, no hover note').toBeNull();
      expect(container.textContent, 'the pill\'s words are not in the text: the heading and the body alone').toBe('FoundingThe body.');
      const body = section.querySelector(':scope > .lk-secfold__body');
      expect(body, 'the body keeps its class').toBeTruthy();
      expect(body.querySelector('.probe').textContent).toBe('The body.');
    });
  }
});

describe('(2) on each of the nine tabs, no section folds', () => {
  const TOWNS = [];
  beforeAll(() => {
    for (const [settType, culture, terrainOverride, tradeRouteAccess] of [
      ['city', 'germanic', 'coastal', 'road'], ['town', 'mediterranean', 'plains', 'port'], ['metropolis', 'norse', 'mountain', 'port'],
      ['village', 'celtic', 'forest', 'isolated'], ['hamlet', 'norse', 'mountain', 'isolated'], ['thorp', 'celtic', 'desert', 'isolated']]) {
      TOWNS.push(generateSettlementPipeline({ settType, culture, terrainOverride, tradeRouteAccess }, null,
        { seed: `c7-no-fold-${settType}-${culture}`, customContent: {} }));
    }
  });
  const TABS = [
    ['History', HistoryTab, (t) => ({ settlement: t })],
    ['Services', ServicesTab, (t) => ({ settlement: t, services: t.services })],
    ['Resources', ResourcesTab, (t) => ({ settlement: t })],
    // A generated town carries no first survey's issues here, so the Viability tab is handed one with an issue and a
    // warning (the shape `viabilityTabAdjudication.test.jsx` hands it); Warnings stood folded at first paint.
    ['Viability', ViabilityTab, (t) => ({ settlement: { ...t, economicViability: { metrics: {}, viable: false, summary: 'NOT VIABLE: test',
      issues: [{ severity: 'high', type: 'logic_violation', title: 'Kept Structural Issue', description: 'a genuine viability problem' }],
      warnings: [{ severity: 'low', type: 'logic_violation', title: 'A Kept Warning', description: 'a warning' }] } } })],
    ['Defense', DefenseTab, (t) => ({ settlement: t, narrativeNote: null })],
    ['Economics', EconomicsTab, (t) => ({ settlement: t, economicState: t.economicState })],
    ['Relationships', RelationshipsTab, (t) => ({ settlement: t })],
    ['Overview', OverviewTab, (t) => ({ settlement: t })],
    ['Power', PowerTab, (t) => ({ settlement: t, powerStructure: t.powerStructure })],
  ];
  for (const [name, Tab, props] of TABS) {
    test(`${name}: every section a plain heading, its body in the first paint`, () => {
      let sections = 0;
      for (const town of TOWNS) {
        const { container } = render(e(Tab, { publicDossier: false, ...props(town) }));
        for (const s of container.querySelectorAll('.lk-secfold')) {
          sections += 1;
          expect(s.tagName, `${name}: a section is no disclosure`).not.toBe('DETAILS');
          const head = s.querySelector(':scope > .lk-secfold__summary');
          expect(head, `${name}: the head's line`).toBeTruthy();
          expect(head.matches(CONTROL), `${name}: the head is no control`).toBe(false);
          expect(head.querySelector('h2.lk-sechead__text[id]'), `${name}: the heading with its id`).toBeTruthy();
          expect(s.querySelector(':scope > .lk-secfold__body'), `${name}: the body stands`).toBeTruthy();
        }
        cleanup();
      }
      expect(sections, `${name}: anchored, the tab drew sections on these towns`).toBeGreaterThan(0);
    });
  }
  test('every tab file that draws a section draws it by the kit\'s one component (so (1) holds for all nine)', () => {
    for (const f of ['History', 'Services', 'Resources', 'Viability', 'Defense', 'Economics', 'Relationships', 'Overview', 'Power']) {
      const src = read(`src/components/new/tabs/${f}Tab.jsx`);
      expect(src, f).toMatch(/import \{[^}]*\bSectionFold\b[^}]*\} from '\.\.\/\.\.\/organic\/Devices\.jsx'/);
      expect(src, `${f}: no section drawn as a disclosure by hand`).not.toMatch(/className="lk-secfold/); // anchored: the same source is found to import SectionFold on the line above
    }
  });
});

describe('(3) the sheets draw no mark and no pointer on a plain head', () => {
  const KIT = read('src/styles/organicDevices.css');
  const A11Y = read('src/styles/a11y.css');
  test('every rule of the kit\'s sheet that gives the head a pointer, a target or a mark stands on a disclosure', () => {
    const rules = [...KIT.matchAll(/(^|\n)([^{}\n]*lk-secfold__summary[^{}\n]*)\{([^}]*)\}/g)].map((m) => [m[2].trim(), m[3]]);
    expect(rules.length, 'anchored: the kit\'s sheet still names the head').toBeGreaterThan(0);
    for (const [sel, body] of rules) {
      if (/cursor|content:|list-style|display: none/.test(body) || /::after|::-webkit-details-marker/.test(sel)) {
        for (const one of sel.split(',')) expect(one.trim(), `${sel}: on a disclosure alone`).toMatch(/^details\.lk-secfold(\[open\])? > \.lk-secfold__summary/);
      }
    }
  });
  test('the pointer\'s underline names the disclosure\'s head alone', () => {
    expect(A11Y).toMatch(/summary\.lk-secfold__summary/);
    expect(A11Y.replace(/summary\.lk-secfold__summary/g, '')).not.toMatch(/\.lk-secfold__summary/); // anchored: the same sheet is found to hold the summary rule on the line above; the rest of it is read here
  });
});

describe('(4) the bookmark\'s own two folds stay', () => {
  test('"Jump to" and "Actions" are disclosures under the kit\'s two classes, and the kit\'s mark stands on them shut and open', () => {
    const rail = read('src/components/organic/DossierRail.jsx');
    expect(rail).toMatch(/<details className="lk-dr__head lk-secfold"[^>]*>\s*<summary className="lk-secfold__summary"/);
    // RE-AIMED (RUN 13, 2026-12-23, d276726373): the head counts its press, so attributes may follow its classes
    // the row's two are drawn by one component (the owner's words of 2026-12-25, "on the same row as action"); its handler holds a ">", so the tag is read to its line's end
    expect(rail).toMatch(/<details className="lk-dr-row__more lk-secfold" data-part=\{part\}[^\n]*>\n\s*<summary className="lk-dr-row__ctl lk-secfold__summary"[ >]/);
    expect([...rail.matchAll(/<RowPress words=\{(\w+)\} part="(\w+)"/g)].map((m) => [m[1], m[2]]).sort()).toEqual([['ACTIONS', 'actions'], ['JUMP', 'sections']]);
    const KIT = read('src/styles/organicDevices.css');
    expect(KIT).toMatch(/\ndetails\.lk-secfold > \.lk-secfold__summary::after \{ content: '▴'; font-family: var\(--_sans\); font-size: var\(--lk-t5\); color: var\(--_ink-secondary\); \}/);
    expect(KIT).toMatch(/\ndetails\.lk-secfold\[open\] > \.lk-secfold__summary::after \{ content: '▾'; \}/);
    expect(KIT).toMatch(/\ndetails\.lk-secfold > \.lk-secfold__summary \{ list-style: none; cursor: pointer; \}/);
    expect(KIT).toMatch(/\n\.lk-secfold__summary \{ min-height: 2\.75rem; margin: 0; \}/);
  });
});
