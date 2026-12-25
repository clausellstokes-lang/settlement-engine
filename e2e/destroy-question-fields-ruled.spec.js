import { test, expect } from '@playwright/test';
import { CANONIZE_LINE_SHOWN } from '../src/config/bookmarkLines.js';

/**
 * e2e/destroy-question-fields-ruled.spec.js: CARDS 2, the chair's word of 07:21 UTC, point (ii). THE TWO FIELDS INSIDE THE
 * DESTRUCTION QUESTION (`DestroySettlementControl.jsx`, "Type its exact name" and "Cause (optional)") TAKE THE HOUSE'S OWN
 * FIELD FORM: a ruled line to write on, as the Library's search field is drawn (LIBRARY SHEET 1, L6): no ground, no box, the
 * keyboard ring kept.
 *
 * THE PIN, at 390 by 844 and at 1440 by 900, read from the computed style: each field draws no ground and no border at its
 * top, its right or its left, and one rule of at least 1 px beneath; while it holds the keyboard's focus the house's ring
 * (a11y.css, 3 px) is drawn round it; its spoken name stands as it did. THE TEMPORARY TEXT (the chair's word of 07:42 UTC): the
 * name the act demands, shown in "Type its exact name" before anything is typed, reads at least 4.5 to 1 on the paper beneath
 * it (the contrast pin's formula), as the house's other fields print theirs in the second ink.
 *
 * RE-AIMED (2026-12-24): the line's "Actions" menu is gone, and "Record its destruction" is a button of the line, behind the switch
 * that hides the canon for release (config/bookmarkLines.js :: CANONIZE_LINE_SHOWN). While it is closed no width offers it, which is
 * read here; the fields are measured again the day it opens.
 */

test.skip(({ browserName }) => browserName !== 'chromium', 'Measured in Chromium');

function canonSave(id, name) {
  return {
    id, name, tier: 'town', timestamp: '2026-01-01T00:00:00.000Z',
    settlement: {
      id, name, tier: 'town', population: 1500, config: {}, institutions: [],
      powerStructure: { factions: [], conflicts: [] }, npcs: [],
      economicState: { primaryExports: [], primaryImports: [], activeChains: [] },
      activeConditions: [], neighbourNetwork: [],
    },
    campaignState: { phase: 'canon', eventLog: [], locks: {} },
  };
}

async function seat(page, saves) {
  await page.addInitScript((list) => {
    try {
      localStorage.clear();
      localStorage.setItem('dnd_settlement_saves', JSON.stringify(list));
      localStorage.setItem('settlement_mock_auth', JSON.stringify({
        user: { id: 'mock-e2e', email: 'dm@example.test', user_metadata: {} },
        session: { access_token: 'mock-token' },
        tier: 'premium', role: 'user', displayName: 'DM', isFounder: false, needsVerification: false,
      }));
    } catch { /* storage unavailable */ }
  }, saves);
  await page.goto('/settlements');
  await page.waitForFunction(() => !document.querySelector('[data-sf-route-loading]'));
}

/** What a field draws, read from its computed style. */
function readField(el) {
  const cs = getComputedStyle(el);
  const alpha = (s) => { const m = /rgba?\(([^)]+)\)/.exec(s || ''); if (!m) return 0; const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return p.length > 3 ? p[3] : 1; };
  const side = (s) => (cs[`border${s}Style`] !== 'none' && alpha(cs[`border${s}Color`]) > 0 ? parseFloat(cs[`border${s}Width`]) || 0 : 0);
  return {
    ground: alpha(cs.backgroundColor) > 0 ? cs.backgroundColor : null,
    box: { top: side('Top'), right: side('Right'), left: side('Left') },
    rule: side('Bottom'),
    ring: cs.outlineStyle !== 'none' && alpha(cs.outlineColor) > 0 ? parseFloat(cs.outlineWidth) || 0 : 0,
    line: /inset/.test(cs.boxShadow) && alpha(cs.boxShadow) > 0 ? Math.abs(parseFloat(cs.boxShadow.replace(/^rgba?\([^)]*\)\s*\S+\s+/, ''))) || 0 : 0,
  };
}

/** The temporary text's colour and the paper's, read from the computed style: the first ground up the tree, else the page's. */
function readPlaceholder(el) {
  const ph = getComputedStyle(el, '::placeholder');
  const rgb = (s) => { const m = /rgba?\(([^)]+)\)/.exec(s || ''); if (!m) return null; const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return { c: p.slice(0, 3), a: p.length > 3 ? p[3] : 1 }; };
  let ground = null;
  for (let n = el; n && !ground; n = n.parentElement) { const g = rgb(getComputedStyle(n).backgroundColor); if (g && g.a > 0) ground = g.c; }
  const ink = rgb(ph.color);
  return { ink: ink ? ink.c : null, inkAlpha: (ink ? ink.a : 0) * (parseFloat(ph.opacity) || 0), ground: ground || [255, 255, 255] };
}
function ratio(a, b) {
  const L = (c) => { const [r, g, bl] = c.map((v) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4); }); return 0.2126 * r + 0.7152 * g + 0.0722 * bl; };
  const [hi, lo] = [L(a), L(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

// RE-AIMED (2d17f23a96, PHONE VIEW 1, the owner's order of 2026-12-20: at a phone's width a town is read, not changed): at 390 the card draws no "Actions", so
// the question is asked at a tablet's width and at a desk's, and not on a phone; the name still opens the town and "Delete" stays.
for (const [width, height] of CANONIZE_LINE_SHOWN ? [[390, 844]] : [[390, 844], [620, 900], [1440, 900]]) {
  test(`${width}: the line offers no "Actions" and records no destruction`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await seat(page, [canonSave('canon-1', 'Ashford')]);
    for (const [name, n] of [['Visit Ashford', 2], ['Delete Ashford', 1]]) await expect(page.getByRole('button', { name }), 'positive control: the line stands, its name and its button both spoken "Visit"').toHaveCount(n);
    await expect(page.getByRole('button', { name: /^Actions for / })).toHaveCount(0);
    await expect(page.getByRole('button', { name: /^Record its destruction/ })).toHaveCount(0);
  });
}

for (const [width, height] of CANONIZE_LINE_SHOWN ? [[620, 900], [1440, 900]] : []) {
  test(`${width}: the name field's temporary text reads on the paper`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await seat(page, [canonSave('canon-1', 'Ashford')]);
    await page.getByRole('button', { name: 'Record its destruction: Ashford' }).click();
    const field = page.getByRole('textbox', { name: 'Type its exact name', exact: true });
    await expect(field).toHaveAttribute('placeholder', 'Ashford');
    const read = await field.evaluate(readPlaceholder);
    expect(read.inkAlpha, `${width}: drawn at full strength`).toBe(1);
    expect(ratio(read.ink, read.ground), `${width}: at least 4.5 to 1 on the paper`).toBeGreaterThanOrEqual(4.5);
  });

  test(`${width}: the destruction question's two fields are ruled lines to write on`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await seat(page, [canonSave('canon-1', 'Ashford')]);
    await page.getByRole('button', { name: 'Record its destruction: Ashford' }).click();
    await expect(page.getByText('Record the destruction of Ashford?', { exact: true })).toBeVisible();
    for (const name of ['Type its exact name', 'Cause (optional)']) {
      const field = page.getByRole('textbox', { name, exact: true });
      await expect(field, `${width}: "${name}" keeps its spoken name`).toHaveCount(1);
      const rest = await field.evaluate(readField);
      expect(rest.ground, `${width}: "${name}" draws no ground`).toBeNull();
      expect(rest.box, `${width}: "${name}" draws no box`).toEqual({ top: 0, right: 0, left: 0 });
      expect(rest.rule, `${width}: "${name}" stands on a rule`).toBeGreaterThanOrEqual(1);
      await field.focus();
      const held = await field.evaluate(readField);
      // RE-AIMED (the owner's order of 2026-12-23: "For this no boxes please like the rest of the website"): the field in use draws
      // no box, not the ring's either; the line under its words turns thick instead (styles/blot.css).
      expect(held.ring, `${width}: "${name}" draws no box while it is in use`).toBe(0);
      expect(held.box, `${width}: "${name}" draws no box while it is in use`).toEqual({ top: 0, right: 0, left: 0 });
      expect(rest.line, `${width}: "${name}" at rest has its thin line alone`).toBe(0);
      expect(held.line, `${width}: "${name}" in use stands on a thick line`).toBeGreaterThanOrEqual(2);
    }
    // the ring stays on what is pressed: the next stop of the keyboard after the last field
    await page.keyboard.press('Tab');
    const pressed = await page.evaluate(() => { const e = document.activeElement; const cs = getComputedStyle(e); return { tag: e.tagName, ring: cs.outlineStyle !== 'none' && !/, 0\)$/.test(cs.outlineColor) ? parseFloat(cs.outlineWidth) || 0 : 0 }; });
    expect(pressed.tag, `${width}: the keyboard goes on to a button`).toBe('BUTTON');
    expect(pressed.ring, `${width}: a button keeps the keyboard's ring`).toBeGreaterThanOrEqual(3);
  });
}
