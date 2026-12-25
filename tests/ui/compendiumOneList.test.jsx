/**
 * @vitest-environment jsdom
 *
 * tests/ui/compendiumOneList.test.jsx: THE COMPENDIUM'S ONE LIST OF NAMES (second pass, rows 1243, 1244, 1249 to 1251, 1259, 1260).
 *
 * The front page's search, the A to Z and each entry's own address read one list (domain/compendium/searchIndex.js), made from the
 * lists the pages print. THE GUARANTEE: every name every open section prints is found by that name, with either apostrophe, and
 * opens at itself, its text in view. A page that gains a name the list does not hold reds this.
 */
import { describe, it, expect, afterEach, vi } from 'vitest';
// The Calamity section is hidden as the build stands since 2026-12-25 (compendiumCalamityShown): its names are read here with its switch on.
vi.hoisted(() => { vi.stubEnv('VITE_COMPENDIUM_CALAMITY_SHOWN', 'true'); });
import { render, cleanup, fireEvent, act } from '@testing-library/react';
// The Calamity section is hidden as the build stands (the owner, 2026-12-25; its HIDDEN branch: compendiumCalamityHidden.test.jsx): its
// names are held here with the switch set on before the list is built, so the guarantee stands for the day it is shown.
vi.hoisted(() => { vi.stubEnv('VITE_COMPENDIUM_CALAMITY_SHOWN', 'true'); });
import CompendiumPanel from '../../src/components/CompendiumPanel.jsx';
import { matchCompendium } from '../../src/components/compendium/CompendiumGlobalSearch.jsx';
import { compendiumGlobalSearchIndex } from '../../src/components/compendium/institutionSearchEntries.js';
import { landingOf } from '../../src/components/compendium/CompendiumRoll.jsx';
import { COMPENDIUM_INDEX } from '../../src/domain/compendium/searchIndex.js';
import { COMPENDIUM_SECTIONS, sectionSlugForTab } from '../../src/lib/compendiumSections.js';

afterEach(() => { cleanup(); vi.useRealTimers(); window.history.replaceState(null, '', '/'); });

const LIST = compendiumGlobalSearchIndex();
// Hidden as the build stands (the maker's own page, the Operations section), and the A to Z, which prints the list itself.
const OPEN = COMPENDIUM_SECTIONS.filter((s) => !['custom', 'operations', 'az'].includes(s.tab));
/** A name as a row prints it, without the note a page sets after it ("Realistic Regional · default"). */
const printed = (el) => (el.firstChild?.textContent || '').trim().replace(/ \(the default\)$/, '');
const curl = (s) => s.replace(/'/g, '\u2019');
const straight = (s) => s.replace(/\u2019/g, "'");

describe('every name every open section prints is one entry of the list', () => {
  for (const { slug, tab } of OPEN) {
    it(`${slug}: found by its name with either apostrophe, and opened at itself`, () => {
      const { container } = render(<CompendiumPanel standalone routeSection={slug} />);
      const rows = [...container.querySelectorAll('.cx-roll > li .cx-name, dl.sg-fields dt')];
      expect(rows.length, slug).toBeGreaterThan(5);
      const mine = LIST.filter((e) => e.tab === tab);
      // where each entry of this section lands
      const landed = new Map(mine.map((e) => [landingOf(e.anchor), e]));
      for (const el of rows) {
        const name = printed(el);
        const entry = landed.get(el.closest('li, .sg-fields > div'));
        expect(entry?.term, `${slug}: "${name}" opens at itself`).toBe(name);
        for (const typed of [curl(name), straight(name)]) expect(matchCompendium(typed, LIST), `${slug}: "${typed}" is found`).toContain(entry);
      }
      // and the list holds nothing of this section that the section does not print
      expect(mine.filter((e) => !landingOf(e.anchor)).map((e) => e.id)).toEqual([]);
    });
  }

  it('the words a reader meets on a settlement\'s page are found, and the four names no page prints are gone', () => {
    const first = (q) => matchCompendium(q, LIST)[0];
    for (const [q, kind] of [['Struggling', 'Prosperity'], ['Secure', 'Food security'], ['Tolerated', 'Public legitimacy'], ['Desert', 'Size and region'],
      ['Norse-inspired', 'Magic and religion'], ['Under siege', 'Crisis'], ['Wartime', 'Crisis'], ['Disease outbreak', 'Crisis'], ['Coup', 'Powers and people']]) {
      expect([q, matchCompendium(q, LIST).find((e) => e.term === q)?.category]).toContain(q);
      expect(first(q)?.term.toLowerCase(), q).toContain(q.toLowerCase());
      expect(matchCompendium(q, LIST).some((e) => e.term === q && [kind, 'Magic legality'].includes(e.category)), q).toBe(true);
    }
    const terms = new Set(LIST.map((e) => e.term));
    expect(terms.has('Famine')).toBe(true);
    for (const gone of ['Advance Time', 'The Chronicle', 'The Living Pantheon', 'The Self-Ending War', 'Prosperity Tiers', 'Coherence Check', 'Plague', 'Siege']) expect(terms.has(gone), gone).toBe(false);
  });
});

describe('an entry\'s own address opens the page at the entry', () => {
  const open = (props) => {
    vi.useFakeTimers();
    const seen = [];
    const spy = vi.fn(function scroll() { seen.push(this); });
    const had = Element.prototype.scrollIntoView;
    Element.prototype.scrollIntoView = spy;
    const { container } = render(<CompendiumPanel standalone {...props} />);
    act(() => { vi.advanceTimersByTime(500); });
    Element.prototype.scrollIntoView = had;
    return { container, seen };
  };
  for (const [id, name] of [['arch-mining-colony', 'Mining colony'], ['stress-famine', 'Famine'], ['rel-cold-war', 'Cold war'], ['level-stability-critical', 'Critical'], ['level-strain-critical', 'Critical']]) {
    it(id, () => {
      const { seen } = open({ routeEntry: id });
      const at = seen.at(-1);
      expect(printed(at.querySelector('.cx-name'))).toBe(name);
      expect(at.querySelector('.cx-body').textContent.length).toBeGreaterThan(0);
      const heading = at.closest('section').querySelector('h2')?.textContent;
      if (id.startsWith('level-')) expect(heading).toBe(id.includes('stability') ? 'Health' : 'Foundations');
    });
  }
  it('a press in the A to Z names the entry in its address', () => {
    const { container } = render(<CompendiumPanel standalone routeSection="a-z" />);
    const link = [...container.querySelectorAll('#az a')].find((a) => a.textContent === 'Safe province capital');
    expect(link.getAttribute('href')).toBe('/compendium/powers#arch-safe-province-capital');
    for (const e of COMPENDIUM_INDEX.slice(0, 40)) expect([...container.querySelectorAll('#az a')].some((a) => a.getAttribute('href') === `/compendium/${sectionSlugForTab(e.tab)}#${e.anchor}`), e.id).toBe(true);
  });
});

describe('the front page\'s search', () => {
  it('finds mages\u2019 guild with the curled mark a phone types and the straight one, and prints a mark where a name waits on a closed door', () => {
    const { container } = render(<CompendiumPanel standalone />);
    const field = container.querySelector('#cx-global-search');
    const options = (q) => { fireEvent.change(field, { target: { value: q } }); return [...container.querySelectorAll('[role="option"]')]; };
    for (const q of ['mages\u2019 guild', "mages' guild"]) expect(options(q).map((o) => o.querySelector('.cx-opt-term').textContent.replace('\u2019', "'")), q).toContain("Mages' guild");
    expect(options('Momentum')[0].querySelectorAll('[data-under-development-mark]')).toHaveLength(1);
    expect(options('Famine')[0].querySelectorAll('[data-under-development-mark]')).toHaveLength(0);
  });
});
