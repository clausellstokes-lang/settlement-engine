/**
 * THE BOX'S THREE FREE SIDES ARE ORGANIC, NEVER STRAIGHT (FIRST SCREEN 4, unit 5; the owner's word, "make sure the border is organic
 * and not straight", T-34 point 2 (c); the chair's measure, T-36 point 2). On a saved page and on a made draft at 1,920 by 800, open:
 * the box's own paper layer, shot alone on black where it stands, so the paper's coverage reads as brightness; along each free side (the far side, the short top, the foot) the half-covered boundary
 * moves at least 10 px from side to side with at least 3 turns (a turn: the boundary goes back by more than 2 px), and no stretch
 * of 48 px lies straight within 1 px (a line fitted to it). The near side, where the box meets the sheet, has a torn band of its own (since
 * 2026-12-25: at the end of a page the box hangs past the sheet's foot, and that side stood bare): from 80 px under the box's head down it wanders likewise.
 * Nothing animated: the image is still.
 */
import { test, expect } from '@playwright/test';
import sharp from 'sharp';
import { standsOnCreate } from './support/savedOnCreate.js';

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
    if (await page.locator('.lk-dr-row__more[data-part="actions"]').isVisible()) await page.locator('.lk-dr-row__more[data-part="actions"] > summary').click();
    await page.locator('.lk-dr__verbs--draft').getByRole('button', { name: /^Save to Library$/ }).click();
    await expect(standsOnCreate(page), 'saved: its own page stands on Create').toBeVisible({ timeout: 10_000 });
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
    test(`${face}: each side wanders, none lies straight`, async ({ page }) => {
      await page.setViewportSize({ width: 1920, height: 800 });
      await open(page, face);
      // read once the box stands still: on a busy machine the head above it is still being laid when the page first answers
      await expect.poll(() => page.evaluate(() => { const r = document.querySelector('aside.lk-dr').getBoundingClientRect(); const was = window.__boxStood; window.__boxStood = `${r.left} ${r.top} ${r.width} ${r.height}`; return was === window.__boxStood; }),
        { intervals: [300], timeout: 20_000, message: 'the box stands still' }).toBe(true);
      // RE-AIMED (190c60ce7d, PAPER 4, unit (5): the bookmark's box its own edge): old, the edge was the box's own border image, drawn again on
      // a page of the case's own; new, it is a layer under the box (its ::before) cut by the paper's strips, so it is shot where it stands,
      // the layer alone (the box's own ground and everything else hidden) on black
      const b = await page.evaluate(() => {
        const a = document.querySelector('aside.lk-dr'); const cs = getComputedStyle(a); const r = a.getBoundingClientRect();
        const l = getComputedStyle(a, '::before'); const n = getComputedStyle(a, '::after'); const px = (v) => parseFloat(v) || 0;
        return { mask: l.maskImage, drawn: l.content, top: -px(l.top), near: -px(l.right), beside: px(n.width), far: -px(l.left), foot: px(l.borderImageOutset.split(' ')[2]),
          x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height), anim: cs.animationName };
      });
      expect(b.drawn, 'presence control: the box\'s layer is drawn').not.toBe('none');
      expect(b.mask, 'presence control: the layer is cut by drawn strips').toContain('url(');
      const [ot, ob, ol] = [b.top, b.foot, b.far];
      expect(Math.min(ot, ob, ol), 'presence control: the layer reaches past the box at its three free sides').toBeGreaterThan(20);
      expect(Math.abs(b.near), 'the box\'s own layer has no outset at the near side: a band of its own lies there').toBe(0);
      expect(b.beside, 'presence control: that band is drawn').toBeGreaterThan(20);
      const W = b.w + ol, H = b.h + ot + ob;
      expect(b.y + b.h + ob, 'presence control: the box and its foot stand in the window').toBeLessThanOrEqual(800);
      await page.addStyleTag({ content: `html, body { background: #000 !important; } body * { visibility: hidden !important; }
        aside.lk-dr { visibility: visible !important; background: none !important; }` });
      const png = await page.screenshot({ clip: { x: b.x - ol, y: b.y - ot, width: W, height: H }, animations: 'disabled', caret: 'hide' });
      const { data, info } = await sharp(png).raw().toBuffer({ resolveWithObject: true });
      const v = (x, y) => data[(y * info.width + x) * info.channels];
      const HALF = 125; // the paper (251,245,230) half laid over black
      const far = [], top = [], foot = [];
      for (let y = Math.round(ot); y < Math.round(ot) + b.h; y += 1) { let x = 0; while (x < W && v(x, y) < HALF) x += 1; far.push(x); }
      for (let x = Math.round(ol); x < W; x += 1) { let y = 0; while (y < H && v(x, y) < HALF) y += 1; top.push(y); }
      for (let x = Math.round(ol); x < W; x += 1) { let y = H - 1; while (y >= 0 && v(x, y) < HALF) y -= 1; foot.push(H - 1 - y); }
      const NEAR = 80; // where the band has opened under the box's head
      const beside = await page.screenshot({ clip: { x: b.x + b.w, y: b.y + NEAR, width: b.beside, height: b.h - NEAR }, animations: 'disabled', caret: 'hide' });
      const n = await sharp(beside).raw().toBuffer({ resolveWithObject: true });
      const near = Array.from({ length: n.info.height }, (_, y) => { let x = n.info.width - 1; while (x >= 0 && n.data[(y * n.info.width + x) * n.info.channels] < HALF) x -= 1; return n.info.width - 1 - x; });
      const faults = [];
      for (const [side, t] of [['the far side', far], ['the top', top], ['the foot', foot], ['the near side', near]]) {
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
