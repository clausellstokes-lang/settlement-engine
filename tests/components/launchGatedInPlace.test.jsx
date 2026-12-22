/** @vitest-environment jsdom */
/**
 * launchGatedInPlace.test.jsx: THE LAUNCH TEASER'S TWO POP-UPS MOVE INTO THE PAGE (POP-UPS 8, unit (8) MONEY, $3 and $4; the
 * owner's order of 13:01:52 UTC on 2026-12-20: the sign-in is the one pop-up the site keeps). Word for word.
 * $3: a press on a gated control unfolds, under the control in the page's flow, "Available at launch", the one sentence and
 *     "OK": no dimmed ground, no portal, no dialog, no Close mark. OK or Escape inside folds it, the mark back on the control.
 *     THE GATE IS NOT WEAKENED: the control's own handler never fires, and a press inside the part fires nothing either.
 * $4: no pill is drawn on hover or focus; its words stay the control's description, never drawn as a layer.
 */
import { describe, it, expect, vi, afterEach } from 'vitest';
import.meta.env.VITE_LAUNCH_CONTROLS_SHOWN = 'true';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import Button from '../../src/components/primitives/Button.jsx';
import LaunchGatedExport from '../../src/components/primitives/LaunchGatedExport.jsx';
import { AVAILABLE_AT_LAUNCH_SENTENCE } from '../../src/components/primitives/AvailableAtLaunchDialog.jsx';

afterEach(cleanup);
const WORDS = 'Available at launch';

function mount() {
  const onClick = vi.fn();
  const { container } = render(
    <div data-host>
      <LaunchGatedExport gated>
        <Button variant="info" size="sm" onClick={onClick}>Export PDF</Button>
      </LaunchGatedExport>
    </div>,
  );
  return { onClick, container, button: screen.getByRole('button', { name: 'Export PDF' }) };
}

describe('$3: the press unfolds the words in place', () => {
  it('unfolds under the control, in the flow: the title, the sentence and OK; no dialog, ground, portal or Close', () => {
    const { button, onClick, container } = mount();
    fireEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
    expect(screen.queryByRole('dialog')).toBeNull();
    const part = screen.getByRole('region', { name: WORDS });
    expect(container.contains(part)).toBe(true);
    expect(part.textContent).toContain(AVAILABLE_AT_LAUNCH_SENTENCE);
    expect(button.compareDocumentPosition(part) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    for (let el = part; el && el !== container; el = el.parentElement) expect(el.style.position, 'no fixed layer').not.toBe('fixed');
    expect(document.querySelector('.oc-m-warmdim')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Close' })).toBeNull();
    expect(screen.getByRole('button', { name: 'OK' })).toBeTruthy();
    expect(button.getAttribute('aria-haspopup')).toBeNull();
    expect(button.getAttribute('aria-expanded')).toBe('true');
  });
  it('OK folds it and the mark goes back to the control; the gate holds through every press', () => {
    const { button, onClick } = mount();
    button.focus();
    fireEvent.click(button);
    const part = screen.getByRole('region', { name: WORDS });
    fireEvent.click(part);
    expect(screen.getByRole('region', { name: WORDS })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'OK' }));
    expect(screen.queryByRole('region', { name: WORDS })).toBeNull();
    expect(document.activeElement).toBe(button);
    expect(onClick).not.toHaveBeenCalled();
  });
  it('Escape inside folds it', () => {
    const { button } = mount();
    fireEvent.click(button);
    fireEvent.keyDown(screen.getByRole('region', { name: WORDS }), { key: 'Escape' });
    expect(screen.queryByRole('region', { name: WORDS })).toBeNull();
  });
});

describe('$4: no pill on hover or focus', () => {
  it('hover and focus draw no layer; the words stay the control\'s description', () => {
    const { button } = mount();
    const id = button.getAttribute('aria-describedby');
    const desc = id ? document.getElementById(id) : null;
    expect(desc?.textContent).toBe(WORDS);
    fireEvent.mouseEnter(button.parentElement);
    fireEvent.focus(button);
    expect(screen.queryByRole('tooltip')).toBeNull();
    expect(desc.style.position).not.toBe('absolute');
    expect(desc.style.clip || desc.style.clipPath, 'drawn for no eye').toBeTruthy();
  });
});
