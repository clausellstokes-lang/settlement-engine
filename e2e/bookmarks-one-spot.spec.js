/**
 * THE BOX AND ITS RIBBON KEEP ONE SPOT ON THE SCREEN (the twentieth chair's T-51 point 1 (g) (viii), the owner's word of 2026-12-15:
 * "the bookmark is not staying in its relative position on the page when scrolling. It should."). The spot is where the box opens
 * today at scroll 0, level with the first line of the tab's content; it holds from the first pixel of scroll on.
 * (1) At 1,440 by 900 and 1,920 by 1,080, on a made draft and on a saved page: the open box's top edge, and the ribbon's when the box
 *     is hidden, equal within 1 px at depths 0, 60, 120, 240, 520 and 1,400 (the browser holds a depth past the page's end at its end);
 *     at rest the box's first rule on the search line's rule within 1 px (DOSSIER GROUND 9, unit C3 (iii)).
 * (2) ON A SHORT WINDOW the box sits just high enough to fit whole between the header's foot (and the foot of any dark bar pinned
 *     under it) and the footer strip's top, at one spot over the scroll short of the page-end fade; where even that does not fit, its
 *     own list scrolls inside it, its actions stay whole, and the page gains no second scroll bar. Every control of the box is the
 *     topmost element at its own centre.
 * The real app through the repository's own browser seam (a free maker by `settlement_mock_auth`), as
 * e2e/dossier-bookmarks-box.spec.js reaches both faces; what that file proves of the box (outside the sheet, the sheet's width open
 * and hidden, the side, the fade at the page's foot, no line between box and sheet) is proved there, unchanged.
 */
import { test, expect } from '@playwright/test';

const MOCK_FREE_AUTH = {
  user: { id: 'mock-free-e2e', email: 'wanderer@example.test', user_metadata: {} },
  session: { access_token: 'mock-token' },
  tier: 'free', role: 'user', displayName: 'Wanderer', isFounder: false, needsVerification: false, emailNotifications: true,
};
const DEPTHS = [0, 60, 120, 240, 520, 1400];

/** A made draft on Create, the box standing; `toSaved` then saves it and opens its saved page. */
async function madeDraft(page) {
  await page.addInitScript((auth) => {
    try { localStorage.setItem('settlement_mock_auth', JSON.stringify(auth)); } catch { /* private mode */ }
  }, MOCK_FREE_AUTH);
  await page.goto('/create');
  await page.getByRole('button', { name: /^Forge a town/ }).click();
  await expect(page.locator('.lk-dr__verbs--draft')).toHaveCount(1, { timeout: 40_000 });
  await expect(page.locator('aside.lk-dr')).toHaveCount(1);
}
async function toSaved(page) {
  await page.locator('.lk-dr__verbs--draft').getByRole('button', { name: /^Save to Library$/ }).click();
  await expect(page.getByRole('button', { name: /Saved to Library/ })).toBeVisible({ timeout: 10_000 });
  const id = await page.evaluate(() => String(JSON.parse(localStorage.getItem('dnd_settlement_saves') || '[]')[0]?.id ?? ''));
  expect(id).toBeTruthy();
  await page.goto(`/settlements/${encodeURIComponent(id)}`);
  await expect(page.locator('[role="tabpanel"]')).toBeVisible({ timeout: 30_000 });
  await expect(page.locator('aside.lk-dr')).toHaveCount(1);
}
const scrollTo = async (page, y) => { await page.evaluate((to) => window.scrollTo(0, to), y); await page.waitForTimeout(350); };
/** The page settled: the tab's first line read twice, 300 ms apart, at the same place (a draft's late line can shift it once). */
const settle = async (page) => {
  await page.waitForLoadState('networkidle');
  await page.evaluate(() => document.fonts.ready.then(() => true));
  // at one place for five reads, 300 ms apart: a late line or the late letters of a page just made can move it after the first two
  let last = null; let still = 0;
  await expect.poll(async () => {
    const now = await page.evaluate(read);
    still = last && Math.abs(last.column - now.column) < 0.5 && Math.abs(last.top - now.top) < 0.5 ? still + 1 : 0;
    last = now;
    return still >= 4;
  }, { timeout: 20_000, intervals: [300] }).toBe(true);
};
// RE-AIMED BY CURES REDS 1 (X-4 point 2 (f), BOX FOLDS 1): the shut ribbon left; the box folds by its two parts, each by its own head
// line. "Hidden" is both parts folded, each by its own line; one press of each opens them again.
// RE-AIMED (EDIT TABS 8, the owner's order of about 07:45 UTC: "Edit" left the bookmark; a free maker's saved page draws no actions
// part): a part is pressed by its head where it is drawn; the first case pins which face draws an actions part.
const press = async (page) => {
  for (const part of ['sections', 'actions']) {
    const head = page.locator(`aside.lk-dr details[data-part="${part}"] > summary`);
    if (part === 'actions' && await head.count() === 0) continue;
    await head.click();
  }
  await page.evaluate(() => document.activeElement?.blur());
  await page.waitForTimeout(350);
};

/** The box, its ribbon, the tab's column, and the room the window gives it: the header's foot (or a pinned dark bar's), the strip's top. */
function read() {
  const aside = document.querySelector('aside.lk-dr');
  const a = aside.getBoundingClientRect();
  const s = aside.querySelector('summary').getBoundingClientRect();
  let ceiling = document.querySelector('header').getBoundingClientRect().bottom;
  for (const bar of document.querySelectorAll('[data-dark-bar]')) {
    const p = getComputedStyle(bar).position;
    if (p === 'sticky' || p === 'fixed') { const b = bar.getBoundingClientRect(); if (b.top < ceiling + 1) ceiling = Math.max(ceiling, b.bottom); }
  }
  const floor = window.innerHeight - (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sf-footer-inset')) || 0);
  const list = aside.querySelector('.lk-sl-list');
  const scroller = list || aside.querySelector('.lk-dr__body'); // its list, else (no list) its body, scrolls inside it
  const view = scroller.getBoundingClientRect();
  const actions = aside.querySelector('.lk-dr__actions');
  const buried = [];
  for (const el of aside.querySelectorAll('summary, a, button')) {
    const b = el.getBoundingClientRect();
    if (!el.getClientRects().length || b.width === 0 || getComputedStyle(el).visibility === 'hidden') continue;
    if (scroller.contains(el) && (b.top < view.top - 0.5 || b.bottom > view.bottom + 0.5)) continue; // scrolled out of view inside the box
    const top = document.elementFromPoint(b.left + Math.min(b.width / 2, 20), b.top + b.height / 2);
    if (!top || !(el === top || el.contains(top))) buried.push(`${(el.textContent || '').trim().slice(0, 24)} under ${top ? `${top.tagName.toLowerCase()}.${String(top.className).slice(0, 30)}` : 'nothing'}`);
  }
  return {
    y: Math.round(window.scrollY), room: document.documentElement.scrollHeight - window.innerHeight,
    top: a.top, bottom: a.bottom, ribbon: s.top, column: document.querySelector('.lk-sl-column').getBoundingClientRect().top,
    foot: Math.max(...[...document.querySelectorAll('[data-dark-bar]')].map((b) => b.getBoundingClientRect().bottom)),
    // the box's first rule (its first head line's lower border) and the search line's (the search input's lower border), each at
    // its middle (DOSSIER GROUND 9, unit C3 (iii))
    boxRule: s.bottom - (parseFloat(getComputedStyle(aside.querySelector('summary')).borderBottomWidth) || 0) / 2,
    searchRule: (() => { const i = document.querySelector('[role="search"] input'); return i ? i.getBoundingClientRect().bottom - (parseFloat(getComputedStyle(i).borderBottomWidth) || 0) / 2 : null; })(),
    ceiling, floor, buried,
    scrolls: scroller.scrollHeight > scroller.clientHeight + 1, hasList: !!list,
    actionsBottom: actions ? actions.getBoundingClientRect().bottom : null,
    spills: aside.scrollHeight > aside.clientHeight + 1, sideways: document.documentElement.scrollWidth > document.documentElement.clientWidth,
  };
}

/** (1) the open box and the ribbon at the six depths: each top equal within 1 px to its own at scroll 0. */
async function oneSpotFaults(page, label) {
  const faults = [];
  await scrollTo(page, 0);
  await settle(page);
  const rest = await page.evaluate(read);
  // THE SPOT (REPLACED BY DOSSIER GROUND 9, unit C3 (iii), the twenty-first chair's ruling C3; signed N-96): the box's first line
  // stands on the search line's own line, its first rule on the search line's rule within 1 px, at rest, on both faces (the part's
  // one named offset, 0 today, is from that line). It replaced: the box's top on the dark bar's foot (X-2 point 3 (b); DRAFT
  // ACTIONS 6, S2).
  if (rest.searchRule === null) faults.push(`${label}: no search line`);
  else if (Math.abs(rest.boxRule - rest.searchRule) > 1) faults.push(`${label}: at rest the box's first rule ${rest.boxRule.toFixed(1)}, the search line's ${rest.searchRule.toFixed(1)}`);
  for (const y of DEPTHS) {
    await scrollTo(page, y);
    const m = await page.evaluate(read);
    if (Math.abs(m.top - rest.top) > 1) faults.push(`${label} open @${m.y}: the box's top ${m.top.toFixed(1)}, its spot ${rest.top.toFixed(1)}`);
  }
  await scrollTo(page, 0);
  await press(page);
  const shut = await page.evaluate(read);
  // RE-AIMED (X-4 point 2 (f)): the folded box keeps the open box's spot (no ribbon, so no ribbon's own offset of 10).
  if (Math.abs(shut.top - rest.top) > 1) faults.push(`${label}: the folded box's top ${shut.top.toFixed(1)}, not the open box's ${rest.top.toFixed(1)}`);
  for (const y of DEPTHS) {
    await scrollTo(page, y);
    const m = await page.evaluate(read);
    if (Math.abs(m.ribbon - shut.ribbon) > 1) faults.push(`${label} ribbon @${m.y}: its top ${m.ribbon.toFixed(1)}, its spot ${shut.ribbon.toFixed(1)}`);
  }
  await scrollTo(page, 0);
  await press(page);
  return faults;
}

/** (2) a short window: whole between the ceiling and the floor, one spot short of the page-end fade (its last 9rem of scroll). */
async function shortFaults(page, label, scrolls, depths = [0, 60, 120, 240]) {
  const faults = [];
  await page.mouse.move(page.viewportSize().width / 2, page.viewportSize().height / 2); // the pointer over the sheet, off the box
  await scrollTo(page, 0);
  await settle(page);
  const rest = await page.evaluate(read);
  const fade = 9 * 16;
  if (rest.room < 240 + fade) faults.push(`${label}: the page scrolls only ${rest.room} px, too short to read`);
  for (const y of depths) {
    await scrollTo(page, y);
    const m = await page.evaluate(read);
    const at = `${label} @${m.y}`;
    if (Math.abs(m.top - rest.top) > 1) faults.push(`${at}: the box's top ${m.top.toFixed(1)}, its spot ${rest.top.toFixed(1)}`);
    if (m.top < m.ceiling - 1) faults.push(`${at}: the box's top ${m.top.toFixed(1)} above the header's foot ${m.ceiling.toFixed(1)}`);
    if (m.bottom > m.floor + 1) faults.push(`${at}: the box's foot ${m.bottom.toFixed(1)} under the footer strip's top ${m.floor.toFixed(1)}`);
    if (m.hasList && m.actionsBottom !== null && m.actionsBottom > m.bottom + 1) faults.push(`${at}: the actions' foot ${m.actionsBottom.toFixed(1)} past the box's ${m.bottom.toFixed(1)}`);
    if (m.spills) faults.push(`${at}: the box itself overflows (a second scroll inside it)`);
    if (m.sideways) faults.push(`${at}: the page scrolls sideways`);
    if (scrolls && !m.scrolls) faults.push(`${at}: the box does not fit, yet nothing scrolls inside it`);
    for (const b of m.buried) faults.push(`${at}: ${b}`);
  }
  return faults;
}

/** THE POWER TAB WITH A LONG LIST (the chair's message beside T-51: on the Power tab at 1,440 by 900 the box's last action lay under
 * the footer's strip): this tree's Power tab lists no section, so 24 section heads are laid into its column, as
 * e2e/dossier-bookmarks-box.spec.js lays four, and the box's list holds them. */
async function powerWithLongList(page) {
  await page.getByRole('tab', { name: /^Systems/ }).first().click();
  await page.getByRole('tab', { name: /^Power/ }).first().click();
  await page.waitForTimeout(800);
  await page.evaluate(() => {
    const lay = document.createElement('div');
    lay.innerHTML = Array.from({ length: 24 }, (_, i) => `<div class="lk-sechead"><h2 class="lk-sechead__text" id="proof-head-${i + 1}">Section ${i + 1}</h2></div>`).join('');
    document.querySelector('.lk-sl-column').prepend(lay);
  });
  await expect.poll(() => page.locator('aside.lk-dr .lk-sl-list a, aside.lk-dr .lk-sl-list button').count(), { timeout: 10_000 }).toBeGreaterThanOrEqual(24);
}

test.describe('THE BOX AND ITS RIBBON KEEP ONE SPOT ON THE SCREEN (T-51 point 1 (g) (viii))', () => {
  test.beforeEach(async ({}, testInfo) => {
    test.skip(testInfo.project.name === 'mobile-safari', 'the windows are set by the case itself');
    test.setTimeout(240_000);
  });

  test('one spot at 1,440 by 900 and 1,920 by 1,080: a made draft, then its saved page', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await madeDraft(page);
    const faults = [];
    for (const face of ['made', 'saved']) {
      if (face === 'saved') await toSaved(page);
      // RE-AIMED (EDIT TABS 8, the owner's order of about 07:45 UTC): the made draft draws its actions part; a free maker's saved page
      // draws none. RE-AIMED AGAIN (6cc78bf585, the owner's order of about 15:18 UTC on 2026-12-22): a maker's saved page that holds an eye
      // or a quill draws the part with its one line, "Hide marks".
      await expect(page.locator('aside.lk-dr details[data-part="actions"]'), `${face}: the actions part`).toHaveCount(1);
      if (face === 'saved') await expect(page.locator('aside.lk-dr .lk-dr__actions .lk-act__press')).toHaveText(['Hide marks']);
      for (const [w, h] of [[1440, 900], [1920, 1080]]) {
        await page.setViewportSize({ width: w, height: h });
        faults.push(...await oneSpotFaults(page, `${face} ${w}x${h}`));
      }
    }
    expect(faults).toEqual([]);
  });

  test('a short window: whole between the header and the footer strip, else its list scrolls inside it', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await madeDraft(page);
    const faults = [];
    for (const face of ['made', 'saved']) {
      if (face === 'saved') await toSaved(page);
      for (const [h, scrolls] of [[560, false], [360, true]]) {
        await page.setViewportSize({ width: 1440, height: h });
        faults.push(...await shortFaults(page, `${face} 1440x${h}`, scrolls));
      }
    }
    expect(faults).toEqual([]);
  });

  test('the Power tab with a long list at 1,440 by 900: whole above the footer strip, its list scrolling, one spot', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await madeDraft(page);
    const faults = [];
    for (const face of ['made', 'saved']) {
      if (face === 'saved') await toSaved(page);
      await powerWithLongList(page);
      faults.push(...await shortFaults(page, `${face} Power 1440x900`, true, DEPTHS.filter((y) => y < 1400)));
    }
    expect(faults).toEqual([]);
  });
});
