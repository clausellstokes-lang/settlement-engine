/** @vitest-environment jsdom */
/**
 * tests/ui/edgeSeeds.test.jsx: AN EDGE LAID COSTS ONE READING (EDGES 1, src/lib/edgeSeeds.js). The home page turns twenty-two images at a load: all
 * are taken off, all read in one pass, then all written, with one listener for the width; at the first edge nothing is read and nothing laid.
 */
import React, { useRef } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { layDarkBand, useTurnedEdges } from '../../src/lib/edgeSeeds.js';
import { DARK_SALTS, FOG_EDGES } from '../../src/design/edgeSalts.js';

const PROPS = ['--paper-forge', '--paper-voice', '--paper-realm', '--paper-commons', ...FOG_EDGES.map((e) => `--fog-${e}`)];
const image = (seed) => `url("data:image/svg+xml,seed%3D%22${seed}%22")`;

function Sheets({ salt }) {
  const ref = useRef(null);
  useTurnedEdges(ref, Object.fromEntries(PROPS.map((p) => [p, salt])));
  return <div ref={ref} data-testid="sheets" />;
}

/** The order of what is done to the styles, and the listeners standing. */
function watched() {
  const log = [], listeners = new Set();
  const real = window.getComputedStyle.bind(window);
  vi.spyOn(window, 'getComputedStyle').mockImplementation((el, pseudo) => { log.push('styles'); const cs = real(el, pseudo); return new Proxy(cs, { get: (t, k) => (k === 'getPropertyValue' ? () => { log.push('read'); return image(100); } : Reflect.get(t, k)) }); });
  const write = CSSStyleDeclaration.prototype.setProperty;
  vi.spyOn(CSSStyleDeclaration.prototype, 'setProperty').mockImplementation(function set(...a) { log.push('write'); return write.apply(this, a); });
  window.matchMedia = vi.fn(() => ({ matches: false, addEventListener: (_, f) => listeners.add(f), removeEventListener: (_, f) => listeners.delete(f) }));
  return { log, listeners };
}
afterEach(() => { cleanup(); vi.restoreAllMocks(); delete window.matchMedia; });

describe('an edge laid costs one reading', () => {
  it('the home page\'s images: the styles worked out once, every reading before the first writing, one listener, all taken off again', () => {
    expect(PROPS).toHaveLength(22);
    const { log, listeners } = watched();
    const { getByTestId, unmount } = render(<Sheets salt={7} />);
    const el = getByTestId('sheets');
    expect(log.filter((k) => k === 'styles')).toHaveLength(1);
    expect(log.filter((k) => k !== 'styles').join(' ')).toBe([...PROPS.map(() => 'read'), ...PROPS.map(() => 'write')].join(' '));
    expect(listeners.size).toBe(1);
    for (const p of PROPS) expect(el.style.getPropertyValue(p)).toBe(image(107));
    unmount();
    expect(listeners.size).toBe(0);
    for (const p of PROPS) expect(el.style.getPropertyValue(p)).toBe('');
  });
  it('at the first edge nothing is read, written or listened for', () => {
    const { log, listeners } = watched();
    render(<Sheets salt={0} />);
    expect(log).toEqual([]);
    expect(listeners.size).toBe(0);
  });
  it('a dark band: read on an element that wears the page\'s mark, which is gone again', () => {
    const { log } = watched();
    const bar = document.body.appendChild(document.createElement('div'));
    const back = layDarkBand(bar, 3);
    expect(bar.style.getPropertyValue('--dark-turned')).toBe(image(100 + DARK_SALTS[3][1])); // its one seed is the last, the foot's
    expect(document.querySelectorAll('.page-wash')).toHaveLength(0);
    // (two writes more than the image: a turned band is cut by slices of its own)
    expect(log).toEqual(['styles', 'read', 'write', 'write', 'write']);
    expect(['slice', 'band'].map((k) => bar.style.getPropertyValue(`--dark-${k}`))).toEqual(['var(--wash-dark-slice-in)', 'var(--wash-dark-band-in)']);
    back();
    for (const k of ['turned', 'slice', 'band']) expect(bar.style.getPropertyValue(`--dark-${k}`)).toBe('');
    layDarkBand(bar, 0)();
    expect(bar.style.getPropertyValue('--dark-slice'), 'the first band is cut as it was').toBe('');
    bar.remove();
  });
});
