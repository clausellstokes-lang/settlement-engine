/**
 * THE TOWN'S NAME AND ITS LINE IN THE DARK BAR TAKE THE MOCK'S FORM (START-DRAFT-ACTIONS-2 unit 4, built by DRAFT ACTIONS 4; the mock
 * is `docs/samples/organic-craft/look-frame-rail-draft-city.html`, its bar's rules `.lk-bar__name` and `.lk-bar__sub`): on a made
 * draft the name stands in the look's reading size at 700 in the bar's gold; the line under it in the look's label size, in capitals
 * spaced 0.08em, in the bar's quiet ink. Each expected figure is read from the look's own token (the page's eager variables), so no
 * colour is written here; at 1,440 the reading size is the mock's 18 px. No word of either line changes: positive controls, the name
 * and the line are found and their words are the town's.
 */
import { test, expect } from '@playwright/test';

const FREE = {
  user: { id: 'mock-bar-name', email: 'maker@example.test', user_metadata: {} }, session: { access_token: 'mock-token' },
  tier: 'free', role: 'user', displayName: 'Maker', isFounder: false, needsVerification: false, emailNotifications: true,
};

async function madeDraft(page, viewport) {
  await page.setViewportSize(viewport);
  await page.addInitScript((a) => { try { localStorage.setItem('settlement_mock_auth', JSON.stringify(a)); } catch { /* private mode */ } }, FREE);
  await page.goto('/create');
  await page.getByRole('button', { name: /^Forge a town/ }).click();
  await expect(page.locator('[role="tabpanel"]')).toBeVisible({ timeout: 40_000 });
}

/** The bar's name and its line, as drawn, beside what the look's tokens resolve to on this page. */
function measure(page) {
  return page.evaluate(() => {
    const bar = document.querySelector('[data-dark-bar]');
    // the block that holds the name and its line: the bar's child whose words carry the line's population. RE-AIMED (CURES
    // BROWSER 3): CURES LOOK 3, unit (27) w12 (accepted at 12:07 UTC on 2026-12-16) made the line "Town · population N", and the
    // town's seal stands at the name's right on its line, so the name is the innermost element that holds the name's whole words
    const id = bar && [...bar.children].find((c) => /·\s*population\s/.test(c.textContent));
    const [head, line] = id ? [...id.children] : [];
    let name = head;
    while (name && name.firstElementChild && name.firstElementChild.textContent === name.textContent) name = name.firstElementChild;
    const probe = (css) => {
      const p = document.createElement('span');
      Object.assign(p.style, css);
      document.body.appendChild(p);
      const cs = getComputedStyle(p);
      const out = { color: cs.color, size: cs.fontSize };
      p.remove();
      return out;
    };
    const look = {
      gold: probe({ color: 'var(--oc-field-entry)' }).color,
      quiet: probe({ color: 'var(--oc-field-secondary)' }).color,
      reading: probe({ fontSize: 'var(--oc-type-body)' }).size,
      label: probe({ fontSize: 'var(--oc-type-uiS)' }).size,
    };
    const of = (el) => {
      if (!el) return null;
      const cs = getComputedStyle(el);
      return { text: el.textContent, size: cs.fontSize, weight: cs.fontWeight, color: cs.color, caps: cs.textTransform, spacing: cs.letterSpacing };
    };
    return { look, name: of(name), line: of(line) };
  });
}

for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
  test(`at ${viewport.width} the name and its line stand in the mock's form, by the look's tokens`, async ({ page }) => {
    await madeDraft(page, viewport);
    const m = await measure(page);
    // positive controls: the bar's name and line are found, with the town's words
    expect(m.name, 'the name is found in the bar').not.toBeNull();
    expect(m.line, 'the line under the name is found in the bar').not.toBeNull();
    expect(m.name.text.length).toBeGreaterThan(0);
    expect(m.line.text).toMatch(/·\s*population\s/);
    if (viewport.width === 1440) expect(m.look.reading, 'the look\'s reading size at 1,440 is the mock\'s').toBe('18px');
    // the name: the look's reading size, 700, the bar's gold
    expect(m.name.size).toBe(m.look.reading);
    expect(m.name.weight).toBe('700');
    expect(m.name.color).toBe(m.look.gold);
    // the line: the look's label size (never under the 12 px floor), the bar's quiet ink. RE-AIMED (CURES BROWSER 3), w12: OLD
    // capitals spaced 0.08em ("TOWN · POP. 2,193"); NEW sentence case, no spacing ("Town · population 550"); face, size and ink kept
    expect(m.line.size).toBe(m.look.label);
    expect(parseFloat(m.line.size)).toBeGreaterThanOrEqual(12);
    expect(m.line.caps).toBe('none');
    expect(m.line.spacing).toBe('normal');
    expect(m.line.text, 'sentence case: the kind\'s word capitalised, the rest as written').toMatch(/^[A-Z][a-z]+ · population [\d,?]/);
    expect(m.line.color).toBe(m.look.quiet);
  });
}
