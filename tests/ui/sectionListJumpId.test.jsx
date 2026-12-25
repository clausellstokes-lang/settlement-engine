/**
 * @vitest-environment jsdom
 *
 * sectionListJumpId.test.jsx: since 2026-12-25 THE FIELD IS GONE, and each of the row's two presses, "Jump to" and "Actions", is bound to its own lines (below). It was (EDIT TABS 5, unit R1, by the chair's message of 06:18 UTC on 2026-12-19): THE BOOKMARK'S JUMP FIELD
 * HAS THE SAME ID ON A SECOND MOUNT, its label still bound to it; and two lists in one document, at two places, hold two ids.
 * The list is `src/components/organic/SectionList.jsx`; its place is handed by its caller (`organic/DossierRail.jsx`).
 */
import React from 'react';
import { afterEach, describe, expect, test } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import SectionList from '../../src/components/organic/SectionList.jsx';
import useRowActions from '../../src/components/organic/useRowActions.js';

afterEach(cleanup);

const page = () => <section><h2 id="one" className="lk-sechead__text">One</h2><p>words</p></section>;
/** What names a thing for the ear in a list or a row, beside the page's own heads: every id and every binding to one. @param {Element} root */
const bound = (root) => [...root.querySelectorAll('.lk-sl-list, .lk-sl-list *, .lk-sl-jump, .lk-sl-jump *')]
  .flatMap((el) => ['id', 'for', 'aria-controls', 'aria-labelledby'].map((a) => el.getAttribute(a))).filter(Boolean);
/** The row's two presses and what each unfolds, bound by the id the hook mints (organic/useRowActions.js), as organic/DossierRail.jsx draws them. */
function Row() {
  const [jump, acts] = [useRowActions(), useRowActions()];
  const press = (its, words) => <details ref={its.pressRef}><summary aria-controls={its.id}>{words}</summary></details>;
  const menu = (its, list = null) => <div id={its.id} ref={its.listRef} hidden={!its.open}>{list}</div>;
  return (
    <SectionList name="Overview" dossier more={press(acts, 'Actions')} below={menu(acts)}
      row={{ open: jump.open, fold: jump.fold, press: press(jump, 'Jump to'), menu: (list) => menu(jump, list) }}>{page()}</SectionList>
  );
}

// RE-AIMED (the owner's word of 2026-12-25 on the field "Jump to" of a small window, "remove it"): the field, its id and its label are gone. What is
// held is that no field takes their place, and that each of the row's two presses keeps a binding of its own where two rows stand in one document
describe('R1: the jump field is gone, and what stands in the row is bound to its own', () => {
  test('a first and a second mount draw the same list, with no field, no label and no id of the list\'s own', () => {
    const first = render(<SectionList name="Overview" dossier>{page()}</SectionList>);
    const list = first.container.querySelector('nav.lk-sl-list').outerHTML;
    expect(first.container.querySelector('nav.lk-sl-list').textContent, 'the list stands').toBe('PagesOne');
    expect(first.container.querySelectorAll('select, label')).toHaveLength(0);
    expect(bound(first.container)).toEqual([]);
    first.unmount();
    render(<div>before</div>);
    const second = render(<SectionList name="Overview" dossier>{page()}</SectionList>);
    expect(second.container.querySelector('nav.lk-sl-list').outerHTML).toBe(list);
  });
  test('two rows in one document: four ids, each press bound to its own lines', () => {
    const { container } = render(<div><div data-at="a"><Row /></div><div data-at="b"><Row /></div></div>);
    const ids = ['a', 'b'].flatMap((at) => {
      const root = container.querySelector(`[data-at="${at}"]`);
      const presses = [...root.querySelectorAll('.lk-sl-jump summary')];
      expect(presses.map((s) => s.textContent)).toEqual(['Jump to', 'Actions']);
      return presses.map((s) => {
        const id = s.getAttribute('aria-controls');
        expect(id).toBeTruthy();
        expect(root.querySelectorAll(`[id="${id}"]`), 'its own lines').toHaveLength(1);
        return id;
      });
    });
    expect(new Set(ids).size).toBe(4);
    for (const id of ids) expect(document.querySelectorAll(`[id="${id}"]`)).toHaveLength(1);
  });
});
