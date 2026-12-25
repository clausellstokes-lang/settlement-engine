/** @vitest-environment jsdom */
/**
 * makerDescriptionPaper.test.jsx: THE DESCRIPTION ON THE PAPER (EDIT PAGE 3, UNIT D; the owner's word of about 23:28 UTC on
 * 2026-12-18, "no text box just paper", and the chair's ruling of 23:43 UTC). On the Sharing form the Description is a writing
 * area on the paper with one rule beneath; its eight tools are the kit's marks on one row, each keeping its word as its name
 * and tooltip, a pressed one the shared Button's black blot; the count at the right in the Summary's count's form; the link's
 * field an underline. WHAT IT DOES IS TODAY'S: the same commands, the same cleaner, the same cap, the same keyboard path, the
 * same value handed to the form, proved against the old editor (`GalleryDescriptionEditor.jsx`, unchanged).
 */
import { act } from 'react';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

vi.mock('../../src/lib/supabase.js', () => {
  const builder = () => {
    const b = {};
    for (const m of ['select', 'eq', 'neq', 'in', 'order', 'range', 'limit', 'single', 'insert', 'delete', 'upsert', 'maybeSingle', 'update']) b[m] = () => b;
    b.then = (resolve) => resolve({ data: [], error: null, count: 0 });
    return b;
  };
  return {
    isConfigured: true,
    supabase: {
      from: () => builder(),
      rpc: () => Promise.resolve({ data: null, error: null }),
      auth: { getSession: () => Promise.resolve({ data: { session: null } }), onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) },
    },
  };
});

import MakerSharing from '../../src/components/gallery/MakerSharing.jsx';
import GalleryDescriptionEditor from '../../src/components/GalleryDescriptionEditor.jsx';
import { SHARING } from '../../src/copy/sharing.js';

afterEach(() => { cleanup(); vi.restoreAllMocks(); });

const TOWN = { name: 'Zq Town', tier: 'town', config: { culture: 'east_asian' } };
/** Today's eight tools, in today's order: each one's name and tooltip. */
const TOOLS = ['Bold', 'Italic', 'Underline', 'Heading', 'Bulleted list', 'Numbered list', 'Add link', 'Clear formatting'];

async function mountForm() {
  await act(async () => { render(<MakerSharing saveId="zq-save" save={{ id: 'zq-save', gallery_share_dm: false }} settlement={TOWN} auth={{ user: { id: 'zq-maker' }, tier: 'premium' }} />); });
  const label = [...document.querySelectorAll('.ms-label')].find((n) => n.textContent === SHARING.description);
  expect(label, 'anchored: the Description stands on the form').toBeTruthy();
  return label.closest('.ms-field');
}
const toolbarOf = (field) => field.querySelector('[role="toolbar"]');
const areaOf = (field) => field.querySelector('[contenteditable="true"], [contenteditable=""]');

describe('UNIT D: the Description stands on the paper', () => {
  test('no box: no line round it and no ground of its own on any of its parts; one rule beneath the writing area', async () => {
    const field = await mountForm();
    const parts = [...field.querySelectorAll('*')].filter((n) => !n.closest('button'));
    for (const n of parts) {
      const s = n.getAttribute('style') || '';
      expect(parts.length).toBeGreaterThan(0);
      expect(s, `no line round and no ground: ${n.tagName}.${n.className}`).not.toMatch(/(^|;)\s*(border|background)(-color)?\s*:/); // anchored: each part is one of the field's own elements, found non-empty above; no style at all is a pass
    }
    const area = areaOf(field);
    expect(area, 'anchored: the writing area').toBeTruthy();
    expect(area.classList.contains('ms-desc__area'), 'the writing area takes the form\'s rule').toBe(true);
    const sheet = readFileSync(join(process.cwd(), 'src/components/gallery/makerSharing.css'), 'utf8');
    const rule = (sel) => (sheet.match(new RegExp(`\\${sel}\\s*\\{([^}]*)\\}`)) || [])[1] || '';
    expect(rule('.ms-desc__area'), 'one rule beneath, the form\'s own').toMatch(/border:\s*0;[^}]*border-bottom:\s*1px solid var\(--oc-ink-hairline\)/);
    expect(rule('.ms-desc__area'), 'the form\'s ink and size for typed words').toMatch(/color:\s*var\(--oc-ink-deepest\)[^}]*font-size:\s*0\.9375rem/);
    expect(rule('.ms-desc__area'), 'no ground of its own').toMatch(/background:\s*transparent/);
  });

  test('the tools: eight, in today\'s order, each a mark or one letter (never a run of words), its word its name and tooltip', async () => {
    const field = await mountForm();
    const bar = toolbarOf(field);
    expect(bar, 'anchored: the tools stand').toBeTruthy();
    const presses = [...bar.querySelectorAll(':scope > button')];
    expect(presses.map((b) => b.getAttribute('aria-label'))).toEqual(TOOLS);
    for (const b of presses) {
      expect(b.getAttribute('title'), `${b.getAttribute('aria-label')}: its word its tooltip`).toBe(b.getAttribute('aria-label'));
      expect(b.textContent.trim().length, `${b.getAttribute('aria-label')}: a mark or one letter, no words`).toBeLessThanOrEqual(1);
      expect(!!b.querySelector('svg[data-mark]') || /^[BIUH]$/.test(b.textContent.trim()), `${b.getAttribute('aria-label')}: the kit's mark or its letter`).toBe(true);
    }
    for (const [name, mark] of [['Bulleted list', 'bullets'], ['Numbered list', 'numbers'], ['Add link', 'link'], ['Clear formatting', 'clear']]) {
      expect(bar.querySelector(`button[aria-label="${name}"] svg[data-mark="${mark}"]`), `${name}: the kit's ${mark} mark`).not.toBeNull();
    }
  });

  test('one row at every width; the tools\' rule and the area\'s rule end at the same place; the count in the Summary\'s form', async () => {
    const field = await mountForm();
    const sheet = readFileSync(join(process.cwd(), 'src/components/gallery/makerSharing.css'), 'utf8');
    const rule = (sel) => (sheet.match(new RegExp(`\\${sel}\\s*\\{([^}]*)\\}`)) || [])[1] || '';
    expect(rule('.ms-desc__tools'), 'one row').toMatch(/flex-wrap:\s*nowrap/);
    expect(rule('.ms-desc__tools'), 'one rule under the tools').toMatch(/border-bottom:\s*1px solid var\(--oc-ink-hairline\)/);
    for (const sel of ['.ms-desc__tools', '.ms-desc__area']) {
      expect(rule(sel), sel).toMatch(/\S/);
      expect(rule(sel), `${sel}: no width or side margin of its own, so both rules run the field's width`).not.toMatch(/(^|;)\s*(width|max-width|margin(-right|-left)?|inline-size)\s*:/); // anchored: the same rule is found written on the line above
    }
    const count = field.querySelector('.ms-count');
    expect(count, 'the count in the Summary\'s count\'s form').not.toBeNull();
    expect(count.textContent).toMatch(/^0 \/ 4,000$/);
    expect(areaOf(field).compareDocumentPosition(count) & Node.DOCUMENT_POSITION_FOLLOWING, 'under the writing area').toBeTruthy();
  });

  test('a pressed tool is the shared Button\'s black blot; an unpressed one plain', async () => {
    const field = await mountForm();
    const area = areaOf(field);
    const before = document.queryCommandState;
    document.queryCommandState = (c) => c === 'bold'; // jsdom has none: the browser's answer, given
    await act(async () => { area.focus(); fireEvent.keyUp(area); });
    const bold = toolbarOf(field).querySelector('button[aria-label="Bold"]');
    const italic = toolbarOf(field).querySelector('button[aria-label="Italic"]');
    expect(bold.getAttribute('aria-pressed')).toBe('true');
    expect(bold.classList.contains('sf-blot'), 'pressed: the black blot').toBe(true);
    expect(bold.getAttribute('style') || '').toMatch(/--oc-btn-blotchosen/);
    expect(italic.getAttribute('aria-pressed')).toBe('false');
    expect(italic.classList.contains('sf-blot'), 'unpressed: plain').toBe(false);
    document.queryCommandState = before;
  });

  test('the link\'s small field is an underline, with today\'s name and its apply and cancel marks', async () => {
    const field = await mountForm();
    const link = toolbarOf(field).querySelector('button[aria-label="Add link"]');
    await act(async () => { fireEvent.mouseDown(link); });
    const url = screen.getByLabelText('Link address');
    expect(url.classList.contains('ms-desc__url')).toBe(true);
    const sheet = readFileSync(join(process.cwd(), 'src/components/gallery/makerSharing.css'), 'utf8');
    expect((sheet.match(/\.ms-desc__url\s*\{([^}]*)\}/) || [])[1] || '').toMatch(/border:\s*0;[^}]*border-bottom:\s*1px solid var\(--oc-ink-hairline\)/);
    expect(field.querySelector('button[aria-label="Apply link"] svg[data-mark="apply"]')).not.toBeNull();
    expect(field.querySelector('button[aria-label="Cancel"] svg[data-mark="cancel"]')).not.toBeNull();
  });
});

describe('UNIT D, the chair\'s cures of 00:10 UTC', () => {
  const sheet = () => readFileSync(join(process.cwd(), 'src/components/gallery/makerSharing.css'), 'utf8');
  test('at rest the writing area is four lines tall, set above the site\'s floor for a focusable thing', () => {
    const a11y = readFileSync(join(process.cwd(), 'src/styles/a11y.css'), 'utf8');
    expect(a11y, 'anchored: the site\'s floor that outranks one class').toMatch(/\[tabindex\]:not\(\[tabindex="-1"\]\)[^{]*\{[^}]*min-height:\s*24px/);
    const m = sheet().match(/\.ms-form \.ms-desc \.ms-desc__area\s*\{([^}]*)\}/);
    expect(m, 'the least height through the form and the field (three classes)').toBeTruthy();
    expect(m[1]).toMatch(/min-height:\s*calc\(6em \+ 0\.7rem\)/);
    expect(sheet(), 'the line height the four lines are counted in').toMatch(/\.ms-desc__area \{[^}]*line-height:\s*1\.5/);
  });
  // RE-AIMED (the owner's order of 2026-12-23: "For this no boxes please like the rest of the website"): the site's ring was a
  // box round the field in use. Every field you write in now takes the thick line under its words; what is pressed keeps the ring.
  test('focus: the area takes the site\'s thick line as the Summary does, no box; nothing of the form takes it off', async () => {
    const ring = readFileSync(join(process.cwd(), 'src/styles/a11y.css'), 'utf8').indexOf('*:focus-visible {');
    const late = readFileSync(join(process.cwd(), 'src/styles/blot.css'), 'utf8'), line = late.indexOf(':is(input:not(');
    expect(ring, 'anchored: the ring stands for what is pressed').toBeGreaterThan(-1);
    expect(line, 'the fields\' own rule stands in the sheet every page asks for').toBeGreaterThan(-1);
    const [head, body] = late.slice(line, late.indexOf('}', line)).split('{');
    expect(head).toMatch(/input:not\(\[type='checkbox'\], \[type='radio'\][^)]*\), textarea, \[contenteditable\]:not\(\[contenteditable='false'\]\), \[role='textbox'\]\):focus-visible/);
    expect(body).toMatch(/outline-color: transparent;[\s\S]*box-shadow: inset 0 -2px 0 currentColor;/);
    expect(sheet()).toMatch(/\.ms-/);
    expect(sheet(), 'no rule of the form takes the ring off').not.toMatch(/outline:\s*(none|0)/); // anchored: the same sheet is found to hold the form's rules on the line above
    const field = await mountForm();
    const summary = document.querySelector('#ms-summary');
    expect([areaOf(field), summary].every(Boolean)).toBe(true);
    for (const n of [areaOf(field), summary]) expect((n.getAttribute('style') || ''), 'no outline of its own').not.toMatch(/outline/); // anchored: both fields are found drawn on the line above; no style at all is a pass
    expect(areaOf(field).getAttribute('tabindex'), 'reached by the keyboard as a field').toBe('0');
  });
});

describe('UNIT D: what it does is today\'s, against the old editor letter for letter', () => {
  /** Mount a part alone and return its writing area, its presses and what it hands on. */
  async function part(which) {
    const onChange = vi.fn();
    let el;
    if (which === 'old') el = <GalleryDescriptionEditor value="" onChange={onChange} />;
    else {
      const { default: DescriptionOnPaper } = await import('../../src/components/gallery/DescriptionOnPaper.jsx');
      el = <DescriptionOnPaper value="" onChange={onChange} />;
    }
    let view;
    await act(async () => { view = render(el); });
    const area = view.container.querySelector('[contenteditable]');
    const press = (name) => view.container.querySelector(`button[aria-label="${name}"]`);
    return { onChange, area, press, view };
  }
  const TYPED = [
    'Plain words',
    '<b>Bold</b> and <i>italic</i> <u>under</u><script>alert(1)</script>',
    '<h3>A head</h3><ul><li>one</li></ul><ol><li>two</li></ol><a href="https://example.test" onclick="x()">a link</a>',
    '<span style="color:red;font-size:40px">styled</span><img src=x onerror=alert(1)>',
    'x'.repeat(4100),
    `<b>${'y'.repeat(3990)}</b>${'z'.repeat(40)}`,
  ];

  test('the same typing hands on the same value (the cleaner, the cap of 4,000 seen letters)', async () => {
    for (const html of TYPED) {
      const got = [];
      for (const which of ['old', 'new']) {
        const p = await part(which);
        await act(async () => { p.area.innerHTML = html; fireEvent.input(p.area); });
        got.push(p.onChange.mock.calls.at(-1)?.[0]);
        cleanup();
      }
      expect(got[0], 'anchored: the old editor handed a value on').toBeTypeOf('string');
      expect(got[1], `the same value: ${html.slice(0, 40)}`).toBe(got[0]);
    }
  });

  test('the same commands by pointer and by keyboard, and the same link', async () => {
    const runs = [];
    for (const which of ['old', 'new']) {
      const exec = vi.fn(() => true);
      document.execCommand = exec;
      const p = await part(which);
      for (const name of TOOLS.filter((n) => n !== 'Add link')) {
        await act(async () => { fireEvent.mouseDown(p.press(name)); });
        await act(async () => { fireEvent.click(p.press(name), { detail: 0 }); });
        await act(async () => { fireEvent.click(p.press(name), { detail: 1 }); }); // a pointer's click, already acted on at its press
      }
      await act(async () => { fireEvent.mouseDown(p.press('Add link')); });
      const url = screen.getByLabelText('Link address');
      await act(async () => { fireEvent.change(url, { target: { value: ' https://example.test ' } }); });
      await act(async () => { fireEvent.keyDown(url, { key: 'Enter' }); });
      runs.push(exec.mock.calls.map((c) => [c[0], c[2]]));
      cleanup();
    }
    expect(runs[0].length, 'anchored: the old editor ran its commands').toBeGreaterThan(10);
    expect(runs[1]).toEqual(runs[0]);
  });
});
