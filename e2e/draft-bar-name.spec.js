/**
 * THE TOWN'S NAME AND ITS LINE IN THE DARK BAR TAKE THE MOCK'S FORM (START-DRAFT-ACTIONS-2 unit 4, built by DRAFT ACTIONS 4; the mock
 * is `docs/samples/organic-craft/look-frame-rail-draft-city.html`, its bar's rules `.lk-bar__name` and `.lk-bar__sub`): on a made
 * draft the name stands in the look's reading size at 700 in the bar's gold; the line of its kind and population, which left the bar
 * for the head of the sheet (FIXES 6, (BB)), in the reading size and sentence case, in the paper's strong ink. Each expected figure is read from the look's own token (the page's eager variables), so no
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
    // RE-AIMED: the bar is one row, the name and the seal (FIXES 6, (BB), f02352aace); the line of the kind and the population
    // that stood under the name is the first line of the sheet's head since. The name is the innermost element that holds the
    // name's whole words, for the town's seal stands at its right on its line
    let name = bar && bar.querySelector('[data-draft-seal]')?.previousElementSibling;
    const line = document.querySelector('main .lk-head__formula');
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
      ink: probe({ color: 'var(--oc-ink-strong)' }).color,
      reading: probe({ fontSize: 'var(--oc-type-body)' }).size,
    };
    const of = (el) => {
      if (!el) return null;
      const cs = getComputedStyle(el);
      return { text: el.textContent, size: cs.fontSize, weight: cs.fontWeight, color: cs.color, caps: cs.textTransform, spacing: cs.letterSpacing };
    };
    return { look, bar: bar?.textContent ?? null, name: of(name), line: of(line) };
  });
}

for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
  test(`at ${viewport.width} the name in the bar and its line on the sheet stand in the look's form, by the look's tokens`, async ({ page }) => {
    await madeDraft(page, viewport);
    const m = await measure(page);
    // positive controls: the bar's name and line are found, with the town's words
    expect(m.name, 'the name is found in the bar').not.toBeNull();
    expect(m.line, 'the line of the kind and the population is found at the sheet\'s head').not.toBeNull();
    expect(m.name.text.length).toBeGreaterThan(0);
    expect(m.line.text).toMatch(/population\s/);
    expect(m.bar, 'the bar prints neither the kind nor the population').not.toMatch(/population|\btown\b/i);
    if (viewport.width === 1440) expect(m.look.reading, 'the look\'s reading size at 1,440 is the mock\'s').toBe('18px');
    // the name: the look's reading size, 700, the bar's gold
    expect(m.name.size).toBe(m.look.reading);
    expect(m.name.weight).toBe('700');
    expect(m.name.color).toBe(m.look.gold);
    // the line, on the paper: the reading size (never under the 12 px floor), the paper's ink and not the bar's gold, sentence case,
    // no capitals and no spacing of its own
    expect(m.line.color).toBe(m.look.ink);
    expect(m.line.size).toBe(m.look.reading);
    expect(parseFloat(m.line.size)).toBeGreaterThanOrEqual(12);
    expect(m.line.caps).toBe('none');
    expect(m.line.spacing).toBe('normal');
    expect(m.line.text, 'sentence case: the kind\'s word capitalised, the rest as written').toMatch(/^[A-Z][a-z]+\s*population [\d,?]/);
  });
}
