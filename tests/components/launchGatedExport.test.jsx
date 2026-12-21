/** @vitest-environment jsdom */
/**
 * launchGatedExport.test.jsx - the launch teaser an export control becomes before launch.
 *
 * THE OWNER (2026-11-03): "Actually change it. Every purple gold button should say what ot is
 * but have a pill once hovered that says available at launch. Or opens a pop up ( everything
 * outside of the pop up goes dark opaque) that in theme that says available at launch. They can
 * click an okay button or the close button to the pop up or outside if the pop up to close it
 * and continue on."
 *
 * LaunchGatedExport wraps one control; AvailableAtLaunchDialog is what it unfolds.
 * RE-AIMED (POP-UPS 8, MONEY $3): the pop-up became a part in the page's flow under the control, word for word
 * (title, sentence, OK); each case that read the dialog reads the part at the same place.
 */
import { describe, it, expect, vi, afterEach } from 'vitest';
import.meta.env.VITE_LAUNCH_CONTROLS_SHOWN = 'true'; // the launch-locked controls drawn (lib/launchGate.js :: launchControlsShown; the owner's word of 2026-12-18)
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import Button from '../../src/components/primitives/Button.jsx';
import LaunchGatedExport from '../../src/components/primitives/LaunchGatedExport.jsx';
import { AVAILABLE_AT_LAUNCH_SENTENCE } from '../../src/components/primitives/AvailableAtLaunchDialog.jsx';

afterEach(cleanup);

const PILL = 'Available at launch';

function mount(gated = true) {
  const onClick = vi.fn();
  render(
    <LaunchGatedExport gated={gated}>
      <Button variant="info" size="sm" onClick={onClick}>Export PDF</Button>
    </LaunchGatedExport>,
  );
  return { onClick, button: screen.getByRole('button', { name: 'Export PDF' }) };
}

/** The tooltip pill that describes the control, by its aria-describedby. */
function describedPill(button) {
  const id = button.getAttribute('aria-describedby');
  return id ? document.getElementById(id) : null;
}

describe('LaunchGatedExport - a gated export keeps its label and wears the launch skin', () => {
  it('keeps its own label, is not disabled, and wears the launch skin', () => {
    const { button } = mount();
    expect(button.textContent).toBe('Export PDF');
    expect(button.disabled).toBe(false);
    expect(button.getAttribute('data-skin')).toBe('launch');
    // RE-AIMED ($3): aria-haspopup "dialog"; no pop-up, so aria-expanded "false" at rest.
    expect(button.getAttribute('aria-haspopup')).toBeNull();
    expect(button.getAttribute('aria-expanded')).toBe('false');
  });

  // RE-AIMED (POP-UPS 8, MONEY $4): the pill was shown (display block) on hover and hidden on leave; it is drawn for no eye
  // on hover and on leave alike (clipped, never a layer), its words still the control's description.
  it('is described by the Available-at-launch pill, drawn on no hover', () => {
    const { button } = mount();
    const pill = describedPill(button);
    expect(pill?.querySelector('[data-launch-pill]')?.textContent).toBe(PILL);
    const undrawn = (el) => el.style.clipPath === 'inset(50%)' && el.style.position !== 'absolute' && el.getAttribute('role') !== 'tooltip';
    expect(undrawn(pill)).toBe(true);
    fireEvent.mouseEnter(button.parentElement);
    expect(undrawn(pill)).toBe(true);
    fireEvent.mouseLeave(button.parentElement);
    expect(undrawn(pill)).toBe(true);
  });

  // RE-AIMED ($4): the pill was shown on keyboard focus too; it is drawn on no focus either.
  it('draws no pill on keyboard focus either', () => {
    const { button } = mount();
    const pill = describedPill(button);
    fireEvent.focus(button);
    expect(pill.style.clipPath).toBe('inset(50%)');
    expect(pill.style.display).toBe('block');
    fireEvent.blur(button);
    expect(pill.style.clipPath).toBe('inset(50%)');
  });

  // RE-AIMED ($3): a dialog named by the pill's words, aria-modal; a region of the page so named, nothing modal.
  it('a click unfolds the part and the control\'s own handler never fires', () => {
    const { button, onClick } = mount();
    fireEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
    const part = screen.getByRole('region', { name: PILL });
    expect(part.getAttribute('aria-modal')).toBeNull();
    expect(part.textContent).toContain(AVAILABLE_AT_LAUNCH_SENTENCE);
  });

  it('a touch press (no hover first) unfolds the part all the same', () => {
    const { button, onClick } = mount();
    fireEvent.touchStart(button);
    fireEvent.touchEnd(button);
    fireEvent.click(button);
    expect(screen.getByRole('region', { name: PILL })).toBeTruthy();
    expect(onClick).not.toHaveBeenCalled();
  });
});

// RE-AIMED ($3): the four ways out of the dialog (OK, the close mark, a press on the ground, Escape on the window) are the
// part's two (OK, Escape inside); the close mark and the ground are gone, and a press on the part folds nothing.
describe('AvailableAtLaunchDialog - the ways out of the part, and focus home', () => {
  it('OK folds it and focus returns to the control', () => {
    const { button, onClick } = mount();
    button.focus();
    fireEvent.click(button);
    const ok = screen.getByRole('button', { name: 'OK' });
    expect(document.activeElement && screen.getByRole('region', { name: PILL }).contains(document.activeElement)).toBe(true);
    fireEvent.click(ok);
    expect(screen.queryByRole('region', { name: PILL })).toBeNull();
    expect(document.activeElement).toBe(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('there is no close mark', () => {
    const { button } = mount();
    fireEvent.click(button);
    expect(screen.queryByRole('button', { name: 'Close' })).toBeNull();
  });

  it('there is no dimmed ground; a press on the part does not fold it, and the part is marked as the launch part', () => {
    const { button } = mount();
    fireEvent.click(button);
    const part = screen.getByRole('region', { name: PILL });
    fireEvent.mouseDown(part);
    fireEvent.click(part);
    expect(screen.getByRole('region', { name: PILL })).toBeTruthy();
    expect(part.getAttribute('data-launch-dialog')).toBe('');
    expect(document.querySelector('.oc-m-warmdim')).toBeNull();
  });

  it('Escape inside folds it', () => {
    const { button } = mount();
    fireEvent.click(button);
    fireEvent.keyDown(screen.getByRole('region', { name: PILL }), { key: 'Escape' });
    expect(screen.queryByRole('region', { name: PILL })).toBeNull();
  });
});

describe('LaunchGatedExport - an open export renders exactly as given', () => {
  it('not gated: no skin, no pill, no dialog, and the handler fires', () => {
    const { button, onClick } = mount(false);
    expect(button.getAttribute('data-skin')).toBeNull();
    expect(button.getAttribute('aria-describedby')).toBeNull();
    fireEvent.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.queryByRole('region', { name: PILL })).toBeNull();
  });
});
