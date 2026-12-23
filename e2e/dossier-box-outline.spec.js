/**
 * THE BOX'S THREE FREE SIDES ARE ORGANIC, NEVER STRAIGHT (FIRST SCREEN 4, unit 5; the owner's word, "make sure the border is organic
 * and not straight", T-34 point 2 (c); the chair's measure, T-36 point 2). On a saved page and on a made draft at 1,920 by 800, open:
 * the box's own border image, read off the live box with its outsets and drawn again at the box's own size on black, so the paper's
 * coverage reads as brightness; along each free side (the far side, the short top, the foot) the half-covered boundary
 * moves at least 10 px from side to side with at least 3 turns (a turn: the boundary goes back by more than 2 px), and no stretch
 * of 48 px lies straight within 1 px (a line fitted to it); the near side, where the box meets the sheet, has no outset at all.
 * Nothing animated: the image is still.
 */
import { test, expect } from '@playwright/test';
import sharp from 'sharp';

const MOCK_FREE_AUTH = {
  user: { id: 'mock-free-e2e', email: 'wanderer@example.test', user_metadata: {} },
  session: { access_token: 'mock-token' },
  tier: 'free', role: 'user', displayName: 'Wanderer', isFounder: false, needsVerification: false, emailNotifications: true,
};

/** How a side's boundary runs: its spread, its turns, and how many 48 px stretches lie straight within 1 px. */
function judge(t) {
  const range = Math.max(...t) - Math.min(...t);
  let turns = 0, dir = 0, ext = t[0];
  for (const a of t) {
    if (dir >= 0 && a < ext - 2) { if (dir > 0) turns += 1; dir = -1; ext = a; }
    else if (dir <= 0 && a > ext + 2) { if (dir < 0) turns += 1; dir = 1; ext = a; }
    else if ((dir > 0 && a > ext) || (dir < 0 && a < ext)) ext = a;
  }
  let straight = 0;
  for (let i = 0; i + 48 <= t.length; i += 1) {
    const s = t.slice(i, i + 48); const mx = 23.5; const my = s.reduce((a, b) => a + b, 0) / 48;
    let sxy = 0, sxx = 0; s.forEach((y, x) => { sxy += (x - mx) * (y - my); sxx += (x - mx) ** 2; });
    const k = sxy / sxx;
    if (Math.max(...s.map((y, x) => Math.abs(y - (my + k * (x - mx))))) <= 1) straight += 1;
  }
  return { range, turns, straight, length: t.length };
}

async function open(page, face) {
  await page.addInitScript((auth) => { try { localStorage.setItem('settlement_mock_auth', JSON.stringify(auth)); } catch { /* private mode */ } }, MOCK_FREE_AUTH);
  await page.goto('/create');
  await page.getByRole('button', { name: /^Forge a town/ }).click();
  await expect(page.locator('[role="tabpanel"]')).toBeVisible({ timeout: 40_000 });
  if (face === 'saved') {
    // THE SAVE STANDS AMONG THE BOOKMARKS' ACTIONS (DRAFT ACTIONS 1, T-35 point 2 (c)): re-aimed by its place alone.
    if (await page.locator('.lk-dr-row__more').isVisible()) await page.locator('.lk-dr-row__more > summary').click();
    await page.locator('.lk-dr__verbs--draft').getByRole('button', { name: /^Save to Library$/ }).click();
    await expect(page.getByRole('button', { name: /Saved to Library/ })).toBeVisible({ timeout: 10_000 });
    const id = await page.evaluate(() => String(JSON.parse(localStorage.getItem('dnd_settlement_saves') || '[]')[0]?.id ?? ''));
    await page.goto(`/settlements/${encodeURIComponent(id)}`);
    await expect(page.locator('[role="tabpanel"]')).toBeVisible({ timeout: 30_000 });
  } else if (await page.locator('aside.lk-dr').count() === 0) {
    // this lane's tree lists nothing on a made draft (no rebuilt tab; the actions are another lane's): four heads laid in as a
    // rebuilt tab prints them, so the box stands (as e2e/dossier-bookmarks-box.spec.js does)
    await page.evaluate(() => { const lay = document.createElement('div'); lay.innerHTML = [1, 2, 3, 4].map((n) => `<div class="lk-sechead"><h2 class="lk-sechead__text" id="proof-head-${n}">Section ${n}</h2></div>`).join(''); document.querySelector('.lk-sl-column').prepend(lay); });
  }
  await expect(page.locator('aside.lk-dr')).toHaveCount(1);
}

test.describe('THE BOX\'S THREE FREE SIDES ARE ORGANIC, never straight', () => {
  test.beforeEach(async ({}, testInfo) => {
    test.skip(testInfo.project.name === 'mobile-safari', 'the window is set by the case itself');
    test.setTimeout(180_000);
  });
  for (const face of ['saved', 'made']) {
    test(`${face}: each free side wanders, none lies straight, the near side bare`, async ({ page, browser }) => {
      await page.setViewportSize({ width: 1920, height: 800 });
      await open(page, face);
      const b = await page.evaluate(() => {
        const a = document.querySelector('aside.lk-dr'); const cs = getComputedStyle(a); const r = a.getBoundingClientRect();
        return { src: cs.borderImageSource, outset: cs.borderImageOutset.split(' ').map(parseFloat), w: Math.round(r.width), h: Math.round(r.height), anim: cs.animationName };
      });
      expect(b.src, 'presence control: the box draws an image').toMatch(/^url\(/);
      const [ot, or, ob, ol] = [b.outset[0], b.outset[1] ?? b.outset[0], b.outset[2] ?? b.outset[0], b.outset[3] ?? b.outset[1] ?? b.outset[0]];
      expect(or, 'the near side, where the box meets the sheet, has no outset').toBe(0);
      const W = b.w + ol, H = b.h + ot + ob;
      const ctx = await browser.newContext({ viewport: { width: W + 8, height: H + 8 }, deviceScaleFactor: 1 });
      const p = await ctx.newPage();
      await p.setContent(`<body style="margin:0;background:#000"><div style="width:${W}px;height:${H}px;background:${b.src.replace(/"/g, "'")} 0 0 / 100% 100% no-repeat"></div></body>`);
      const png = await p.screenshot({ clip: { x: 0, y: 0, width: W, height: H } });
      await ctx.close();
      const { data, info } = await sharp(png).raw().toBuffer({ resolveWithObject: true });
      const v = (x, y) => data[(y * info.width + x) * info.channels];
      const HALF = 125; // the paper (251,245,230) half laid over black
      const far = [], top = [], foot = [];
      for (let y = Math.round(ot); y < Math.round(ot) + b.h; y += 1) { let x = 0; while (x < W && v(x, y) < HALF) x += 1; far.push(x); }
      for (let x = Math.round(ol); x < W; x += 1) { let y = 0; while (y < H && v(x, y) < HALF) y += 1; top.push(y); }
      for (let x = Math.round(ol); x < W; x += 1) { let y = H - 1; while (y >= 0 && v(x, y) < HALF) y -= 1; foot.push(H - 1 - y); }
      const faults = [];
      for (const [side, t] of [['the far side', far], ['the top', top], ['the foot', foot]]) {
        const j = judge(t);
        if (j.range < 10) faults.push(`${face}: ${side} moves ${j.range} px`);
        if (j.turns < 3) faults.push(`${face}: ${side} turns ${j.turns} times`);
        if (j.straight > 0) faults.push(`${face}: ${side} has ${j.straight} straight stretches of 48 px (of ${j.length} px)`);
      }
      // THE WORDS KEEP THEIR ROOM: at every wander the half-covered boundary stands outside the box, in its outsets alone
      if (Math.max(...far) > ol || Math.max(...top) > ot || Math.max(...foot) > ob) faults.push(`${face}: the paper's edge enters the box (far ${Math.max(...far)} of ${ol}, top ${Math.max(...top)} of ${ot}, foot ${Math.max(...foot)} of ${ob})`);
      // RE-AIMED (the owner's order of 2026-12-23): the page-end fade, the one animation the box had, is gone
      expect(b.anim, 'nothing of the edge is animated').toBe('none');
      expect(faults).toEqual([]);
    });
  }
});
