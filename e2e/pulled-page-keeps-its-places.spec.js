/**
 * e2e/pulled-page-keeps-its-places.spec.js: WHAT STANDS BESIDE A PAGE STANDS WHERE IT STOOD AFTER A PULL AT THE TOP (the owner's word of
 * 2026-12-25: the bookmark's place "should always stay"). The bookmark reads its place from the page's own places; a window's size or
 * an animation's end heard in the middle of a pull (a list opened then, a phone turned) once gave it the place of the page as it
 * stood pulled, and it kept that. So: a pull at the top, and in its middle a `resize` and an `animationend`; once the page is back
 * at rest the bookmark, and the right column of a page that changes a settlement, stand where they stood, at the top and further
 * down (48 px under the header), in four windows; on a made draft, on a saved page's "Change settlement" and on the Gallery's page
 * of a shared settlement. With them THE LINES OF THE BOOKMARK'S ACTIONS stand on one left edge, with "At launch" and without it.
 * The browser seams are the neighbours': e2e/bookmarks-one-spot.spec.js (a maker by `settlement_mock_auth`), e2e/top-picture.spec.js
 * (the Gallery on the configured server).
 */
import { test, expect } from '@playwright/test';
import { makeSettlement, stubGalleryBackend } from './support/pageProof.js';
import { CONFIGURED_URL } from '../playwright.config.js';

const auth = (tier) => ({
  user: { id: `mock-${tier}-e2e`, email: 'wanderer@example.test', user_metadata: {} }, session: { access_token: 'mock-token' },
  tier, role: 'user', displayName: 'Wanderer', isFounder: false, needsVerification: false, emailNotifications: true,
});
const WINDOWS = [[1440, 900], [1920, 1080], [1280, 720], [1440, 360]];
const DOWN = 600;
/** How far under the header's foot the bookmark stays as the page goes up (sectionList.css, `--lk-stay`). */
const STAY = 48;

test.beforeEach(async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === 'mobile-safari', 'the windows are set by the case itself');
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  // the pull's listeners ride a lazy chunk, after the first paint
  await page.addInitScript(() => {
    const add = window.addEventListener;
    window.addEventListener = function (name, ...rest) { if (name === 'touchcancel') window.__hears = true; return add.call(this, name, ...rest); };
  });
});

async function madeDraft(page, tier = 'free') {
  await page.addInitScript((a) => { try { localStorage.setItem('settlement_mock_auth', JSON.stringify(a)); } catch { /* private mode */ } }, auth(tier));
  await page.goto('/create');
  await page.getByRole('button', { name: /^Forge a town/ }).click();
  await expect(page.locator('.lk-dr__verbs--draft')).toHaveCount(1, { timeout: 40_000 });
  await expect(page.locator('aside.lk-dr')).toHaveCount(1);
}
async function changePage(page) {
  await madeDraft(page);
  await page.locator('.lk-dr__verbs--draft').getByRole('button', { name: /^Save to Library$/ }).click();
  await expect(page.getByRole('button', { name: /Saved to Library/ })).toBeVisible({ timeout: 10_000 });
  const id = await page.evaluate(() => String(JSON.parse(localStorage.getItem('dnd_settlement_saves') || '[]')[0]?.id ?? ''));
  await page.goto(`/settlements/${encodeURIComponent(id)}`);
  await page.locator('aside.lk-dr').getByRole('button', { name: 'Change settlement' }).click();
  await expect(page.locator('.tp-pick').first()).toBeVisible();
}
async function sharedPage(page) {
  await stubGalleryBackend(page, await makeSettlement(process.cwd()));
  await page.goto(`${CONFIGURED_URL}/gallery/dunham`);
  await expect(page.locator('aside.lk-dr')).toHaveCount(1, { timeout: 40_000 });
}

/** Where the bookmark, the figures it was placed by and the right column stand now; and the header's foot. */
const read = (page) => page.evaluate(() => {
  const at = (el) => { if (!el) return null; const b = el.getBoundingClientRect(); return [b.left, b.top, b.width, b.height].map((n) => Math.round(n)); };
  const frame = document.querySelector('.lk-dr-frame');
  const pick = [...document.querySelectorAll('.tp-pick')].find((e) => e.getClientRects().length);
  return {
    box: at(document.querySelector('aside.lk-dr')), pick: at(pick), y: Math.round(window.scrollY),
    placed: Object.fromEntries([...frame.style].filter((p) => p.startsWith('--lk-bm-')).map((p) => [p, Math.round(parseFloat(frame.style.getPropertyValue(p)))])),
    pulled: document.querySelectorAll('[data-top-pull], .wash-clear').length, header: Math.round(document.querySelector('header').getBoundingClientRect().bottom),
  };
});
/** The same reading four times, 200 ms apart: a page just made still lays a late line. */
async function settled(page) {
  let last = ''; let still = 0; let now = null;
  await expect.poll(async () => { now = await read(page); const s = JSON.stringify(now); still = s === last ? still + 1 : 0; last = s; return still >= 3; }, { timeout: 20_000, intervals: [200] }).toBe(true);
  return now;
}
const scrollTo = async (page, y) => { await page.evaluate((to) => window.scrollTo(0, to), y); await page.waitForTimeout(250); };
const slide = (page) => page.evaluate(() => Math.max(0, ...[...document.querySelectorAll('main#main-content, .gv-body')].map((m) => parseFloat((m.style.translate || '0 0').split(' ')[1]) || 0)));

/** A pull at the top, and in its middle a window's size and an animation's end. Returns how far down the sheet stood as they were heard. */
async function pullAndMeasure(page) {
  const { height } = page.viewportSize();
  let stood = 0;
  for (let i = 0; i < 40 && stood < 60; i += 1) { await page.mouse.wheel(0, -height / 10); await page.waitForTimeout(16); stood = await slide(page); }
  const heard = await page.evaluate(() => {
    const m = [...document.querySelectorAll('main#main-content, .gv-body')].find((e) => e.style.translate);
    window.dispatchEvent(new Event('resize'));
    document.querySelector('.lk-sl-column').dispatchEvent(new AnimationEvent('animationend', { bubbles: true, animationName: 'an-arrival' }));
    return m ? parseFloat(m.style.translate.split(' ')[1]) || 0 : 0;
  });
  await expect.poll(() => slide(page), { timeout: 5000, intervals: [100] }).toBe(0);
  return heard;
}

for (const [face, open, column] of [['a made draft', madeDraft, false], ['"Change settlement" on a saved page', changePage, true], ['the Gallery\'s page of a shared settlement', sharedPage, false]]) {
  test(`${face}: after a pull with a size and an animation's end in its middle, the bookmark${column ? ' and the right column stand' : ' stands'} where it stood`, async ({ page }) => {
    await open(page);
    await page.waitForFunction(() => window.__hears);
    const faults = [];
    for (const [width, height] of WINDOWS) {
      await page.setViewportSize({ width, height });
      await page.mouse.move(8, height / 2); // beside the page, from the first reading on: over a name the right column prints its explanation
      await scrollTo(page, 1e6); // what the page lays as it is first seen is laid before the first reading
      await settled(page);
      await scrollTo(page, DOWN);
      const down = await settled(page);
      await scrollTo(page, 0);
      const rest = await settled(page);
      expect(rest.box, `${width} by ${height}: positive control: the bookmark stands`).not.toBeNull();
      if (column) expect(rest.pick, `${width} by ${height}: positive control: the right column stands`).not.toBeNull();
      const heard = await pullAndMeasure(page);
      expect(heard, `${width} by ${height}: positive control: the page stood pulled as the events were heard`).toBeGreaterThan(30);
      const after = await settled(page);
      if (JSON.stringify(after) !== JSON.stringify(rest)) faults.push(`${width} by ${height}, at the top: ${JSON.stringify(after)}, before the pull ${JSON.stringify(rest)}`);
      await scrollTo(page, DOWN);
      const again = await settled(page);
      if (JSON.stringify(again) !== JSON.stringify(down)) faults.push(`${width} by ${height}, further down: ${JSON.stringify(again)}, before the pull ${JSON.stringify(down)}`);
      if (Math.abs(down.box[1] - down.header - STAY) > 1) faults.push(`${width} by ${height}: the bookmark ${down.box[1] - down.header} px under the header, its place ${STAY}`);
      await scrollTo(page, 0);
    }
    expect(faults).toEqual([]);
  });
}

test('a paid plan\'s made draft: every line of the bookmark\'s actions begins on one left edge, with "At launch" and without it', async ({ page }) => {
  await madeDraft(page, 'premium');
  await expect(page.locator('.lk-dr__verbs--draft').getByRole('button', { name: 'Export dossier' })).toBeVisible();
  const faults = [];
  for (const width of [1280, 1366, 1440, 1536, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    for (const [form, css] of [['with "At launch"', ''], ['with wider letters', '.lk-act { letter-spacing: 0.6px; }'], ['without "At launch"', '.lk-act__state { display: none !important; }']]) {
      const style = await page.addStyleTag({ content: css || '/* as it is */' });
      await page.waitForTimeout(200);
      const lines = await page.evaluate(() => [...document.querySelectorAll('.lk-dr__verbs--draft .lk-act')].map((l) => ({
        words: l.querySelector('.lk-act__words').textContent, left: l.querySelector('.lk-act__words').getBoundingClientRect().left,
        past: Math.max(...[...l.children].map((c) => c.getBoundingClientRect().right)) - l.closest('ul').getBoundingClientRect().right,
        state: l.querySelector('.lk-act__state')?.textContent ?? null })));
      expect(lines.map((l) => l.words), 'positive control: the save and the export').toEqual(['Save to Library', 'Export dossier']);
      expect(lines[1].state, 'positive control: the export waits for launch').toBe('At launch');
      for (const l of lines) {
        if (Math.abs(l.left - lines[0].left) > 0.5) faults.push(`${width}, ${form}: "${l.words}" at ${l.left.toFixed(1)}, the first line at ${lines[0].left.toFixed(1)}`);
        if (l.past > 0.5) faults.push(`${width}, ${form}: "${l.words}" runs ${l.past.toFixed(1)} px past its room`);
      }
      await style.evaluate((n) => n.remove());
    }
  }
  expect(faults).toEqual([]);
});
