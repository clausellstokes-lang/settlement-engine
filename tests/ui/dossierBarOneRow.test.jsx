// @vitest-environment jsdom
/**
 * THE DARK BAR SIMPLIFIED AND SHORTENED (FIXES 6, (BB); the owner's words of 2026-12-19 to the chair: "keep the black on the phone and
 * desktop just simplify it shorten it", "Remove the raw in the black.", "In the black have a \"last updated\"").
 *
 * On every page that draws the bar but a Gallery visitor's, the bar is one row: the name and the seal, then the town's standing (the
 * threat's word where it is not calm, the stress's word), and on the maker's own page the narrative's state where it stands, the
 * phase's chip. It prints no kind, no population, no route (the sheet head prints them) and no "Raw".
 * RE-AIMED (the owner's order of 2026-12-23, "remove the word saved in the black bar. Rather above the last updated line have a created
 * on line"): the chip prints "Canon" alone, never "Saved", and "Created on" and its day stand above "Last updated".
 * On the maker's own saved page alone its right end prints "Last updated" and the save's day as its host hands it, in the Gallery's
 * day form; a draft on Create, the player view, a reader's shared page, a Gallery visitor's page and the maker's preview print none.
 * A Gallery visitor's bar keeps its words as they were. The browser case (e2e/dossier-bar-one-row.spec.js) holds the height.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
vi.mock('../../src/lib/supabase.js', async () => (await import('./lookPatternGuard.js')).supabaseStub());
const lifecycle = { phase: 'draft', eventLog: [], activeSaveId: 'save-1', canonize: () => {}, uncanonize: () => {}, isSettlementClockBound: () => false };
vi.mock('../../src/store/index.js', () => {
  const useStore = (pick) => pick(lifecycle);
  useStore.subscribe = () => () => {};
  useStore.getState = () => lifecycle;
  return { useStore };
});
import DossierBar from '../../src/components/organic/DossierBar.jsx';
import PhaseBadge from '../../src/components/settlement/PhaseBadge.jsx';
import { formatDate } from '../../src/components/gallery/galleryUtils.js';

const read = (p) => readFileSync(resolve(process.cwd(), p), 'utf-8');
const TOWN = { name: 'Erdenkul', tier: 'village', population: 633, config: { tradeRouteAccess: 'river', monsterThreat: 'plagued' } };
const STRESS = { type: 'famine', label: 'Famine' };
const CREATED = '1 Dec 2026';
const DAY = '6 Dec 2026'; // RE-AIMED (WORDS 2, group A row 20): the day, short month, year
// the maker's own saved page, as SettlementDossierHero hands the bar through OutputContainer
const MAKER = { settlement: TOWN, stressObj: STRESS, readOnly: true, saveId: 'save-1', stage: 'saved', onBack: () => {},
  narrated: false, editedCount: 2, chip: <span data-chip="">Canon</span>, updated: DAY, created: CREATED };
const NOT_IN_THE_ROW = ['Village', 'population 633', 'River', 'River route', 'Simulated'];
const leaves = (c) => [...c.querySelectorAll('.lk-db *')].filter((e) => e.children.length === 0).map((e) => e.textContent.trim()).filter(Boolean);

afterEach(() => cleanup());

describe('THE ONE ROW on the maker\'s own page', () => {
  test('the name, the standing\'s words, the chip and the count; no kind, no population, no route, no "Raw"', () => {
    const { container } = render(<DossierBar {...MAKER} />);
    const words = leaves(container);
    // positive controls: the name, the threat's and the stress's words, the chip and the count are printed
    expect(container.querySelector('.lk-db__name').textContent).toBe('Erdenkul');
    expect(words).toEqual(expect.arrayContaining(['Embattled region', 'Famine', 'Canon']));
    expect(words.join(' ')).not.toContain('hand edit'); // anchored: the same row is found to hold its words on the line above (RE-AIMED, row 459)
    for (const w of NOT_IN_THE_ROW) expect(words, w).not.toContain(w); // anchored: the same row is found to hold its words above
    expect(container.textContent).not.toMatch(/population|Raw|\b633\b/); // anchored: the same container is found to hold the name "Erdenkul" above
    expect(container.querySelector('.lk-db__tier')).toBeNull();
    // one row: the name's line is laid open into the row that holds the facts
    const row = container.querySelector('.lk-db__id--row');
    expect(row).not.toBeNull();
    expect(row.contains(container.querySelector('.lk-db__name'))).toBe(true);
    expect(row.contains(container.querySelector('[data-chip]'))).toBe(true);
  });

  test('a narrated town where no choice is drawn: "Enhanced" with its hint stays', () => {
    const { container } = render(<DossierBar {...MAKER} narrated />);
    const n = [...container.querySelectorAll('span')].filter((e) => e.textContent === 'Enhanced');
    expect(n).toHaveLength(1);
    expect(n[0].getAttribute('title')).toBeNull(); // RE-AIMED (WORDS 2, group A row 9): the hover note is cut
  });

  test('"Last updated" and the day at the right end, in the visitor\'s end\'s letters, once', () => {
    const { container } = render(<DossierBar {...MAKER} />);
    const end = container.querySelectorAll('.lk-db__updated');
    expect(end).toHaveLength(1);
    expect(end[0].textContent).toBe(`Last updated ${DAY}`);
    const days = end[0].parentElement; // RE-AIMED (2026-12-23): the end holds two lines, the day of creation above
    expect(days.classList.contains('lk-db__end')).toBe(true);
    expect(days.parentElement.classList.contains('lk-db')).toBe(true);
  });

  test('"Created on" and its day stand above "Last updated", two lines of the same end, the two days different', () => {
    const { container } = render(<DossierBar {...MAKER} />);
    const days = container.querySelector('.lk-db__days');
    expect([...days.children].map((e) => e.textContent)).toEqual([`Created on ${CREATED}`, `Last updated ${DAY}`]);
    expect(CREATED).not.toBe(DAY);
    const sheet = read('src/components/organic/dossierBar.css');
    expect(sheet, 'one above the other').toMatch(/\.lk-db__days \{ flex-flow: column nowrap; align-items: flex-end;[^}]*line-height: 1\.3; \}/);
    expect(sheet, 'from the left on a phone').toMatch(/@media \(max-width: 640px\) \{ \.lk-db__days \{ align-items: flex-start;/);
  });

  test('a day of creation that is not known: no "Created on" line, and "Last updated" as before', () => {
    const { container } = render(<DossierBar {...MAKER} created={null} />);
    expect([...container.querySelector('.lk-db__days').children].map((e) => e.textContent)).toEqual([`Last updated ${DAY}`]);
  });

  test('a settlement not yet canon prints no "Saved" and nothing in its place; a canon one prints "Canon" and its count of events', () => {
    const bar = () => render(<DossierBar {...MAKER} settlement={{ ...TOWN, config: {} }} stressObj={null} chip={<PhaseBadge chipOnly deskSize={14} />} />).container;
    const saved = bar();
    expect(saved.textContent, 'positive control: the bar and its end are drawn').toBe(`ErdenkulCreated on ${CREATED}Last updated ${DAY}`);
    expect(saved.textContent).not.toMatch(/Saved|Draft/); // anchored: the bar's whole text is asserted on the line above
    expect(saved.querySelector('.lk-db__facts').childNodes, 'an empty line of facts, which the sheet does not draw').toHaveLength(0);
    cleanup();
    Object.assign(lifecycle, { phase: 'canon', eventLog: [{}, {}] });
    const canon = bar();
    Object.assign(lifecycle, { phase: 'draft', eventLog: [] });
    expect(canon.querySelector('.lk-db__facts').textContent).toBe('Canon\u00B7 2 events');
    expect(canon.querySelector('.lk-db__created').textContent).toBe(`Created on ${CREATED}`);
  });

  test('the seal is drawn at 30 px in the row (from 38; never under 28)', () => {
    const { container } = render(<DossierBar {...MAKER} />);
    const svg = container.querySelector('.lk-db__seal svg');
    expect(svg).not.toBeNull();
    const size = Number(svg.getAttribute('width'));
    expect(size).toBe(30);
  });
});

describe('WHERE "LAST UPDATED" IS NOT PRINTED (no page another person reads prints the date)', () => {
  const none = (el, what) => {
    const { container } = render(el);
    expect(container.querySelector('.lk-db__name'), `${what}: positive control, the bar is drawn`).not.toBeNull();
    // anchored: the bar's name is asserted drawn on the line above
    expect(container.textContent, what).not.toContain('Last updated');
    // anchored: the bar's name is asserted drawn above
    expect(container.textContent, what).not.toContain('Created on');
    expect(container.querySelector('.lk-db__updated'), what).toBeNull();
    cleanup();
  };
  test('the player view, a reader\'s shared page, a Gallery visitor\'s page and the maker\'s preview, even if a date were handed', () => {
    none(<DossierBar {...MAKER} playerView />, 'the player view');
    none(<DossierBar settlement={TOWN} stressObj={STRESS} readOnly saveId={null} updated={DAY} created={CREATED} />, 'a reader\'s shared page');
    none(<DossierBar settlement={TOWN} stressObj={STRESS} readOnly saveId={null} updated={DAY} created={CREATED} visit={{ name: 'Erdenkul', facts: ['Hills'], end: ['Shared Dec 1, 2026', '4 views'] }} />, 'a Gallery visitor\'s page');
    none(<DossierBar settlement={TOWN} stressObj={STRESS} readOnly saveId={null} updated={DAY} created={CREATED} word="Preview" />, 'the maker\'s preview');
    none(<DossierBar {...MAKER} updated={null} />, 'no save\'s day handed');
  });
  test('the hosts: the saved page alone hands the day; Create\'s draft mounts no bar; the readers\' hosts hand none', () => {
    const oc = read('src/components/OutputContainer.jsx');
    expect(oc).toContain('barVisit = null, barWord = null, barUpdated = null, barCreated = null }) {');
    expect(oc).toContain('visit={barVisitLive} word={barWord} updated={barUpdated} created={barCreated} />');
    expect(oc).toContain('{hideHeader ? null : ('); // Create's draft is the hideHeader host: no bar
    const hero = read('src/components/settlementDetail/SettlementDossierHero.jsx');
    expect(hero).toContain('barUpdated={updated} barCreated={created}');
    const detail = read('src/components/SettlementDetail.jsx');
    expect(detail).toContain('updated={formatDate(detail?.saveData?.timestamp ?? detail?.saveData?.savedAt) || null}');
    // the row's own day; the day of the first save where the entry has no such field; a day the read did not know stays unknown
    expect(detail).toContain('created={formatDate(detail?.saveData?.createdAt === undefined ? detail?.saveData?.savedAt : detail.saveData.createdAt) || null}');
      for (const p of ['src/components/PublicDossierView.jsx', 'src/components/gallery/ReaderPreview.jsx', 'src/components/gallery/GalleryDetail.jsx',
        'src/components/generate/WizardOutputToolbar.jsx']) {
        expect(read(p), p).toMatch(/export /);
        expect(read(p), p).not.toMatch(/barUpdated|updated=\{|barCreated|created=\{/); // anchored: the same source is found to hold an export on the line above
      }
  });
  test('the day\'s form: the Gallery\'s; no save or a date that does not parse gives nothing, never "Invalid Date"', () => {
    expect(formatDate(Date.UTC(2026, 11, 6, 12))).toBe(DAY);
    expect(formatDate('2026-12-06T12:00:00Z')).toBe(DAY);
    for (const bad of [undefined, null, '', 'not a date', NaN]) expect(formatDate(bad), String(bad)).toBe('');
  });
});

describe('A GALLERY VISITOR\'S BAR KEEPS ITS WORDS, ITS ROWS AND ITS HEIGHT', () => {
  test('the kind, the population and the route as they were; the seal at 38 px; no row of the owner\'s', () => {
    const { container } = render(<DossierBar settlement={TOWN} stressObj={STRESS} readOnly saveId={null}
      visit={{ name: 'Erdenkul', facts: ['Hills'], end: ['Shared Dec 1, 2026', '4 views'] }} />);
    const words = leaves(container);
    expect(container.querySelector('.lk-db__tier').textContent).toBe('Village'); // RE-AIMED (NEW WORDS 4, row 258): the dot stands before the next fact
    expect(words).toEqual(expect.arrayContaining(['population 633', 'River', 'Hills', 'Embattled region', 'Famine']));
    expect(container.querySelector('.lk-db__id--row')).toBeNull();
    expect(Number(container.querySelector('.lk-db__seal svg').getAttribute('width'))).toBe(38);
  });
});
