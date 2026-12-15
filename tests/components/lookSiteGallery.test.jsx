/** @vitest-environment jsdom */
/**
 * lookSiteGallery.test.jsx (LOOK SITE 1, unit 3): THE GALLERY'S CONTROLS KEEP THE LOOK'S LAWS.
 *
 * 1. The control of segments (primitives/Segmented.jsx, one change every page takes) and the filter's chips take the
 *    form Create's own choice chips already have (generate/crChip.js): square, a hairline edge, the instrument's face;
 *    the chosen one inked (the strong ink for its ground and its rule, the page's tone for its letters) AND set
 *    heavier, so a choice is never told by a fill alone. No pill, no shadow. Each keeps its own size.
 * 2. A facet's count of chosen filters stays a number beside its head, without its gold pill.
 * 3. The count strip over the list keeps its words and its role, without a rounded corner or a shadow.
 * 4. No file under the map's directory draws the control of segments, so the map's look cannot move by it.
 * No word and no control moves.
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';

import Segmented from '../../src/components/primitives/Segmented.jsx';
import GallerySidebar from '../../src/components/gallery/GallerySidebar.jsx';
import GalleryTopbar from '../../src/components/gallery/GalleryTopbar.jsx';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');

beforeAll(() => {
  if (typeof window !== 'undefined' && !window.matchMedia) {
    window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  }
});
afterEach(() => cleanup());

const css = (prop, value) => { const el = document.createElement('div'); el.style[prop] = value; return el.style[prop]; };
const isSquare = (el) => ['', '0', '0px'].includes(el.style.borderRadius);
const noShadow = (el) => ['', 'none'].includes(el.style.boxShadow);

/** The chip's face as Create draws it: the chosen one inked and heavier, the rest the instrument's face. */
function expectChipFace(el, chosen) {
  expect(isSquare(el), 'square').toBe(true);
  expect(noShadow(el), 'no shadow').toBe(true);
  if (chosen) {
    expect(el.style.border).toBe(css('border', '1px solid var(--oc-ink-strong)'));
    expect(el.style.color).toBe(css('color', 'var(--sem-page-bg)'));
    expect(el.style.fontWeight).toBe('800');
  } else {
    expect(el.style.border).toBe(css('border', '1px solid var(--oc-btn-border)'));
    expect(el.style.color).toBe(css('color', 'var(--oc-btn-ink)'));
    expect(el.style.fontWeight).toBe('600');
  }
}

describe('the control of segments takes the form of Create\'s chips', () => {
  test('square, no fill on the group, no shadow, the chosen one inked and heavier; a press still chooses', () => {
    const onChange = vi.fn();
    render(<Segmented ariaLabel="Gallery tab" value="b" onChange={onChange}
      options={[{ id: 'a', label: 'Settlements' }, { id: 'b', label: 'Maps' }, { id: 'c', label: 'Campaigns' }]} />);
    const group = screen.getByRole('group', { name: 'Gallery tab' });
    expect(isSquare(group), 'the group is square').toBe(true);
    expect(group.style.background, 'the group has no fill').toBe('');
    expect(noShadow(group)).toBe(true);
    const chosen = screen.getByRole('button', { name: 'Maps' });
    expect(chosen.getAttribute('aria-pressed')).toBe('true');
    expect(chosen.style.background).toBe(css('background', 'var(--oc-ink-strong)'));
    expectChipFace(chosen, true);
    for (const name of ['Settlements', 'Campaigns']) {
      const other = screen.getByRole('button', { name });
      expect(other.getAttribute('aria-pressed')).toBe('false');
      expectChipFace(other, false);
    }
    fireEvent.click(screen.getByRole('button', { name: 'Campaigns' }));
    expect(onChange).toHaveBeenCalledWith('c');
  });

  test('no file under the map\'s directory draws it', () => {
    const files = [];
    const walk = (dir) => { for (const e of readdirSync(dir)) { const p = join(dir, e); if (statSync(p).isDirectory()) walk(p); else files.push(p); } };
    walk(join(ROOT, 'src/components/map'));
    expect(files.length).toBeGreaterThan(0);
    expect(files.filter((p) => readFileSync(p, 'utf8').includes('primitives/Segmented'))).toEqual([]);
  });
});

describe('the Gallery\'s filter: chips in Create\'s form, the count a number without its pill', () => {
  test('a chosen size is inked and heavier, an unchosen one is the instrument\'s face; the count is a bare number', () => {
    const onToggleArray = vi.fn();
    render(<GallerySidebar filters={{ tier: ['village'] }} onToggleArray={onToggleArray} onToggleBool={() => {}} onClear={() => {}} isSignedIn={false} />);
    const pressed = screen.getAllByRole('button').filter((b) => b.getAttribute('aria-pressed') === 'true');
    expect(pressed).toHaveLength(1);
    expectChipFace(pressed[0], true);
    const unpressed = screen.getAllByRole('button').filter((b) => b.getAttribute('aria-pressed') === 'false');
    expect(unpressed.length).toBeGreaterThan(3);
    for (const b of unpressed) expectChipFace(b, false);
    fireEvent.click(unpressed[0]);
    expect(onToggleArray).toHaveBeenCalled();

    const size = screen.getByRole('heading', { name: /^Size/ });
    const count = [...size.querySelectorAll('span')].find((s) => s.textContent === '1');
    expect(count, 'the count stays').toBeTruthy();
    expect(isSquare(count), 'no pill').toBe(true);
    expect(count.style.background, 'no fill').toBe('');
  });
});

describe('the count strip over the list', () => {
  test('keeps its words and its role, without a rounded corner or a shadow', () => {
    render(<GalleryTopbar search="" setSearch={() => {}} sort="new" setSort={() => {}} sortOptions={[['new', 'Newest']]}
      total={3} loading={false} noun="settlement" countQualifier="public" />);
    const strip = screen.getByRole('status');
    expect(strip.textContent).toBe('3 public settlements');
    expect(strip.style.borderRadius).toBe('0px');
    expect(strip.style.boxShadow).toBe('none');
  });
});
