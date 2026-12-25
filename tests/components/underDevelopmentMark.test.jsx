/** @vitest-environment jsdom */
/**
 * underDevelopmentMark.test.jsx — THE MARK (src/components/UnderDevelopmentMark.jsx; the
 * doors are src/lib/underDevelopment.js, the owner's order of 2026-12-06).
 *
 * Guaranteed: while any door it names is closed the mark is the two words of
 * `doors.underDevelopment` as real text, italic, unbroken, in the gold for its ground (light:
 * gold-900; dark: gold-400), and
 * nothing else; while every door it names is open (the registry's module double,
 * tests/helpers/openDoors.js) it renders nothing.
 */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';

const H = vi.hoisted(() => ({ open: null }));

// THE ONE WAY A TEST OPENS A DOOR (tests/helpers/openDoors.js): a module double.
vi.mock('../../src/lib/underDevelopment.js', async (importOriginal) => {
  const actual = await importOriginal();
  const { openDoors } = await import('../helpers/openDoors.js');
  return { ...actual, doorClosed: (name) => openDoors(actual, H.open || []).doorClosed(name) };
});

import UnderDevelopmentMark from '../../src/components/UnderDevelopmentMark.jsx';
import { DOOR } from '../../src/lib/underDevelopment.js';
import { GOLD_B, GOLD_TXT_PAINTED } from '../../src/components/theme.js';
import { color } from '../../src/design/tokens.js';
import { t } from '../../src/copy/index.js';
import { dayOf } from '../helpers/dayColour.js';

/** A hex token as jsdom reports a computed colour. */
function rgb(hex) {
  const n = parseInt(dayOf(hex).slice(1), 16);
  return `rgb(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255})`;
}

function markIn(ui) {
  const { container } = render(<p>Advance time{ui}</p>);
  return { container, mark: container.querySelector('[data-under-development-mark]') };
}

beforeEach(() => { H.open = null; });
afterEach(() => { cleanup(); });

describe('the mark, door closed', () => {
  test('one closed door: the two words as real text after the line, italic, unbroken, gold text on light', () => {
    const { container, mark } = markIn(<UnderDevelopmentMark doors={DOOR.REALM} />);
    expect(mark).toBeTruthy();
    expect(t('doors.underDevelopment')).toBe('Under development');
    expect(mark.textContent).toBe('Under development');
    expect(container.textContent).toBe('Advance timeUnder development');
    expect(mark.style.fontStyle).toBe('italic');
    expect(mark.style.whiteSpace).toBe('nowrap');
    expect(mark.style.fontSize).toBe('inherit');
    expect(mark.style.fontFamily).toBe('inherit');
    expect(mark.style.textTransform).toBe('none');
    expect(dayOf(GOLD_TXT_PAINTED)).toBe(color['gold-900']);
    expect(mark.style.color).toBe(rgb(GOLD_TXT_PAINTED));
    expect(mark.getAttribute('aria-hidden')).toBeNull();
    expect(mark.querySelector('a,button,svg,img,[title]')).toBeNull();
    expect(mark.children.length).toBe(0);
  });

  test('dark ground: gold-400', () => {
    const { mark } = markIn(<UnderDevelopmentMark doors={DOOR.REALM} ground="dark" />);
    expect(dayOf(GOLD_B)).toBe(color['gold-400']);
    expect(mark.style.color).toBe(rgb(GOLD_B));
  });

  test('block: its own short line under a heading', () => {
    const { mark } = markIn(<UnderDevelopmentMark doors={DOOR.REALM} block />);
    expect(mark.style.display).toBe('block');
    expect(mark.textContent).toBe('Under development');
  });

  test('two doors, one opened: the mark still shows while either is closed', () => {
    H.open = [DOOR.REALM];
    const { mark } = markIn(<UnderDevelopmentMark doors={[DOOR.REALM, DOOR.CUSTOM_CONTENT]} />);
    expect(mark?.textContent).toBe('Under development');
  });
});

describe('the mark, door opened by the double', () => {
  test('one door opened: nothing renders', () => {
    H.open = [DOOR.REALM];
    const { container, mark } = markIn(<UnderDevelopmentMark doors={DOOR.REALM} ground="dark" />);
    expect(mark).toBeNull();
    expect(container.textContent).toBe('Advance time');
  });

  test('two doors, both opened: nothing renders', () => {
    H.open = [DOOR.REALM, DOOR.CUSTOM_CONTENT];
    const { mark } = markIn(<UnderDevelopmentMark doors={[DOOR.REALM, DOOR.CUSTOM_CONTENT]} />);
    expect(mark).toBeNull();
  });
});

describe('the mark is a leaf', () => {
  test('it imports the registry, the copy and the theme, and nothing else', async () => {
    const { readFileSync } = await import('node:fs');
    const { join } = await import('node:path');
    const src = readFileSync(join(process.cwd(), 'src/components/UnderDevelopmentMark.jsx'), 'utf8');
    const imports = [...src.matchAll(/from\s+'([^']+)'/g)].map((m) => m[1]).sort();
    expect(imports).toEqual(['../copy/index.js', '../lib/underDevelopment.js', './theme.js']);
  });
});
