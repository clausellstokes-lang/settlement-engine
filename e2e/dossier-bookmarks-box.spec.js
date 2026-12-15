/**
 * THE BOOKMARKS OF THE DOSSIER AS A BOX OUTSIDE THE SHEET (FIRST SCREEN 3, the twentieth chair, 2026-12-15; the owner's word as the
 * chair's message of 00:57 UTC carries it: "the dossier should have its full with and then a box is attached to it from the side
 * sticking out"). On the maker's saved page at windows 1,440 by 900 and 1,920 by 800:
 * (1) THE SHEET IS WHOLE: the dossier's bar and the tab's column have the card's one width, open and hidden alike, and the card's
 *     place and width do not move when the box is hidden;
 * (2) THE BOX STANDS OUTSIDE THE SHEET, its near side on the sheet's side edge;
 * (3) "Hide" and every entry are the topmost element at their own centres, at three depths of the page;
 * (4) NO SEAM: a row of pixels across the meeting, from the box's words to the column's, is paper all the way;
 * (5) AT THE PAGE'S END the box can be neither seen nor pressed, and it returns on the way up;
 * (6) HIDDEN, the ribbon alone sticks out from the sheet's side, over no part of the sheet.
 * The real app through the repository's own browser seam, as e2e/dossier-bookmarks.spec.js reaches the maker's page.
 */
import { test, expect } from '@playwright/test';

const MOCK_FREE_AUTH = {
  user: { id: 'mock-free-e2e', email: 'wanderer@example.test', user_metadata: {} },
  session: { access_token: 'mock-token' },
  tier: 'free', role: 'user', displayName: 'Wanderer', isFounder: false, needsVerification: false, emailNotifications: true,
};
const SAVES_KEY = 'dnd_settlement_saves';
const WINDOWS = [[1440, 900], [1920, 800]]; // 1,920 wide, short enough that the opening tab scrolls
/** The dossier's one paper: the page's own tone (#fbf5e6), in which the ground draws its paper past the sheet and the box draws its
 * own (the chair's T-34: one colour); and how far a painted pixel may stand from it. A line, a shadow or the picture is not it. */
const PAPERS = [[251, 245, 230]];
const NEAR = 2; // ONE colour within 2 (the chair's T-35 point 4 (d); FIRST SCREEN 4)

async function makerPage(page) {
  await page.addInitScript((auth) => {
    try { localStorage.setItem('settlement_mock_auth', JSON.stringify(auth)); } catch { /* private mode */ }
  }, MOCK_FREE_AUTH);
  await page.goto('/create');
  await page.getByRole('button', { name: /^Forge a town/ }).click();
  // THE SAVE STANDS AMONG THE BOOKMARKS' ACTIONS (DRAFT ACTIONS 1, T-35 point 2 (c)): in the box, or under the docked row's
  // "Actions" where the box does not stand.
  await expect(page.locator('.lk-dr__verbs--draft')).toHaveCount(1, { timeout: 40_000 });
  if (await page.locator('.lk-dr-row__more').isVisible()) await page.locator('.lk-dr-row__more > summary').click();
  const save = page.locator('.lk-dr__verbs--draft').getByRole('button', { name: /^Save to Library$/ });
  await expect(save).toBeVisible({ timeout: 40_000 });
  await save.click();
  await expect(page.getByRole('button', { name: /Saved to Library/ })).toBeVisible({ timeout: 10_000 });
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
/** THE RIBBON, HIDDEN (T-36 point 1): 108 by 48; its near end 24 px inside the sheet's side edge; whole inside the window, at least
 * 12 px beyond its far end; never nearer than 12 px to the first letter of the tab's text column. */
async function ribbonFaults(page, w, side = 'left') {
  const r = await page.evaluate(() => {
    const s = document.querySelector('aside.lk-dr summary').getBoundingClientRect();
    const card = document.querySelector('.lk-dossier-card').getBoundingClientRect();
    const range = document.createRange(); let first = Infinity; let last = -Infinity;
    // the rebuilt page's text column (`.lk-page`); this lane's tree holds only old tabs, whose text starts 17 px inside the sheet:
    // there the check does not speak (named in STATE), and it speaks on every tree that holds a rebuilt tab
    const page = document.querySelector('.lk-sl-column .lk-page');
    const walk = page ? document.createTreeWalker(page, NodeFilter.SHOW_TEXT) : { nextNode: () => null };
    for (let n = walk.nextNode(); n; n = walk.nextNode()) {
      if (!n.textContent.trim()) continue;
      range.selectNodeContents(n);
      for (const b of range.getClientRects()) if (b.width > 0 && b.height > 0) { first = Math.min(first, b.left); last = Math.max(last, b.right); }
    }
    return { left: s.left, right: s.right, width: s.width, height: s.height, card: card.left, cardRight: card.right, first, last, inner: document.documentElement.clientWidth };
  });
  const out = [];
  if (Math.round(r.width) !== 108 || Math.round(r.height) !== 48) out.push(`${w}: the ribbon ${Math.round(r.width)} by ${Math.round(r.height)}`);
  if (side === 'right') { // THE RIGHT SIDE (FIRST SCREEN 5, unit 3): the same rule mirrored
    if (Math.abs(r.left - (r.cardRight - 24)) > 1) out.push(`${w}: the ribbon's near end at ${Math.round(r.left)}, the sheet's right edge ${Math.round(r.cardRight)}`);
    if (r.inner - r.right < 12) out.push(`${w}: the ribbon's far end ${Math.round(r.right)}, less than 12 inside the window's ${r.inner}`);
    if (r.last !== -Infinity && r.left - r.last < 12) out.push(`${w}: the ribbon's near end ${Math.round(r.left)} within 12 of the column's last letter ${Math.round(r.last)}`);
    return out;
  }
  if (Math.abs(r.right - (r.card + 24)) > 1) out.push(`${w}: the ribbon's near end at ${Math.round(r.right)}, the sheet's edge ${Math.round(r.card)}`);
  if (r.left < 12) out.push(`${w}: the ribbon's far end ${Math.round(r.left)}, less than 12 inside the window`);
  if (r.first !== Infinity && r.first - r.right < 12) out.push(`${w}: the ribbon's near end ${Math.round(r.right)} within 12 of the column's first letter ${Math.round(r.first)}`);
  return out;
}
/** THE EQUAL BANDS (the owner's word, the chair's message of 04:15 UTC on 2026-12-15, in place of T-35 point 2 (b) and T-36 point
 * 1's standing aside): wherever the box stands the sheet is centred in the window in both states, its left margin equal to its
 * right within one pixel, and it neither moves nor changes width at a press; the tab's measure with it. */
async function placeFaults(page, w, open, shut) {
  const inner = await page.evaluate(() => document.documentElement.clientWidth);
  const out = [];
  for (const [state, c] of [['open', open.card], ['hidden', shut.card]]) {
    if (Math.abs(c.left - (inner - c.right)) > 1) out.push(`${w}: ${state}, the sheet's margins ${Math.round(c.left)} and ${Math.round(inner - c.right)}`);
  }
  if (Math.abs(open.card.width - shut.card.width) > 0.5) out.push(`${w}: the sheet ${Math.round(open.card.width)} wide open, ${Math.round(shut.card.width)} hidden`);
  if (open.column && shut.column && Math.abs(open.column.width - shut.column.width) > 0.5) out.push(`${w}: the tab's measure ${Math.round(open.column.width)} open, ${Math.round(shut.column.width)} hidden`);
  if (Math.abs(open.card.left - shut.card.left) > 0.5) out.push(`${w}: the sheet's left ${Math.round(open.card.left)} open, ${Math.round(shut.card.left)} hidden`);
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
    frame: box(document.querySelector('.lk-dr-frame')), aside: box(aside), hide: box(aside.querySelector('summary')),
    seen: cs.visibility !== 'hidden' && cs.opacity !== '0', buried, controls: controls.length };
}

/** A row of the screenshot's pixels, from x0 to x1 at y: every pixel farther than NEAR from the paper. */
async function offPaper(page, x0, x1, y) {
  const shot = await page.screenshot({ clip: { x: Math.round(x0), y: Math.round(y), width: Math.max(1, Math.round(x1 - x0)), height: 1 } });
  return page.evaluate(async ({ b64, papers, near }) => {
    const img = new Image(); img.src = `data:image/png;base64,${b64}`; await img.decode();
    const c = document.createElement('canvas'); c.width = img.width; c.height = 1; const g = c.getContext('2d'); g.drawImage(img, 0, 0);
    const d = g.getImageData(0, 0, img.width, 1).data; const off = [];
    for (let i = 0; i < img.width; i++) { const p = [d[i * 4], d[i * 4 + 1], d[i * 4 + 2]]; if (!papers.some((paper) => p.every((v, k) => Math.abs(v - paper[k]) <= near))) off.push(`${i}: ${p.join(',')}`); }
    return off;
  }, { b64: shot.toString('base64'), papers: PAPERS, near: NEAR });
}

test.describe('THE BOOKMARKS AS A BOX OUTSIDE THE DOSSIER\'S SHEET, attached to its side and sticking out', () => {
  test.beforeEach(async ({}, testInfo) => {
    test.skip(testInfo.project.name === 'mobile-safari', 'the windows are set by the case itself');
    test.setTimeout(240_000);
  });

  test('the maker\'s saved page, open, hidden and at the page\'s end, at two windows', async ({ page }) => {
    await page.setViewportSize({ width: WINDOWS[0][0], height: WINDOWS[0][1] });
    await makerPage(page);
    const faults = [];
    for (const [w, h] of WINDOWS) {
      await page.setViewportSize({ width: w, height: h });
      await page.mouse.move(0, 0); // at rest: no pointer over a verb, whose hint shows only under it (DRAFT ACTIONS 6, S1)
      await scrollTo(page, 0);
      const rest = await page.evaluate(measure);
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
          const mid = m.hide.bottom + 8;
          const off = await offPaper(page, m.card.left - 24, m.card.left + 1, mid);
          if (off.length) faults.push(`${w}@${y}: across the meeting at ${Math.round(mid)}, off the paper: ${off.slice(0, 4).join(' | ')}`);
        }
      }
      // (5) the page's end: neither seen nor pressed; back on the way up
      await scrollTo(page, 1e6);
      const end = await page.evaluate(measure);
      if (end.seen) faults.push(`${w}: at the page's end the box is still seen`);
      const hit = await page.evaluate(() => { const s = document.querySelector('aside.lk-dr summary').getBoundingClientRect(); const t = document.elementFromPoint(s.left + 10, s.top + s.height / 2); return !!t?.closest('aside.lk-dr'); });
      if (hit) faults.push(`${w}: at the page's end the box can be pressed`);
      // never while the keyboard's focus is within it: focused on the way down, it stands at the end
      await scrollTo(page, depths[1]);
      await page.keyboard.press('Shift'); // the keyboard's own modality, so the focus that follows is the keyboard's
      await page.locator('aside.lk-dr summary').focus();
      await scrollTo(page, 1e6);
      if (!(await page.evaluate(measure)).seen) faults.push(`${w}: at the page's end the box fades with the focus within it`);
      await page.evaluate(() => document.activeElement?.blur());
      // a pointer's press holds nothing (T-39 point 3 (d)): "Hide" pressed twice by the pointer leaves the focus in the box, and at
      // the page's end the box is gone all the same
      await scrollTo(page, depths[1]);
      await page.locator('aside.lk-dr summary').click();
      await page.locator('aside.lk-dr summary').click();
      await page.waitForTimeout(300);
      await scrollTo(page, 1e6);
      if ((await page.evaluate(measure)).seen) faults.push(`${w}: at the page's end the box is held by a pointer's press`);
      await page.evaluate(() => document.activeElement?.blur());
      await scrollTo(page, depths[1]);
      if (!(await page.evaluate(measure)).seen) faults.push(`${w}: on the way up the box does not return`);
      // (6) hidden: the ribbon alone, outside the sheet; the sheet does not move
      await scrollTo(page, 0);
      await page.locator('aside.lk-dr summary').click();
      await page.waitForTimeout(300);
      const shut = await page.evaluate(measure);
      faults.push(...await placeFaults(page, w, rest, shut));
      faults.push(...await ribbonFaults(page, w));
      const painted = await page.evaluate(() => { const cs = getComputedStyle(document.querySelector('aside.lk-dr')); return cs.backgroundColor !== 'rgba(0, 0, 0, 0)' || cs.borderImageSource !== 'none'; });
      if (painted) faults.push(`${w}: hidden, the box still paints paper`);
      await page.locator('aside.lk-dr summary').click();
      await page.evaluate(() => document.activeElement?.blur());
      await page.waitForTimeout(300);
      // open again: aside again, where it stood
      const again = await page.evaluate(measure);
      if (Math.abs(again.card.left - rest.card.left) > 0.5) faults.push(`${w}: open again, the sheet at ${Math.round(again.card.left)}, first at ${Math.round(rest.card.left)}`);
    }
    expect(faults).toEqual([]);
  });

  // FIVE WIDTHS, BOTH FACES, BOTH SIDES (T-36 point 1 (c); THE EQUAL BANDS, the chair's message of 04:15 UTC): the box stands at every
  // width from 80rem; the sheet centred, its width and place the same open and hidden; the box whole in its band; no sideways
  // scroll; the ribbon's box as ruled; at the right, the mirror.
  for (const [face, side] of [['saved', 'left'], ['made', 'left'], ['saved', 'right'], ['made', 'right']]) {
    test(`the sheet's width open and hidden, and the ribbon, at five widths: ${face}${side === 'right' ? ', the right side' : ''}`, async ({ page }) => {
      await page.setViewportSize({ width: 1440, height: 900 });
      const toRight = async () => { await page.goto('/account?section=preferences'); await page.getByRole('radio', { name: 'Right side' }).check(); };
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
        await page.locator('aside.lk-dr summary').click();
        await page.evaluate(() => document.activeElement?.blur());
        await page.waitForTimeout(400);
        const shut = await page.evaluate(measure);
        faults.push(...await placeFaults(page, w, open, shut), ...await ribbonFaults(page, w, side));
        await page.locator('aside.lk-dr summary').click();
        await page.evaluate(() => document.activeElement?.blur());
        await page.waitForTimeout(400);
      }
      expect(faults).toEqual([]);
    });
  }

  // THE STORED CHOICE BEFORE FIRST PAINT (unit 3): a reader who hid the box arrives to the sheet centred, and never sees it stand
  // aside and slide: every frame from the card's first, at 1,440, reads the card at its centred place.
  test('a reader who hid the box arrives centred: no frame shows the sheet aside', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await makerPage(page);
    await page.locator('aside.lk-dr summary').click();
    await page.waitForTimeout(300);
    expect(await page.evaluate(() => localStorage.getItem('sf:dossier:rail'))).toBe('shut');
    await page.addInitScript(() => {
      window.__lefts = [];
      const tick = () => { const c = document.querySelector('.lk-dossier-card'); if (c) window.__lefts.push(Math.round(c.getBoundingClientRect().left)); if (window.__lefts.length < 240) requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    });
    await page.reload();
    await expect(page.locator('aside.lk-dr')).toHaveCount(1);
    await page.waitForTimeout(1500);
    const lefts = await page.evaluate(() => window.__lefts);
    const centred = await page.evaluate(() => { const c = document.querySelector('.lk-dossier-card').getBoundingClientRect(); return Math.round(c.left); });
    expect(lefts.length, 'presence control: frames with the card were read').toBeGreaterThan(5);
    expect([...new Set(lefts)], 'every frame at the centred place').toEqual([centred]);
    const off = await page.evaluate(() => { const c = document.querySelector('.lk-dossier-card').getBoundingClientRect(); return Math.abs(c.left + c.width / 2 - document.documentElement.clientWidth / 2); });
    expect(off, 'the place read is the centred one').toBeLessThanOrEqual(1);
  });

  // THE RIGHT SIDE ON THE BOX FORM, BOTH FACES (FIRST SCREEN 5, unit 3; T-34 point 2 (g), the side by the setting, the whole
  // mirrored; T-36 point 1 (b), the ribbon's near end 24 px inside the sheet): chosen in "Preferences", at two windows, on the maker's
  // saved page and on a made draft on Create: the box's near side on the sheet's right edge and the box whole inside the window; open,
  // the sheet aside to the left where the margin cannot hold the box, hidden centred, its width the same; every control of the box
  // the topmost element at its own centre at three depths, and the box clear of every pinned part at the window's lower right (the
  // floating scroll buttons, the card of next steps); hidden, the ribbon alone, flipped, its near end 24 px inside the sheet's right
  // edge and whole inside the window. Where a made draft lists nothing on this tree, four section heads are laid in as above.
  for (const face of ['saved', 'made']) {
    test(`the right side, mirrored and clear of the window's lower right corner: ${face}`, async ({ page }) => {
      await page.setViewportSize({ width: WINDOWS[0][0], height: WINDOWS[0][1] });
      const right = async () => { await page.goto('/account?section=preferences'); await page.getByRole('radio', { name: 'Right side' }).check(); };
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
        await page.locator('aside.lk-dr summary').click();
        await page.evaluate(() => document.activeElement?.blur());
        await page.waitForTimeout(400);
        const shut = await page.evaluate(measure);
        faults.push(...await placeFaults(page, w, rest, shut), ...await ribbonFaults(page, w, 'right'));
        await page.locator('aside.lk-dr summary').click();
        await page.evaluate(() => document.activeElement?.blur());
        await page.waitForTimeout(300);
      }
      expect(faults).toEqual([]);
    });
  }

  // A MADE DRAFT ON CREATE (FIRST SCREEN 4, unit 2; the chair's T-35 point 4 (b) and (c)): the first page every visitor sees.
  // Create's own dark bar (generate/WizardOutputToolbar.jsx) stands above the card and outside it. (a) THE BAR AND THE CARD HAVE ONE
  // PLACE AND ONE WIDTH, open and hidden, to the pixel; (b) THE BOX IS NEVER UNDER OR BESIDE THE PINNED BAR: every control of the
  // box is the topmost element at its own centre at three depths, open and hidden, and scrolled the box's top stands at the bar's
  // foot or below it. THIS TREE HOLDS NO REBUILT TAB, and a made draft has no actions here (DRAFT ACTIONS 1's), so no page of a
  // made draft lists and no box stands: where none stands, the case lays four section heads into the opening page in the form a
  // rebuilt tab prints them (`h2.lk-sechead__text` with an address, the list's own read), so the box stands as it will on the
  // joined tree; where the page already lists, it lays nothing.
  test('a made draft on Create: the dark bar and the card one place and one width, the box under the bar, open and hidden', async ({ page }) => {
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
    /** Create's dark bar, found by its own Back control (never by the hook the cure adds), and the card. */
    const read = () => page.evaluate(() => {
      const box = (el) => { const b = el.getBoundingClientRect(); return { left: b.left, right: b.right, top: b.top, bottom: b.bottom, width: b.width }; };
      let bar = document.querySelector('button[title="Back to configuration"]');
      // The bar is the ancestor of Back that stands beside the card (DOSSIER GROUND 6: it no longer sticks, so it is no
      // longer found as Back's sticky ancestor).
      while (bar && !(bar.parentElement && bar.parentElement.querySelector('.lk-dossier-card'))) bar = bar.parentElement;
      return { bar: bar ? box(bar) : null, card: box(document.querySelector('.lk-dossier-card')), aside: box(document.querySelector('aside.lk-dr')), column: box(document.querySelector('.lk-sl-column')) };
    });
    const faults = [];
    for (const [w, h] of WINDOWS) {
      await page.setViewportSize({ width: w, height: h });
      const places = {};
      for (const state of ['open', 'hidden']) {
        await scrollTo(page, 0);
        if (state === 'hidden') { await page.locator('aside.lk-dr summary').click(); await page.evaluate(() => document.activeElement?.blur()); await page.waitForTimeout(400); }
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
            const off = await offPaper(page, m.card.left - 24, m.card.left + 1, m.hide.bottom + 8);
            if (off.length) faults.push(`${w} ${state}@${y}: across the meeting, off the paper: ${off.slice(0, 4).join(' | ')}`);
          }
          const at = await read();
          if (y > 0 && at.aside.top < at.bar.bottom - 0.5) faults.push(`${w} ${state}@${y}: the box's top ${Math.round(at.aside.top)} above the bar's foot ${Math.round(at.bar.bottom)}`);
        }
        if (state === 'hidden') { await scrollTo(page, 0); await page.locator('aside.lk-dr summary').click(); await page.evaluate(() => document.activeElement?.blur()); await page.waitForTimeout(300); }
      }
    }
    expect(faults).toEqual([]);
  });
});
