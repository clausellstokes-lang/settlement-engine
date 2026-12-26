/**
 * THE BOOKMARKS OF THE DOSSIER AS A BOX OUTSIDE THE SHEET (FIRST SCREEN 3, the twentieth chair, 2026-12-15; the owner's word as the
 * chair's message of 00:57 UTC carries it: "the dossier should have its full with and then a box is attached to it from the side
 * sticking out"). On the maker's saved page at windows 1,440 by 900 and 1,920 by 800:
 * (1) THE SHEET IS WHOLE: the dossier's bar and the tab's column have the card's one width, open and folded alike, and the card's
 *     place and width do not move when the box's parts fold;
 * (2) THE BOX STANDS OUTSIDE THE SHEET, its near side on the sheet's side edge;
 * (3) each part's head line and every entry are the topmost element at their own centres, at three depths of the page;
 * (4) NO SEAM: a row of pixels across the meeting, from the box's words to the column's, is paper all the way;
 * (5) AT THE PAGE'S END the box stays, whole and pressable (RE-AIMED: the owner's order of 2026-12-23, the picture behind shows at
 *     the top of a page and no longer at its end, src/lib/topPicture.js; it faded there before);
 * (6) FOLDED (BOX FOLDS 1, in place of the ribbon, which is gone): each part its one line under the kit's down mark, the box still
 *     outside the sheet, painted, and as short as its lines; open, the down mark (the chair's correction of 18:41 UTC).
 * THE BOX'S HEIGHT ON THE PAGE is not held here: since the owner's word of 2026-12-25 it rises with the first scroll and stays 48 px
 * under the header (e2e/bookmarks-one-spot.spec.js); this file's own rules hold at that place unchanged (read again that day).
 * RE-AIMED BY BOX FOLDS 1 (the chair's N-96 signature for that unit): "Hide", the ribbon and the key `sf:dossier:rail` are gone.
 * The real app through the repository's own browser seam, as e2e/dossier-bookmarks.spec.js reaches the maker's page.
 */
import { test, expect } from '@playwright/test';
import { standsOnCreate } from './support/savedOnCreate.js';
import { SKIN } from '../src/design/organic/material.js';

const MOCK_FREE_AUTH = {
  user: { id: 'mock-free-e2e', email: 'wanderer@example.test', user_metadata: {} },
  session: { access_token: 'mock-token' },
  tier: 'free', role: 'user', displayName: 'Wanderer', isFounder: false, needsVerification: false, emailNotifications: true,
};
const SAVES_KEY = 'dnd_settlement_saves';
const WINDOWS = [[1440, 900], [1920, 800]]; // 1,920 wide, short enough that the opening tab scrolls
/** The dossier's one paper: the skin the page lies on, its hair side or its flesh side (src/design/organic/material.js :: SKIN), in which the
 * ground draws its paper past the sheet and the box draws its own (the chair's T-34: one colour); and how far a painted pixel may stand
 * from it. A line, a shadow or the picture is not it. */
const PAPERS = Object.values(SKIN).map((hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)));
const NEAR = 2; // ONE colour within 2 (the chair's T-35 point 4 (d); FIRST SCREEN 4)
/* RE-AIMED (PAPER 7, (3b); the twenty-third chair's ruling of 16:44 UTC on 2026-12-19, Z-31 point 4): the page's paper and the box's
   own ground carry the parchment's grain (PAPER 6, (3)), so the paper is no longer one flat tone. Each pixel of the row is read
   against THE PAPER AT THE SAME SPOT: the same row shot with the papers alone (the dossier's card with its paper layer, and the
   box with its own ground and its layer, every word, control and other box hidden), within NEAR as before; and that paper itself
   is the page's paper, within the grain's own measured spread of PAPERS: below it by at most GRAIN levels a channel (red, green,
   blue), above it by at most NEAR. MEASURED by PAPER 7 on the grain's build (`51b89b481263`), at rest and 1,200 px down: the page's
   paper layer alone inside the card, made and saved pages at 1440 and 390, the lowest pixel 236,228,211 on every face, the highest
   the paper's own 251,245,230; the box alone (its region, made and saved at 1440 and 1920), 249,243,228 on every pixel. SET ANEW (the
   vellum, 2026-12-26): lighter and darker marks over the skin's own colour, at most GRAIN levels under it and at most LIFT over it (measured
   on both sides of the skin, every pixel of the tiles laid over one another). */
const GRAIN = [21, 29, 43];
const LIFT = [8, 15, 30];
const PAPERS_ALONE = `body * { visibility: hidden !important; } .dossier-ground, aside.lk-dr { visibility: visible !important; }`;

async function makerPage(page) {
  await page.addInitScript((auth) => {
    try { localStorage.setItem('settlement_mock_auth', JSON.stringify(auth)); } catch { /* private mode */ }
  }, MOCK_FREE_AUTH);
  await page.goto('/create');
  await page.getByRole('button', { name: /^Forge a town/ }).click();
  // THE SAVE STANDS AMONG THE BOOKMARKS' ACTIONS (DRAFT ACTIONS 1, T-35 point 2 (c)): in the box, or under the docked row's
  // "Actions" where the box does not stand.
  await expect(page.locator('.lk-dr__verbs--draft')).toHaveCount(1, { timeout: 40_000 });
  if (await page.locator('.lk-dr-row__more[data-part="actions"]').isVisible()) await page.locator('.lk-dr-row__more[data-part="actions"] > summary').click();
  const save = page.locator('.lk-dr__verbs--draft').getByRole('button', { name: /^Save to Library$/ });
  await expect(save).toBeVisible({ timeout: 40_000 });
  await save.click();
  await expect(standsOnCreate(page), 'saved: its own page stands on Create').toBeVisible({ timeout: 10_000 });
  const id = await page.evaluate((key) => String(JSON.parse(localStorage.getItem(key) || '[]')[0]?.id ?? ''), SAVES_KEY);
  expect(id).toBeTruthy();
  await page.goto(`/settlements/${encodeURIComponent(id)}`);
  await expect(page.locator('[role="tabpanel"]')).toBeVisible({ timeout: 30_000 });
  await expect(page.locator('aside.lk-dr')).toHaveCount(1);
}
const scrollTo = async (page, y) => { await page.evaluate((to) => window.scrollTo(0, to), y); await page.waitForTimeout(400); };
/** THE SHEET'S PLACE BY THE BOX'S OPEN STATE (FIRST SCREEN 4, unit 3; the owner's word, T-35 point 2 (b)): open where the margin
 * cannot hold the box, aside; hidden, centred; at 1,440 and 1,920 the sheet's width the same in both states, and the tab's text
 * measure (the column's width) with it; at 1,920 the left edge equal in both states. */
/** EACH PART'S HEAD LINE (BOX FOLDS 1): a press of each folds every part, a second opens them again. */
const HEADS = 'aside.lk-dr details[data-part] > summary';
async function foldAll(page) {
  for (const head of await page.locator(HEADS).all()) await head.click();
  await page.evaluate(() => document.activeElement?.blur());
  await page.waitForTimeout(400);
}
/** THE MARKS (BOX FOLDS 1, F2): the kit's section fold's own, down while a part stands open, up while it is folded. */
const marksOf = (page) => page.evaluate(() => [...document.querySelectorAll('aside.lk-dr details[data-part]')].map((d) => [d.open, getComputedStyle(d.querySelector(':scope > summary'), '::after').content]));
/** FOLDED (BOX FOLDS 1, F3, in place of the ribbon): every part folded to its one line, under the up mark; no entry and no action
 * drawn; the box as short as its lines (its two rooms, its one hairline and its own foot, within 2rem); still outside the sheet, its
 * near side on the sheet's side edge, and still painted. */
async function foldFaults(page, w, side = 'left') {
  const r = await page.evaluate(() => {
    const aside = document.querySelector('aside.lk-dr');
    const heads = [...aside.querySelectorAll('details[data-part] > summary')];
    const b = aside.getBoundingClientRect(); const card = document.querySelector('.lk-dossier-card').getBoundingClientRect();
    const cs = getComputedStyle(aside);
    return { shown: [...aside.querySelectorAll('a, button')].filter((el) => el.getClientRects().length).length,
      lines: heads.reduce((n, h) => n + h.getBoundingClientRect().height, 0), height: b.height, left: b.left, right: b.right,
      card: card.left, cardRight: card.right, painted: cs.backgroundColor !== 'rgba(0, 0, 0, 0)' || cs.borderImageSource !== 'none' };
  });
  const out = [];
  for (const [open, mark] of await marksOf(page)) if (open || mark !== '"▴"') out.push(`${w}: folded, a part ${open ? 'open' : 'folded'} under ${mark}`);
  if (r.shown) out.push(`${w}: folded, ${r.shown} entries or actions still drawn`);
  if (r.height > r.lines + 32) out.push(`${w}: folded, the box ${Math.round(r.height)} tall for lines of ${Math.round(r.lines)}`);
  if (!r.painted) out.push(`${w}: folded, the box paints no paper`);
  if (side === 'right' ? Math.abs(r.left - r.cardRight) > 1 : Math.abs(r.right - r.card) > 1) out.push(`${w}: folded, the box's near side off the sheet's edge`);
  return out;
}
/** THE EQUAL BANDS (the owner's word, the chair's message of 04:15 UTC on 2026-12-15, in place of T-35 point 2 (b) and T-36 point
 * 1's standing aside): wherever the box stands the sheet is centred in the window in both states, its left margin equal to its
 * right within one pixel, and it neither moves nor changes width at a press; the tab's measure with it. */
async function placeFaults(page, w, open, shut) {
  const inner = await page.evaluate(() => document.documentElement.clientWidth);
  const out = [];
  for (const [state, c] of [['open', open.card], ['folded', shut.card]]) {
    if (Math.abs(c.left - (inner - c.right)) > 1) out.push(`${w}: ${state}, the sheet's margins ${Math.round(c.left)} and ${Math.round(inner - c.right)}`);
  }
  if (Math.abs(open.card.width - shut.card.width) > 0.5) out.push(`${w}: the sheet ${Math.round(open.card.width)} wide open, ${Math.round(shut.card.width)} folded`);
  if (open.column && shut.column && Math.abs(open.column.width - shut.column.width) > 0.5) out.push(`${w}: the tab's measure ${Math.round(open.column.width)} open, ${Math.round(shut.column.width)} folded`);
  if (Math.abs(open.card.left - shut.card.left) > 0.5) out.push(`${w}: the sheet's left ${Math.round(open.card.left)} open, ${Math.round(shut.card.left)} folded`);
  return out;
}
/** THE BOX IN ITS BAND (the same ruling): whole inside the window and inside the band on its own side of the sheet; and the page
 * scrolls no way but down. */
async function bandFaults(page, w, m, side) {
  const r = await page.evaluate(() => ({ inner: document.documentElement.clientWidth, scroll: document.documentElement.scrollWidth }));
  const out = [];
  if (!m.aside || m.aside.width === 0) return [`${w}: the box does not stand`];
  if (side === 'right') {
    if (m.aside.left < m.card.right - 1 || m.aside.right > r.inner) out.push(`${w}: the box ${Math.round(m.aside.left)}..${Math.round(m.aside.right)} not in its band ${Math.round(m.card.right)}..${r.inner}`);
  } else if (m.aside.left < 0 || m.aside.right > m.card.left + 1) out.push(`${w}: the box ${Math.round(m.aside.left)}..${Math.round(m.aside.right)} not in its band 0..${Math.round(m.card.left)}`);
  if (r.scroll > r.inner) out.push(`${w}: the page scrolls sideways (${r.scroll} in ${r.inner})`);
  return out;
}

/** The boxes that matter, and which of the box's controls are not the topmost element at their own centres. */
function measure() {
  const box = (el) => { if (!el) return null; const b = el.getBoundingClientRect(); return { left: b.left, top: b.top, right: b.right, bottom: b.bottom, width: b.width, height: b.height }; };
  const aside = document.querySelector('aside.lk-dr');
  const buried = [];
  const controls = [...aside.querySelectorAll('summary, a, button')].filter((el) => el.getClientRects().length && getComputedStyle(el).visibility !== 'hidden');
  for (const el of controls) {
    const b = el.getBoundingClientRect();
    if (b.width === 0 || b.bottom <= 0 || b.top >= window.innerHeight) continue;
    const x = b.left + Math.min(b.width / 2, 20); const y = b.top + b.height / 2;
    const top = document.elementFromPoint(x, y);
    if (!top || !(el === top || el.contains(top))) buried.push(`${(el.textContent || '').trim().slice(0, 20)} under ${top ? top.tagName.toLowerCase() + '.' + String(top.className).slice(0, 30) : 'nothing'}`);
  }
  const cs = getComputedStyle(aside);
  return { card: box(document.querySelector('.lk-dossier-card')), bar: box(document.querySelector('.lk-db')), column: box(document.querySelector('.lk-sl-column')),
    frame: box(document.querySelector('.lk-dr-frame')), aside: box(aside), head: box(aside.querySelector('summary')),
    seen: cs.visibility !== 'hidden' && cs.opacity !== '0', buried, controls: controls.length };
}

/** A row of the screenshot's pixels, from x0 to x1 at y: every pixel farther than NEAR from the paper at the same spot, or whose
 *  paper there is not the page's paper (RE-AIMED, PAPER 7, (3b): it read every pixel against PAPERS within NEAR). */
async function offPaper(page, x0, x1, y) {
  const clip = { x: Math.round(x0), y: Math.round(y), width: Math.max(1, Math.round(x1 - x0)), height: 1 };
  const shot = await page.screenshot({ clip });
  const alone = await page.addStyleTag({ content: PAPERS_ALONE });
  const paperShot = await page.screenshot({ clip });
  await alone.evaluate((n) => n.remove());
  return page.evaluate(async ({ b64, paperB64, papers, near, grain, lift }) => {
    const row = async (src) => {
      const img = new Image(); img.src = `data:image/png;base64,${src}`; await img.decode();
      const c = document.createElement('canvas'); c.width = img.width; c.height = 1; const g = c.getContext('2d'); g.drawImage(img, 0, 0);
      return g.getImageData(0, 0, img.width, 1).data;
    };
    const d = await row(b64), q = await row(paperB64); const off = [];
    for (let i = 0; i < d.length / 4; i++) {
      const p = [d[i * 4], d[i * 4 + 1], d[i * 4 + 2]], under = [q[i * 4], q[i * 4 + 1], q[i * 4 + 2]];
      const same = p.every((v, k) => Math.abs(v - under[k]) <= near);
      const paper = papers.some((tone) => under.every((v, k) => v >= tone[k] - grain[k] - near && v <= tone[k] + lift[k] + near));
      if (!same || !paper) off.push(`${i}: ${p.join(',')} on paper ${under.join(',')}`);
    }
    return off;
  }, { b64: shot.toString('base64'), paperB64: paperShot.toString('base64'), papers: PAPERS, near: NEAR, grain: GRAIN, lift: LIFT });
}

test.describe('THE BOOKMARKS AS A BOX OUTSIDE THE DOSSIER\'S SHEET, attached to its side and sticking out', () => {
  test.beforeEach(async ({}, testInfo) => {
    test.skip(testInfo.project.name === 'mobile-safari', 'the windows are set by the case itself');
    test.setTimeout(240_000);
  });

  test('the maker\'s saved page, open, folded and at the page\'s end, at two windows', async ({ page }) => {
    await page.setViewportSize({ width: WINDOWS[0][0], height: WINDOWS[0][1] });
    await makerPage(page);
    const faults = [];
    for (const [w, h] of WINDOWS) {
      await page.setViewportSize({ width: w, height: h });
      await page.mouse.move(0, 0); // at rest: no pointer over a verb, whose hint shows only under it (DRAFT ACTIONS 6, S1)
      await scrollTo(page, 0);
      const rest = await page.evaluate(measure);
      // (6) open, the down mark on each part (BOX FOLDS 1, F2)
      for (const [open, mark] of await marksOf(page)) if (!open || mark !== '"▾"') faults.push(`${w}: at rest, a part ${open ? 'open' : 'folded'} under ${mark}`);
      // (1) the sheet whole: the bar, the frame and the column on the card's one width
      if (Math.abs(rest.column.left - rest.frame.left) > 1 || Math.abs(rest.column.right - rest.frame.right) > 1) faults.push(`${w}: the column ${Math.round(rest.column.left)}..${Math.round(rest.column.right)} is not the frame's ${Math.round(rest.frame.left)}..${Math.round(rest.frame.right)}`);
      if (Math.abs(rest.bar.width - rest.frame.width) > 2) faults.push(`${w}: the bar ${Math.round(rest.bar.width)} wide, the frame ${Math.round(rest.frame.width)}`);
      // (2) outside, its near side on the sheet's side edge
      if (Math.abs(rest.aside.right - rest.card.left) > 1) faults.push(`${w}: the box's near side ${Math.round(rest.aside.right)}, the sheet's edge ${Math.round(rest.card.left)}`);
      if (rest.aside.left < 0) faults.push(`${w}: the box runs off the window (${Math.round(rest.aside.left)})`);
      // (3) the topmost element, at three depths of the page, short of its end's fade (the last 9rem of the scroll)
      const room = await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight);
      const depths = [0, Math.round((room - 200) / 2), room - 200];
      if (room < 400) faults.push(`${w}: the page scrolls only ${room} px, too short to read at three depths`);
      for (const y of depths) {
        await scrollTo(page, y);
        const m = await page.evaluate(measure);
        if (m.controls === 0) faults.push(`${w}@${y}: no control of the box drawn`);
        for (const b of m.buried) faults.push(`${w}@${y}: ${b}`);
        // (4) no seam: from inside the box, under its words, through the sheet's own edge pixel, paper all the way (the first
        // pixel past the edge is the tab's own: an old tab draws its panels' boxes at the column's edge)
        if (y === depths[1]) {
          const mid = m.head.bottom + 8;
          const off = await offPaper(page, m.card.left - 24, m.card.left + 1, mid);
          if (off.length) faults.push(`${w}@${y}: across the meeting at ${Math.round(mid)}, off the paper: ${off.slice(0, 4).join(' | ')}`);
        }
      }
      // (5) the page's end: seen, whole and pressed there as at rest, with no focus within it (RE-AIMED 2026-12-23: it faded away)
      await scrollTo(page, 1e6);
      const end = await page.evaluate(measure);
      if (!end.seen) faults.push(`${w}: at the page's end the box is not seen`);
      const there = await page.evaluate(() => { const box = document.querySelector('aside.lk-dr'); const s = box.querySelector('summary').getBoundingClientRect(); const t = document.elementFromPoint(s.left + 10, s.top + s.height / 2);
        return { room: document.documentElement.scrollHeight - window.innerHeight - window.scrollY, hit: !!t?.closest('aside.lk-dr'), opacity: getComputedStyle(box).opacity, runs: box.getAnimations().length }; });
      if (there.room > 1) faults.push(`${w}: positive control: the page stands ${there.room} px short of its end`);
      if (!there.hit || there.opacity !== '1' || there.runs) faults.push(`${w}: at the page's end the box is ${JSON.stringify(there)}`);
      // (6) folded: each part its one line under the up mark, the box outside the sheet; the sheet does not move
      await scrollTo(page, 0);
      await foldAll(page);
      const shut = await page.evaluate(measure);
      faults.push(...await placeFaults(page, w, rest, shut));
      faults.push(...await foldFaults(page, w));
      await foldAll(page);
      // open again: aside again, where it stood
      const again = await page.evaluate(measure);
      if (Math.abs(again.card.left - rest.card.left) > 0.5) faults.push(`${w}: open again, the sheet at ${Math.round(again.card.left)}, first at ${Math.round(rest.card.left)}`);
    }
    expect(faults).toEqual([]);
  });

  // FIVE WIDTHS, BOTH FACES, BOTH SIDES (T-36 point 1 (c); THE EQUAL BANDS, the chair's message of 04:15 UTC): the box stands at every
  // width from 80rem; the sheet centred, its width and place the same open and folded; the box whole in its band; no sideways
  // scroll; folded, each part its line (BOX FOLDS 1, in place of the ribbon's box); at the right, the mirror.
  for (const [face, side] of [['saved', 'left'], ['made', 'left'], ['saved', 'right'], ['made', 'right']]) {
    test(`the sheet's width open and folded, and the folds, at five widths: ${face}${side === 'right' ? ', the right side' : ''}`, async ({ page }) => {
      await page.setViewportSize({ width: 1440, height: 900 });
      const toRight = async () => { await page.goto('/account?section=preferences'); await page.getByRole('button', { name: 'Right side', exact: true }).click(); };
      if (face === 'saved') {
        await makerPage(page);
        if (side === 'right') { const town = page.url(); await toRight(); await page.goto(town); await expect(page.locator('[role="tabpanel"]')).toBeVisible({ timeout: 30_000 }); }
      } else {
        await page.addInitScript((auth) => { try { localStorage.setItem('settlement_mock_auth', JSON.stringify(auth)); } catch { /* private mode */ } }, MOCK_FREE_AUTH);
        if (side === 'right') await toRight();
        await page.goto('/create');
        await page.getByRole('button', { name: /^Forge a town/ }).click();
        await expect(page.locator('[role="tabpanel"]')).toBeVisible({ timeout: 40_000 });
        if (await page.locator('aside.lk-dr').count() === 0) {
          await page.evaluate(() => { const lay = document.createElement('div'); lay.innerHTML = [1, 2, 3, 4].map((n) => `<div class="lk-sechead"><h2 class="lk-sechead__text" id="proof-head-${n}">Section ${n}</h2></div>`).join(''); document.querySelector('.lk-sl-column').prepend(lay); });
        }
        await expect(page.locator('aside.lk-dr')).toHaveCount(1);
      }
      const faults = [];
      for (const w of [1280, 1366, 1440, 1536, 1920]) {
        await page.setViewportSize({ width: w, height: 900 });
        await scrollTo(page, 0);
        const open = await page.evaluate(measure);
        const band = await bandFaults(page, w, open, side);
        faults.push(...band);
        if (band.some((f) => f.endsWith('the box does not stand'))) continue;
        await foldAll(page);
        const shut = await page.evaluate(measure);
        faults.push(...await placeFaults(page, w, open, shut), ...await foldFaults(page, w, side));
        await foldAll(page);
      }
      expect(faults).toEqual([]);
    });
  }

  // THE STORED CHOICE BEFORE FIRST PAINT (unit 3): a reader who folded the box arrives to the sheet centred, and never sees it stand
  // aside and slide: every frame from the card's first, at 1,440, reads the card at its centred place. RE-AIMED BY BOX FOLDS 1: the
  // folds' key in place of `sf:dossier:rail`.
  test('a reader who folded the box arrives centred: no frame shows the sheet aside', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await makerPage(page);
    await foldAll(page);
    // the word names every part folded: both where the opening tab lists, else the one part it draws
    const parts = await page.evaluate(() => [...document.querySelectorAll('aside.lk-dr details[data-part]')].map((d) => d.dataset.part));
    expect(parts.length, 'presence control: a part stands').toBeGreaterThan(0);
    expect(await page.evaluate(() => localStorage.getItem('sf:dossier:folds'))).toBe(parts.length === 2 ? 'both' : parts[0]);
    await page.addInitScript(() => {
      window.__lefts = [];
      const tick = () => { const c = document.querySelector('.lk-dossier-card'); if (c) window.__lefts.push(Math.round(c.getBoundingClientRect().left)); if (window.__lefts.length < 240) requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    });
    await page.reload();
    // the settlement's page and its box come in files of their own after the load (4 s here, 7 to 10 s on a machine a third to a sixth as fast)
    await expect(page.locator('aside.lk-dr')).toHaveCount(1, { timeout: 30_000 });
    await page.waitForTimeout(1500);
    const lefts = await page.evaluate(() => window.__lefts);
    const centred = await page.evaluate(() => { const c = document.querySelector('.lk-dossier-card').getBoundingClientRect(); return Math.round(c.left); });
    expect(lefts.length, 'presence control: frames with the card were read').toBeGreaterThan(5);
    expect([...new Set(lefts)], 'every frame at the centred place').toEqual([centred]);
    const off = await page.evaluate(() => { const c = document.querySelector('.lk-dossier-card').getBoundingClientRect(); return Math.abs(c.left + c.width / 2 - document.documentElement.clientWidth / 2); });
    expect(off, 'the place read is the centred one').toBeLessThanOrEqual(1);
  });

  // THE RIGHT SIDE ON THE BOX FORM, BOTH FACES (FIRST SCREEN 5, unit 3; T-34 point 2 (g), the side by the setting, the whole
  // mirrored): chosen in "Preferences", at two windows, on the maker's
  // saved page and on a made draft on Create: the box's near side on the sheet's right edge and the box whole inside the window; open,
  // the sheet aside to the left where the margin cannot hold the box, folded centred, its width the same; every control of the box
  // the topmost element at its own centre at three depths, and the box clear of every pinned part at the window's lower right (the
  // floating scroll buttons, the card of next steps); folded, each part its line, the box on the sheet's right edge (BOX FOLDS 1, in
  // place of the ribbon). Where a made draft lists nothing on this tree, four section heads are laid in as above.
  for (const face of ['saved', 'made']) {
    test(`the right side, mirrored and clear of the window's lower right corner: ${face}`, async ({ page }) => {
      await page.setViewportSize({ width: WINDOWS[0][0], height: WINDOWS[0][1] });
      const right = async () => { await page.goto('/account?section=preferences'); await page.getByRole('button', { name: 'Right side', exact: true }).click(); };
      if (face === 'saved') {
        await makerPage(page);
        const town = page.url();
        await right();
        await page.goto(town);
        await expect(page.locator('[role="tabpanel"]')).toBeVisible({ timeout: 30_000 });
      } else {
        await page.addInitScript((auth) => { try { localStorage.setItem('settlement_mock_auth', JSON.stringify(auth)); } catch { /* private mode */ } }, MOCK_FREE_AUTH);
        await right();
        await page.goto('/create');
        await page.getByRole('button', { name: /^Forge a town/ }).click();
        await expect(page.locator('[role="tabpanel"]')).toBeVisible({ timeout: 40_000 });
        await page.waitForTimeout(500);
        if (await page.locator('aside.lk-dr').count() === 0) {
          await page.evaluate(() => { const lay = document.createElement('div'); lay.innerHTML = [1, 2, 3, 4].map((n) => `<div class="lk-sechead"><h2 class="lk-sechead__text" id="proof-head-${n}">Section ${n}</h2></div>`).join(''); document.querySelector('.lk-sl-column').prepend(lay); });
        }
      }
      await expect(page.locator('.lk-dr-frame--right aside.lk-dr')).toHaveCount(1);
      /** Every pinned part at the window's right half that meets the box (the site's header and the page's foot are full width). */
      const corner = () => page.evaluate(() => {
        const box = document.querySelector('aside.lk-dr').getBoundingClientRect();
        const hits = [];
        for (const el of document.querySelectorAll('body *')) {
          const cs = getComputedStyle(el);
          if (cs.position !== 'fixed' || cs.display === 'none' || cs.visibility === 'hidden') continue;
          const b = el.getBoundingClientRect();
          if (b.width === 0 || b.height === 0 || b.width > window.innerWidth / 2 || b.left < window.innerWidth / 2) continue;
          if (Math.min(b.right, box.right) - Math.max(b.left, box.left) > 0 && Math.min(b.bottom, box.bottom) - Math.max(b.top, box.top) > 0) hits.push(`${el.tagName.toLowerCase()}.${String(el.className).slice(0, 30)}`);
        }
        return hits;
      });
      const faults = [];
      for (const [w, h] of WINDOWS) {
        await page.setViewportSize({ width: w, height: h });
        await scrollTo(page, 0);
        const rest = await page.evaluate(measure);
        if (Math.abs(rest.aside.left - rest.card.right) > 1) faults.push(`${w}: the box's near side ${Math.round(rest.aside.left)}, the sheet's right edge ${Math.round(rest.card.right)}`);
        const inner = await page.evaluate(() => document.documentElement.clientWidth);
        if (rest.aside.right > inner) faults.push(`${w}: the box runs off the window (${Math.round(rest.aside.right)} of ${inner})`);
        const room = await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight);
        for (const y of [0, Math.round((room - 200) / 2), room - 200]) {
          await scrollTo(page, y);
          const m = await page.evaluate(measure);
          if (m.controls === 0) faults.push(`${w}@${y}: no control of the box drawn`);
          for (const b of m.buried) faults.push(`${w}@${y}: ${b}`);
          const hits = await corner();
          if (hits.length) faults.push(`${w}@${y}: the box meets ${hits.join(', ')}`);
        }
        await scrollTo(page, 0);
        await foldAll(page);
        const shut = await page.evaluate(measure);
        faults.push(...await placeFaults(page, w, rest, shut), ...await foldFaults(page, w, 'right'));
        await foldAll(page);
      }
      expect(faults).toEqual([]);
    });
  }

  // A MADE DRAFT ON CREATE (FIRST SCREEN 4, unit 2; the chair's T-35 point 4 (b) and (c)): the first page every visitor sees.
  // Create's own dark bar (generate/WizardOutputToolbar.jsx) stands above the card and outside it. (a) THE BAR AND THE CARD HAVE ONE
  // PLACE AND ONE WIDTH, open and folded, to the pixel; (b) THE BOX IS NEVER UNDER OR BESIDE THE PINNED BAR: every control of the
  // box is the topmost element at its own centre at three depths, open and folded, and scrolled the box's top stands at the bar's
  // foot or below it. THIS TREE HOLDS NO REBUILT TAB, and a made draft has no actions here (DRAFT ACTIONS 1's), so no page of a
  // made draft lists and no box stands: where none stands, the case lays four section heads into the opening page in the form a
  // rebuilt tab prints them (`h2.lk-sechead__text` with an address, the list's own read), so the box stands as it will on the
  // joined tree; where the page already lists, it lays nothing.
  test('a made draft on Create: the dark bar and the card one place and one width, the box under the bar, open and folded', async ({ page }) => {
    await page.setViewportSize({ width: WINDOWS[0][0], height: WINDOWS[0][1] });
    await page.addInitScript((auth) => {
      try { localStorage.setItem('settlement_mock_auth', JSON.stringify(auth)); } catch { /* private mode */ }
    }, MOCK_FREE_AUTH);
    await page.goto('/create');
    await page.getByRole('button', { name: /^Forge a town/ }).click();
    await expect(page.locator('[role="tabpanel"]')).toBeVisible({ timeout: 40_000 });
    await page.waitForTimeout(500);
    if (await page.locator('aside.lk-dr').count() === 0) {
      await page.evaluate(() => {
        const column = document.querySelector('.lk-sl-column');
        const lay = document.createElement('div');
        lay.innerHTML = [1, 2, 3, 4].map((n) => `<div class="lk-sechead"><h2 class="lk-sechead__text" id="proof-head-${n}">Section ${n}</h2></div>`).join('');
        column.prepend(lay);
      });
    }
    await expect(page.locator('aside.lk-dr')).toHaveCount(1);
    /** Create's dark bar and the card. RE-AIMED BY CURES REDS 1 (X-7 point 2 (k), the precedent; the one merge's merge 3: the bar
     * stands in flow, the ground's form by the owner's word, and is no longer sticky): the bar is found by its hook `[data-dark-bar]`
     * in the sheet's place, as this file's 390 case finds it since DRAFT ACTIONS 8. */
    const read = () => page.evaluate(() => {
      const box = (el) => { const b = el.getBoundingClientRect(); return { left: b.left, right: b.right, top: b.top, bottom: b.bottom, width: b.width }; };
      const bar = document.querySelector('.lk-sheet-place [data-dark-bar]');
      return { bar: bar ? box(bar) : null, card: box(document.querySelector('.lk-dossier-card')), aside: box(document.querySelector('aside.lk-dr')), column: box(document.querySelector('.lk-sl-column')) };
    });
    const faults = [];
    for (const [w, h] of WINDOWS) {
      await page.setViewportSize({ width: w, height: h });
      const places = {};
      for (const state of ['open', 'folded']) {
        await scrollTo(page, 0);
        if (state === 'folded') await foldAll(page);
        const rest = await read();
        if (!rest.bar) { faults.push(`${w} ${state}: Create's dark bar not found`); continue; }
        if (state === 'open') places.open = rest; else faults.push(...await placeFaults(page, w, places.open, rest));
        // (a) one place, one width, to the pixel
        if (Math.round(rest.bar.left) !== Math.round(rest.card.left) || Math.round(rest.bar.right) !== Math.round(rest.card.right)) {
          faults.push(`${w} ${state}: the bar ${Math.round(rest.bar.left)}..${Math.round(rest.bar.right)}, the card ${Math.round(rest.card.left)}..${Math.round(rest.card.right)}`);
        }
        if (rest.aside.left < 0) faults.push(`${w} ${state}: the box runs off the window (${Math.round(rest.aside.left)})`);
        // (b) at three depths: the box's controls topmost, and its top never above the pinned bar's foot
        const room = await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight);
        for (const y of [0, Math.round((room - 200) / 2), room - 200]) {
          await scrollTo(page, y);
          const m = await page.evaluate(measure);
          if (m.controls === 0) faults.push(`${w} ${state}@${y}: no control of the box drawn`);
          for (const b of m.buried) faults.push(`${w} ${state}@${y}: ${b}`);
          // ONE PAPER (T-35 point 4 (d)): open, mid-page, a row from inside the box through the card's edge pixel is one colour
          if (state === 'open' && y > 0 && y < room - 200) {
            const off = await offPaper(page, m.card.left - 24, m.card.left + 1, m.head.bottom + 8);
            if (off.length) faults.push(`${w} ${state}@${y}: across the meeting, off the paper: ${off.slice(0, 4).join(' | ')}`);
          }
          const at = await read();
          if (y > 0 && at.aside.top < at.bar.bottom - 0.5) faults.push(`${w} ${state}@${y}: the box's top ${Math.round(at.aside.top)} above the bar's foot ${Math.round(at.bar.bottom)}`);
        }
        if (state === 'folded') { await scrollTo(page, 0); await foldAll(page); }
      }
    }
    expect(faults).toEqual([]);
  });
});
