/** @vitest-environment jsdom */
/**
 * LOOK PANELS 2, part 2: THE DIALOG AND ITS CLOSE IN THE NEW LOOK (the guard of the shared parts' mount).
 *
 * The owner's order of 2026-12-14 ("get rid of the old look now in favor for the new look on all surfaces") and the
 * look's laws: no filled box, no rounded corner, no shadow, no icon that is not a logo. T-42 point 4 (c) and (d): a
 * control that was an icon alone prints a word, the shortest plain word its spoken name begins with, its spoken name
 * unchanged; the dialog's close and every sheet's close drawn by the shared dialog part read "Close". The shared dialog
 * (`primitives/Dialog.jsx`: ConfirmDialog, ChoiceDialog, TextInputDialog) and the shared door (`primitives/DialogClose.jsx`)
 * are rebuilt once; THE MAP KEEPS ITS OLD FORM by the part's own option, the icons' gate (`useIconsOn`), which only the
 * map's subtree opens.
 */
import { describe, test, expect, afterEach } from 'vitest';
import { render, cleanup, fireEvent } from '@testing-library/react';
import { ConfirmDialog, ChoiceDialog, TextInputDialog } from '../../src/components/primitives/Dialog.jsx';
import DialogClose from '../../src/components/primitives/DialogClose.jsx';
import { IconsContext } from '../../src/components/primitives/IconsContext.js';

afterEach(cleanup);

function noBox(el, what) {
  expect(el, what).not.toBeNull();
  expect(['', 'transparent', 'initial'], `${what}: no filled box`).toContain(el.style.backgroundColor);
  expect(['', 'none', 'transparent'], `${what}: no filled box`).toContain(el.style.background);
  expect(['', '0', '0px'], `${what}: no rounded corner`).toContain(el.style.borderRadius);
  expect(['', 'none'], `${what}: no shadow`).toContain(el.style.boxShadow);
}

const inMap = (node) => <IconsContext.Provider value={true}>{node}</IconsContext.Provider>;

describe('the shared dialog in the new look', () => {
  test('the plate: paper on the dimmed page, the root hairline its edge, no corner, no shadow; its head no fill and no icon', () => {
    const v = render(<ConfirmDialog open title="Mark settlement as canon?" body="Future changes." onConfirm={() => {}} onCancel={() => {}} />);
    const plate = v.getByRole('dialog');
    // RE-AIMED (PAPER 9, (11) (a); the owner's word "no straight edges in the paper"): the plate's edge, the root hairline ('1px solid
    // var(--oc-ink-hairline)' on the plate), is LAID ASIDE: the wrapper round the plate wears the pop-up's mark and keeps the line's width,
    // transparent; the plate inside has no line of its own. Inside the map's gate the old form's pin below is untouched.
    expect(plate.parentElement.style.border).toBe('1px solid transparent');
    expect(plate.parentElement.className).toBe('paper-pop');
    expect(plate.style.border).toBe('');
    expect(['', '0', '0px']).toContain(plate.style.borderRadius);
    expect(['', 'none']).toContain(plate.style.boxShadow);
    const head = plate.querySelector('header');
    noBox(head, 'the head');
    expect(head.style.borderBottom).toBe('1px solid var(--oc-ink-hairline)');
    expect(plate.querySelectorAll('svg').length, 'no icon in the dialog').toBe(0);
  });

  test('the close prints the word "Close", its spoken name unchanged, and still closes', () => {
    let closed = 0;
    const v = render(<ConfirmDialog open title="Reset?" onConfirm={() => {}} onCancel={() => { closed += 1; }} />);
    const close = v.getByRole('button', { name: 'Close' });
    expect(close.textContent).toBe('Close');
    noBox(close, 'the close');
    // anchored: getByRole throws when the dialog is not drawn, and its close is asserted to read 'Close' above
    expect(v.getByRole('dialog').textContent).not.toContain('×');
    fireEvent.click(close);
    expect(closed).toBe(1);
  });

  test('a choice is an entry ruled off, not a rounded filled box; the field has no corner and no fill', () => {
    const v = render(<ChoiceDialog open title="Which?" choices={[{ id: 'a', label: 'First', description: 'One.' }]} onChoose={() => {}} onCancel={() => {}} />);
    noBox(v.getByRole('button', { name: /First/ }), 'the choice');
    cleanup();
    const w = render(<TextInputDialog open title="Name" label="Name" onConfirm={() => {}} onCancel={() => {}} />);
    noBox(w.getByRole('textbox'), 'the field');
  });

  test('THE MAP KEEPS ITS OLD FORM: inside the icons\' gate the head keeps its mark and the close its drawn cross', () => {
    const v = render(inMap(<ConfirmDialog open title="Delete the route?" onConfirm={() => {}} onCancel={() => {}} />));
    const close = v.getByRole('button', { name: 'Close' });
    expect(close.textContent).not.toBe('Close');
    expect(v.getByRole('dialog').querySelectorAll('svg').length).toBeGreaterThan(0);
  });
});

describe('the shared door (DialogClose) in the new look', () => {
  test('it prints "Close"; the spoken name keeps its subject; no drawn cross', () => {
    let closed = 0;
    const v = render(<DialogClose onClose={() => { closed += 1; }} subject="feedback" />);
    const door = v.getByRole('button', { name: 'Close feedback' });
    expect(door.textContent).toBe('Close');
    noBox(door, 'the door');
    fireEvent.click(door);
    expect(closed).toBe(1);
  });

  test('THE MAP KEEPS ITS OLD FORM: inside the icons\' gate the door is the drawn cross it was', () => {
    const v = render(inMap(<DialogClose onClose={() => {}} />));
    expect(v.getByRole('button', { name: 'Close' }).textContent).toBe('×');
  });
});
