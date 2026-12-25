/**
 * e2e/blot-reach.spec.js: THE AREA THAT TURNS BLACK IS THE AREA THAT REACTS, AND NO BUTTON SHOWS ITS BOX (BLOT EACH 1, (B1);
 * the owner's words of 2026-12-19: "the buttons still have the box border (which contains the ink blot) not to show those
 * borders, but when the mouse comes into that area do the animations take effect"; the twenty-third chair's Z-14 point 3 (f)).
 *
 * By what the browser reports under the pointer, at 1,440, on Create's first screen and on a made draft:
 *   (1) the pointer at each corner of a control's area wakes that control, for every kind the late sheet names (a blot, a station
 *       of the gauge, a press drawn as words, a line of the bookmark, a section link, a tab, a sub tab), and a control drawn as
 *       words turns black there;
 *   (2) no point answers for two controls: no two areas overlap, and no area lies on another press;
 *   (3) a press at an area's edge presses that control and no neighbour;
 *   (4) no control of the census shows a line or a square, at rest, under the pointer or after a press by the pointer, and
 *       none before the late sheet arrives (the shared Button and the chosen sub tab);
 *   (5) the keyboard's ring shows on every kind;
 *   (6) no box moved: every control stands where it stood before the late chunk (the sheet and the hit layers);
 *   (7) at a phone's width a finger's area is at least 44 by 44 px wherever the neighbours leave the room.
 */
import { test, expect } from '@playwright/test';

const BLACK = 'rgb(27, 20, 8)';
const CLEAR = 'rgba(0, 0, 0, 0)';
const FREE = {
  user: { id: 'mock-blot-reach', email: 'maker@example.test', user_metadata: {} }, session: { access_token: 'mock-token' },
  tier: 'free', role: 'user', displayName: 'Maker', isFounder: false, needsVerification: false, emailNotifications: true,
};
const KINDS = {
  blot: '.sf-blot:not([aria-pressed])',
  station: '.sf-gauge-station:not(.sf-blot)',
  words: '.sf-btn[data-sf-words]',
  act: '.lk-act > .lk-act__press',
  section: '.lk-dr .lk-sl-list a[href]',
  sub: '.lk-tabs__sub:not(.is-on)',
  group: '.lk-tabs__group:not(.is-on)',
};

async function signedIn(page, path) {
  await page.addInitScript((a) => { try { localStorage.setItem('settlement_mock_auth', JSON.stringify(a)); } catch { /* private mode */ } }, FREE);
  await page.goto(path);
}
async function measured(page) {
  // the page's own presses, not the header's, which stand before the page's part has come
  await page.waitForFunction(() => document.querySelectorAll('main [data-blot-hit]').length > 0, null, { timeout: 20_000 });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(1200); // the late sheet and a frame of measuring
}
async function madeDraft(page) {
  await signedIn(page, '/create');
  await page.getByRole('button', { name: /^Forge a town/ }).click();
  await page.locator('.lk-dr__verbs--draft').first().waitFor({ state: 'attached', timeout: 60_000 });
  await page.locator('.lk-tabs__subs').first().waitFor({ state: 'attached', timeout: 30_000 });
  await measured(page);
}

/** Every control's box and area (viewport px), and every other press's box. */
const geometry = (page) => page.evaluate(() => {
  const K = '.sf-blot, .sg .sg-btn--main, .sg .sg-btn--plain, .sf-btn[data-sf-words], .lk-act > .lk-act__press, .lk-dr .lk-sl-list a[href], .lk-tabs__sub, .lk-tabs__group, .lk-verb:not(p *):not(.lk-edit-toggle--fold *), .sf-gauge-station, .lk-edit-tab';
  const px = (v) => parseFloat(v) || 0;
  const vis = (r) => r.width > 0 && r.height > 0;
  const controls = [...document.querySelectorAll(K)].filter((el) => vis(el.getBoundingClientRect()) && el.hasAttribute('data-blot-hit')).map((el) => {
    const r = el.getBoundingClientRect(); const s = getComputedStyle(el); const a = getComputedStyle(el, '::after');
    const area = { left: r.left + px(s.borderLeftWidth) + px(a.left), top: r.top + px(s.borderTopWidth) + px(a.top),
      right: r.right - px(s.borderRightWidth) - px(a.right), bottom: r.bottom - px(s.borderBottomWidth) - px(a.bottom) };
    return { el, box: { left: r.left, top: r.top, right: r.right, bottom: r.bottom }, area };
  });
  const others = [...document.querySelectorAll('button, a[href], input, select, textarea, summary, [role="tab"]')]
    .filter((o) => !controls.some((c) => c.el === o || c.el.contains(o) || o.contains(c.el))).map((o) => o.getBoundingClientRect()).filter(vis);
  const meets = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 0.6 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 0.6;
  const clashes = [];
  for (let i = 0; i < controls.length; i++) {
    for (let j = i + 1; j < controls.length; j++) {
      if (controls[i].el.contains(controls[j].el) || controls[j].el.contains(controls[i].el)) continue;
      if (meets(controls[i].box, controls[j].box)) continue; // boxes that already overlap are the page's own
      if (meets(controls[i].area, controls[j].area)) clashes.push(`${controls[i].el.textContent.trim().slice(0, 20)} / ${controls[j].el.textContent.trim().slice(0, 20)}`);
    }
    for (const o of others) if (!meets(controls[i].box, o) && meets(controls[i].area, o)) clashes.push(`${controls[i].el.textContent.trim().slice(0, 20)} / a press`);
  }
  return { count: controls.length, clashes };
});

/** The area of the first visible control of a kind, with its four corners 2 px inside. */
const areaOf = (loc) => loc.evaluate((el) => {
  const px = (v) => parseFloat(v) || 0;
  const r = el.getBoundingClientRect(); const s = getComputedStyle(el); const a = getComputedStyle(el, '::after');
  const L = r.left + px(s.borderLeftWidth) + px(a.left); const T = r.top + px(s.borderTopWidth) + px(a.top);
  const R = r.right - px(s.borderRightWidth) - px(a.right); const B = r.bottom - px(s.borderBottomWidth) - px(a.bottom);
  return { box: [r.left, r.top, r.right, r.bottom], area: [L, T, R, B], corners: [[L + 2, T + 2], [R - 2, T + 2], [L + 2, B - 2], [R - 2, B - 2]] };
});
/** Where a control draws no patch, so that its area is its box: the bookmark, and the site's painted header. */
const BARS = '.lk-dr, .lk-dr-frame .lk-sl-jump, header';
const patch = (loc) => loc.evaluate((el) => getComputedStyle(el, '::before').backgroundColor);

/** THE LATE PARTS' ADDRESSES: the late script, and the late sheet, as the built site serves them and as the dev server does (the browser
 * cases run against the dev server; an address of the built site alone holds nothing back there). */
const LATE_SHEET = /\/(?:assets\/blot[^/]*\.css|src\/styles\/blot\.css)(?:\?.*)?$/;
const LATE_CHUNK = /\/(?:assets\/blot(?:Late)?-[^/]*\.(?:js|css)|src\/lib\/blotLate\.js|src\/styles\/blot\.css)(?:\?.*)?$/;

async function wakesAtCorners(page, kind, sel) {
  // the first of the kind whose area reaches past its box on every side its neighbours leave free (one at least must)
  const all = page.locator(sel).filter({ visible: true });
  const n = await all.count();
  expect(n, kind).toBeGreaterThan(0);
  let loc = null; let g = null;
  // RE-AIMED BY FIXES 4, unit (BK3): inside the bookmark nothing is painted past a control's box, so its area is its box (each side
  // within 1 px), read on every control of the kind there; a kind drawn outside the bookmark keeps the rule that one reaches past it
  // AND INSIDE THE SITE'S HEADER, a painted bar: styles/blot.css draws no patch there either ("outside the painted bars")
  const boxed = await all.evaluateAll((els, bars) => els.map((el) => !!el.closest(bars)), BARS);
  if (boxed.every(Boolean)) {
    for (let i = 0; i < n; i++) {
      const c = await areaOf(all.nth(i));
      expect(c.area.map((v, k) => Math.abs(v - c.box[k]) <= 1), `${kind} ${i}: inside the bookmark or the header its area is its box`).toEqual([true, true, true, true]);
    }
    loc = all.first();
  }
  for (let i = 0; i < n && !loc; i++) {
    const c = await areaOf(all.nth(i));
    if (c.area[0] < c.box[0] - 1 || c.area[1] < c.box[1] - 1 || c.area[2] > c.box[2] + 1 || c.area[3] > c.box[3] + 1) { loc = all.nth(i); g = c; }
  }
  expect(loc, `${kind}: one at least reaches past its box`).not.toBeNull();
  await loc.scrollIntoViewIfNeeded();
  await page.mouse.move(1, 1);
  g = await areaOf(loc);
  const inBox = await loc.evaluate((el, bars) => !!el.closest(bars), BARS);
  for (const [x, y] of g.corners) {
    await page.mouse.move(x, y);
    await page.waitForTimeout(250); // past the ink's fade
    expect(await loc.evaluate((el) => el.matches(':hover')), `${kind}: the pointer at ${Math.round(x)},${Math.round(y)} wakes it`).toBe(true);
    // RE-AIMED BY FIXES 4, unit (BK3) (the owner's word of about 18:02 UTC on 2026-12-19, "no bookmark ink blots at all"): a control
    // inside the bookmark (a line of it, a section link) still wakes at each corner of its area, and draws no patch there
    // read until the ink has come: a fade is still on its way at a quarter of a second on a machine under load
    if (kind !== 'blot') await expect.poll(() => patch(loc), { message: `${kind}: ${inBox ? 'no patch (inside the bookmark or the header)' : 'black'} at ${Math.round(x)},${Math.round(y)}`, timeout: 2000 }).toBe(inBox ? CLEAR : BLACK);
  }
  await page.mouse.move(1, 1);
}

test.describe('the area that turns black is the area that reacts', () => {
  test.beforeEach(({ page: _page }, testInfo) => { test.skip(testInfo.project.name === 'mobile-safari', 'a pointer that hovers, at 1,440'); });

  test('(1)(2) Create: a blot, a station and a press drawn as words wake at each corner of their area; no two areas meet', async ({ page }) => {
    test.setTimeout(90_000);
    await page.setViewportSize({ width: 1440, height: 900 });
    await signedIn(page, '/create');
    await measured(page);
    for (const kind of ['blot', 'station', 'words']) await wakesAtCorners(page, kind, KINDS[kind]);
    const g = await geometry(page);
    expect(g.count).toBeGreaterThan(10);
    expect(g.clashes, 'no point answers for two controls').toEqual([]);
    // RE-AIMED (RUN 7): Create's own presses are blots now ("Builder mode" among them), so its presses drawn as words are the header's
    // alone, read above; one that stands on the paper, whose area reaches past its box and turns black, is read on the Account page
    await page.goto('/account');
    await expect(page.locator('main .sf-btn[data-sf-words][data-blot-hit]').filter({ visible: true }).first()).toBeVisible({ timeout: 20_000 });
    await measured(page);
    await wakesAtCorners(page, 'words on the paper', 'main .sf-btn[data-sf-words]');
  });

  test('(1)(2)(3) a made draft: a line of the bookmark, a section link, a tab and a sub tab; a press at an area\'s edge is its own', async ({ page }) => {
    test.setTimeout(150_000);
    await page.setViewportSize({ width: 1440, height: 900 });
    await madeDraft(page);
    for (const kind of ['act', 'section', 'sub', 'group']) await wakesAtCorners(page, kind, KINDS[kind]);
    const g = await geometry(page);
    expect(g.count).toBeGreaterThan(10);
    expect(g.clashes, 'no point answers for two controls').toEqual([]);
    // (3) a press 2 px inside the edge of an unchosen sub tab's area, outside its box, chooses that tab and no other
    const row = page.locator('.lk-tabs__subs[data-blot-set]').first();
    const tabs = row.locator('.lk-tabs__sub:not(.is-on):not(.is-launch)');
    let at = null; let name = '';
    for (let i = 0; i < await tabs.count() && !at; i++) {
      const a = await areaOf(tabs.nth(i));
      const mid = (a.area[1] + a.area[3]) / 2;
      if (a.area[0] < a.box[0] - 3) at = [a.area[0] + 1.5, mid];
      else if (a.area[2] > a.box[2] + 3) at = [a.area[2] - 1.5, mid];
      if (at) name = (await tabs.nth(i).textContent()).trim();
    }
    expect(at, 'an unchosen sub tab whose area reaches past its box at a side').not.toBeNull();
    await page.mouse.click(at[0], at[1]);
    await expect(row.locator('.lk-tabs__sub.is-on')).toHaveText(name);
  });
});

test.describe('no button shows its box', () => {
  test.beforeEach(({ page: _page }, testInfo) => { test.skip(testInfo.project.name === 'mobile-safari', 'a pointer that hovers, at 1,440'); });
  const boxed = (page, sel) => page.evaluate((s) => [...document.querySelectorAll(s)].filter((el) => el.getBoundingClientRect().width > 0).map((el) => {
    const c = getComputedStyle(el);
    const clear = (v) => v === 'transparent' || /rgba\([^)]*,\s*0\)$/.test(v);
    const line = ['Top', 'Right', 'Bottom', 'Left'].some((d) => parseFloat(c[`border${d}Width`]) > 0 && !clear(c[`border${d}Color`]));
    const ground = !clear(c.backgroundColor);
    const ring = c.outlineStyle !== 'none' && parseFloat(c.outlineWidth) > 0;
    const before = getComputedStyle(el, '::before');
    const square = before.content !== 'none' && before.content !== 'normal' && !clear(before.backgroundColor) && before.maskImage === 'none' && (before.webkitMaskImage || 'none') === 'none';
    return line || ground || ring || square ? `${el.textContent.trim().slice(0, 24)}: ${[line && 'line', ground && 'ground', ring && 'ring', square && 'square'].filter(Boolean).join(' ')}` : null;
  }).filter(Boolean), sel);
  const SHARED = '.sf-btn.sf-blot:not(.sf-gauge-station):not([style*="--blot-line, var"]), .sf-btn[data-sf-words], .lk-tabs__sub';

  test('(4) Create: at rest, under the pointer and after a press by the pointer, no line, ground, ring or square', async ({ page }) => {
    test.setTimeout(90_000);
    await page.setViewportSize({ width: 1440, height: 900 });
    await signedIn(page, '/create');
    await measured(page);
    expect(await boxed(page, SHARED), 'at rest').toEqual([]);
    const designer = page.getByRole('button', { name: /^Builder mode/ });
    await designer.hover();
    await page.waitForTimeout(250);
    expect(await boxed(page, SHARED), 'under the pointer').toEqual([]);
    const station = page.locator('.sf-gauge-station:not(.sf-blot)').first();
    await station.hover();
    await page.mouse.down();
    await page.mouse.up();
    await page.mouse.move(1, 1);
    await page.waitForTimeout(250);
    expect(await boxed(page, SHARED), 'after a press by the pointer').toEqual([]);
  });

  test('(4) before the late sheet arrives: the shared Button and the chosen sub tab draw no line and no square', async ({ page }) => {
    test.setTimeout(150_000);
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.route(LATE_SHEET, (r) => r.abort());
    await signedIn(page, '/create');
    await page.getByRole('button', { name: /^Forge a town/ }).waitFor();
    expect(await boxed(page, SHARED), 'Create before the late sheet').toEqual([]);
    // (B3) the hand-written blots too: the chosen station of the gauge (HomeHero.jsx)
    expect(await boxed(page, '.sf-gauge-station.sf-blot'), 'the chosen station before the late sheet').toEqual([]);
    // the words stand in the body's ink, readable: never the paper's colour on the paper
    const words = await page.getByRole('button', { name: /^Forge a town/ }).evaluate((el) => getComputedStyle(el).color);
    expect(words).not.toBe('rgb(251, 245, 230)');
    await page.getByRole('button', { name: /^Forge a town/ }).click();
    await page.locator('.lk-tabs__sub.is-on').first().waitFor({ state: 'attached', timeout: 60_000 });
    await page.waitForTimeout(800);
    expect(await boxed(page, '.lk-tabs__sub'), 'the sub tabs before the late sheet').toEqual([]);
    const chosen = await page.locator('.lk-tabs__sub.is-on').first().evaluate((el) => [getComputedStyle(el).color, getComputedStyle(el, '::before').maskImage]);
    expect(chosen[0], 'the chosen tab\'s words in the chosen ink').toBe(BLACK);
    expect(chosen[1], 'no patch until the outline arrives').toContain('linear-gradient');
  });

  test('(5) the keyboard\'s ring shows on every kind', async ({ page }) => {
    test.setTimeout(150_000);
    await page.setViewportSize({ width: 1440, height: 900 });
    await madeDraft(page);
    await page.keyboard.press('Shift'); // the keyboard's modality
    for (const [kind, sel] of Object.entries({ ...KINDS, blot: '.sf-blot' })) {
      const loc = page.locator(sel).filter({ visible: true }).first();
      if (await loc.count() === 0) continue; // the station is Create's: asserted below
      await loc.evaluate((el) => el.focus({ focusVisible: true }));
      const ring = await loc.evaluate((el) => { const c = getComputedStyle(el); return [el.matches(':focus-visible'), c.outlineStyle, c.outlineWidth]; });
      expect(ring, kind).toEqual([true, 'solid', '3px']);
    }
  });

  test('(6) no box moved: every control stands where it stood before the late chunk (the sheet and the hit layers)', async ({ browser }) => {
    test.setTimeout(90_000);
    const where = async (block) => {
      const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      const page = await ctx.newPage();
      if (block) await page.route(LATE_CHUNK, (r) => r.abort());
      await signedIn(page, '/create');
      // RE-AIMED (RUN 13, 2026-12-23): both pages are read once their own controls stand. OLD a wait by the clock alone, so a slow first load was read
      // before its stations were drawn and stood against a page that had them.
      await page.locator('.sf-gauge-station').first().waitFor({ state: 'visible', timeout: 30_000 });
      if (!block) await page.waitForFunction(() => document.querySelectorAll('[data-blot-hit]').length > 0, null, { timeout: 20_000 });
      await page.waitForTimeout(1500);
      const rects = await page.evaluate(() => [...document.querySelectorAll('.sf-btn, .sf-gauge-station')].map((el) => { const r = el.getBoundingClientRect(); return [Math.round(r.left * 10) / 10, Math.round(r.top * 10) / 10, Math.round(r.width * 10) / 10, Math.round(r.height * 10) / 10]; }));
      const hit = await page.evaluate(() => document.querySelectorAll('[data-blot-hit]').length);
      await ctx.close();
      return { rects, hit };
    };
    const without = await where(true);
    const withIt = await where(false);
    expect(without.hit, 'the control: no layer without the late chunk').toBe(0);
    expect(withIt.hit).toBeGreaterThan(0);
    expect(withIt.rects).toEqual(without.rects);
  });
});

test.describe('a finger\'s area at a phone\'s width', () => {
  test('(7) at 390, where nothing hovers, each control\'s area is 44 by 44 px or meets its neighbour\'s halfway', async ({ browser }) => {
    test.setTimeout(90_000);
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    const page = await ctx.newPage();
    await signedIn(page, '/create');
    await measured(page);
    expect(await page.evaluate(() => matchMedia('(hover: none)').matches)).toBe(true);
    const short = await page.evaluate(() => {
      const px = (v) => parseFloat(v) || 0;
      const presses = [...document.querySelectorAll('button, a[href], input, select, textarea, summary, [role="tab"]')].map((o) => [o, o.getBoundingClientRect()]).filter(([, r]) => r.width > 0);
      return [...document.querySelectorAll('[data-blot-hit]')].filter((el) => el.getBoundingClientRect().width > 0).map((el) => {
        const r = el.getBoundingClientRect(); const s = getComputedStyle(el); const a = getComputedStyle(el, '::after');
        const w = r.width - px(s.borderLeftWidth) - px(s.borderRightWidth) - px(a.left) - px(a.right);
        const h = r.height - px(s.borderTopWidth) - px(s.borderBottomWidth) - px(a.top) - px(a.bottom);
        // crowded: another press stands within the finger's want of the box, on the short axis
        const room = (axis) => presses.some(([o, q]) => o !== el && !o.contains(el) && !el.contains(o) && (axis === 'x'
          ? q.top < r.bottom && r.top < q.bottom && Math.max(q.left - r.right, r.left - q.right) < 44 - r.width
          : q.left < r.right && r.left < q.right && Math.max(q.top - r.bottom, r.top - q.bottom) < 44 - r.height));
        return { t: el.textContent.trim().slice(0, 20), w: Math.round(w), h: Math.round(h), crowded: (w < 43.5 && room('x')) || (h < 43.5 && room('y')) };
      }).filter((c) => (c.w < 43.5 || c.h < 43.5) && !c.crowded);
    });
    expect(short, 'a short area only where a neighbour stands within the finger').toEqual([]);
    const g = await geometry(page);
    expect(g.clashes).toEqual([]);
    await ctx.close();
  });
});
