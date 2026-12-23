/**
 * e2e/blot-each.spec.js: EVERY BLOT ITS OWN OUTLINE (BLOT EACH 1, (B2); the owner's words of 2026-12-19: "The same thing with
 * the ink blot buttons, every single one is unique to each other"; the twenty-third chair's Z-14 point 3 (e)).
 *
 * On the built site, at 1,440:
 *   (1) on three busy pages (the landing, Create, a made draft) every control's name has its own outline (two controls of one
 *       name wear one, by the chair's rule of 07:23 UTC: a function of the control's own stable name and nothing else), and the
 *       same after a reload;
 *   (2) the outlines differ in what is painted, not in their strings alone: six of them, each painted as a mask of one size,
 *       give six different pictures;
 *   (3) NO JUMP: the outline a blot shows on the first frame its ink appears is its own, final one.
 */
import { test, expect } from '@playwright/test';

const FREE = {
  user: { id: 'mock-blot-each', email: 'maker@example.test', user_metadata: {} }, session: { access_token: 'mock-token' },
  tier: 'free', role: 'user', displayName: 'Maker', isFounder: false, needsVerification: false, emailNotifications: true,
};
const DEALT = '.sf-blot, .sg .sg-btn--main, .sg .sg-btn--plain, .sf-btn[data-sf-words], .lk-act > .lk-act__press, .lk-dr .lk-sl-list a[href], .lk-tabs__sub, .lk-tabs__group, .lk-verb:not(p *):not(.lk-edit-toggle--fold *), .sf-gauge-station, .lk-edit-tab, .gv-mention__name';

async function open(page, path) {
  await page.addInitScript((a) => { try { localStorage.setItem('settlement_mock_auth', JSON.stringify(a)); } catch { /* private mode */ } }, FREE);
  await page.goto(path);
  if (path === '/forge') {
    await page.goto('/create');
    await page.getByRole('button', { name: /^Forge a town/ }).click();
    await page.locator('.lk-tabs__sub.is-on').first().waitFor({ state: 'attached', timeout: 60_000 });
  }
  await dealt(page);
}
/** Every control of the page is drawn and dealt: the page's own requests ended, and the count of dealt controls held for 1.2 s (a
 * control that arrives with a late part of the page, as the landing's samples and the Forge's sizes do, is waited for). */
async function dealt(page) {
  await page.waitForLoadState('networkidle');
  await page.waitForFunction(() => {
    const n = document.querySelectorAll('[style*="--blot-own-calm"]').length;
    const w = window; if (w.__dealt !== n) { w.__dealt = n; w.__dealtAt = performance.now(); }
    return n > 3 && performance.now() - w.__dealtAt > 1200;
  }, null, { timeout: 30_000 });
}
/** Each dealt control's words and its two outlines, in the page's order. */
const outlines = (page) => page.evaluate((sel) => [...document.querySelectorAll(sel)].filter((el) => el.getBoundingClientRect().width > 0).map((el) => ({
  words: el.textContent.trim().slice(0, 30), calm: el.style.getPropertyValue('--blot-own-calm'), tight: el.style.getPropertyValue('--blot-own-tight'),
  // the control's own stable name (lib/blotDeal.js nameOf): its kind and its words, figures taken out
  name: [[...el.classList].filter((c) => !/^(is-|oc-m-)/.test(c)).sort().join('.'), (el.textContent || '').trim() || el.getAttribute('aria-label') || '',
    ...['aria-label', 'href', 'value', 'name'].map((a) => el.getAttribute(a) || '')].map((v) => v.replace(/[0-9][0-9.,:%]*/g, '#').replace(/\s+/g, ' ').trim().slice(0, 80)).join('|'),
})), DEALT);

test.describe('every blot its own outline', () => {
  test.beforeEach(({ page: _page }, testInfo) => { test.skip(testInfo.project.name === 'mobile-safari', 'at 1,440'); });

  for (const path of ['/', '/create', '/forge']) {
    test(`(1) ${path === '/forge' ? 'a made draft' : path}: every name its own outline, the same after a reload`, async ({ page }) => {
      test.setTimeout(150_000);
      await page.setViewportSize({ width: 1440, height: 900 });
      await open(page, path);
      const first = await outlines(page);
      expect(first.length, 'presence control: the page holds dealt controls').toBeGreaterThan(5);
      for (const o of first) { expect(o.calm, o.words).toMatch(/^url\("data:image\/svg\+xml,/); expect(o.tight, o.words).toMatch(/^url\("data:image\/svg\+xml,/); }
      // THE CHAIR'S RULE OF 07:23 UTC: an outline is a function of the control's own stable name and nothing else, so two
      // controls of one name wear one outline, and controls of different names wear different ones
      const names = new Set(first.map((o) => o.name));
      expect(new Set(first.map((o) => o.calm)).size, 'one calm outline a name').toBe(names.size);
      expect(new Set(first.map((o) => o.tight)).size, 'one tight outline a name').toBe(names.size);
      for (const o of first) expect(first.filter((q) => q.name === o.name).every((q) => q.calm === o.calm), o.name).toBe(true);
      // the painted patch reads the control's own outline (a blot's, or a press's under the pointer)
      const worn = await page.evaluate((sel) => [...document.querySelectorAll(sel)].filter((el) => getComputedStyle(el, '::before').maskImage.startsWith('url('))
        .map((el) => [getComputedStyle(el, '::before').maskImage, el.style.getPropertyValue('--blot-own-calm'), el.style.getPropertyValue('--blot-own-tight')])
        .filter(([m, c, t]) => m !== c && m !== t).length, DEALT);
      expect(worn, 'every patch on the page wears its control\'s own outline').toBe(0);
      if (path === '/forge') return; // a made draft is forged again on a reload: another town
      await page.reload();
      await dealt(page);
      expect(await outlines(page), 'the same outlines after a reload').toEqual(first);
    });
  }

  test('(2) six outlines, painted at one size, give six different pictures', async ({ page }) => {
    test.setTimeout(90_000);
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page, '/create');
    const urls = (await outlines(page)).slice(0, 6).map((o) => o.calm);
    expect(urls).toHaveLength(6);
    await page.evaluate((us) => {
      const wrap = document.createElement('div');
      wrap.id = 'blot-each-probe';
      wrap.style.cssText = 'position:fixed;left:0;top:0;z-index:2147483647;background:#fff;display:flex;flex-direction:column;gap:4px;padding:4px';
      for (const u of us) {
        const d = document.createElement('div');
        d.style.cssText = `width:180px;height:60px;background:#000;-webkit-mask:${u} 0 0/100% 100% no-repeat;mask:${u} 0 0/100% 100% no-repeat`;
        wrap.appendChild(d);
      }
      document.body.appendChild(wrap);
    }, urls);
    await page.waitForTimeout(300);
    const shots = [];
    const probes = page.locator('#blot-each-probe > div');
    for (let i = 0; i < 6; i++) shots.push((await probes.nth(i).screenshot()).toString('base64'));
    expect(new Set(shots).size, 'six different pictures').toBe(6);
  });

  test('(3) no jump: the first frame a blot\'s ink appears, its outline is its own, final one', async ({ page }) => {
    test.setTimeout(90_000);
    await page.setViewportSize({ width: 1440, height: 900 });
    // every animation frame, before paint: the first blot's patch mask once one is drawn
    await page.addInitScript(() => {
      window.__blotFrames = [];
      const look = () => {
        const el = document.querySelector('.sf-blot');
        if (el) {
          const m = getComputedStyle(el, '::before').maskImage;
          if (m && m.startsWith('url(')) window.__blotFrames.push([m, el.style.getPropertyValue('--blot-own-calm'), el.style.getPropertyValue('--blot-own-tight')]);
        }
        if (window.__blotFrames.length < 3) requestAnimationFrame(look);
      };
      requestAnimationFrame(look);
    });
    await open(page, '/create');
    const frames = await page.evaluate(() => window.__blotFrames);
    expect(frames.length, 'presence control: the ink was seen on a frame').toBeGreaterThan(0);
    const [mask, calm, tight] = frames[0];
    expect([calm, tight], 'its own outline on the first frame its ink shows').toContain(mask);
  });
});
