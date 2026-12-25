/**
 * @vitest-environment jsdom
 *
 * sectionListJumpId.test.jsx (EDIT TABS 5, unit R1, by the chair's message of 06:18 UTC on 2026-12-19): THE BOOKMARK'S JUMP FIELD
 * HAS THE SAME ID ON A SECOND MOUNT, its label still bound to it; and two lists in one document, at two places, hold two ids.
 * The list is `src/components/organic/SectionList.jsx`; its place is handed by its caller (`organic/DossierRail.jsx`).
 */
import React from 'react';
import { afterEach, describe, expect, test } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import SectionList from '../../src/components/organic/SectionList.jsx';

afterEach(cleanup);

const page = () => <section><h2 id="one">One</h2><p>words</p></section>;
/** The jump field's select and the label bound to it, in a container. @param {HTMLElement} root */
function jump(root) {
  const select = /** @type {HTMLSelectElement|null} */ (root.querySelector('.lk-sl-jump select'));
  expect(select, 'the jump field stands').not.toBeNull();
  const label = root.querySelector('.lk-sl-jump label');
  return { id: select?.id, label: label?.getAttribute('for') };
}

describe('R1: the jump field\'s id is stable from mount to mount', () => {
  test('the same id on a second mount, the label bound to it', () => {
    const first = render(<SectionList name="Overview" dossier place="saved">{page()}</SectionList>);
    const a = jump(first.container);
    expect(a.id).toBeTruthy();
    expect(a.label).toBe(a.id);
    first.unmount();
    render(<div>before</div>);
    const second = render(<SectionList name="Overview" dossier place="saved">{page()}</SectionList>);
    const b = jump(second.container);
    expect(b.id).toBe(a.id);
    expect(b.label).toBe(b.id);
  });
  test('two lists in one document, at two places: two ids, each label bound to its own', () => {
    const { container } = render(<div>
      <div data-at="a"><SectionList name="Overview" dossier place="saved">{page()}</SectionList></div>
      <div data-at="b"><SectionList name="Overview" dossier place="visit">{page()}</SectionList></div>
    </div>);
    const a = jump(/** @type {HTMLElement} */ (container.querySelector('[data-at="a"]')));
    const b = jump(/** @type {HTMLElement} */ (container.querySelector('[data-at="b"]')));
    expect(a.id).not.toBe(b.id);
    expect(a.label).toBe(a.id);
    expect(b.label).toBe(b.id);
    expect(document.querySelectorAll(`[id="${a.id}"]`).length).toBe(1);
  });
});
