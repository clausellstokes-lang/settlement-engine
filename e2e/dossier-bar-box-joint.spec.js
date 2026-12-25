/**
 * e2e/dossier-bar-box-joint.spec.js: THE JOINT OF THE DARK BAR AND THE BOX (the owner's words of 2026-12-15, "you see how
 * moving the bookmark up (which I like) has cut into the dark bar? please fix that"; the twenty-first chair's unit C3 to
 * DOSSIER GROUND 8). A made draft and a saved page, at 1,440 by 900 and 1,920 by 1,080, the box at the left and at the
 * right, on a pale and on a dark painting, at rest (and scrolled 300 px for (iv)). Read by painted pixels.
 *
 * (i)   THE BAR'S LAYER LIES OVER THE BOX'S GROUND: 4 px out from the sheet's edge, 12 px over the bar's foot, where the box's
 *       top stands under the dark's end, the pixel is the dark.
 * (ii)  NO DARK ON THE BOX'S FIRST LINE: on its words and controls (the head line's label and its control, the line's right end
 *       included) no pixel moves by more than 2 in 100 of the scale between the page shot with the bar's layer and without it.
 * (iii) THE BOX'S FIRST LINE STANDS ON THE SEARCH LINE'S LINE: its first rule's middle on the search line's rule's middle
 *       (the search input's lower border) within 1 px, where the box fits whole at that spot; a box too long for it (a long
 *       list over the right side's floor) is lifted by the one spot's rule (T-51 point 1 (g) (viii)), whole above its floor.
 * (iv)  THE BOX'S OWN TOP EDGE SHOWS AND WANDERS: between the box's far side and the bar's end, the first row down where the
 *       box's drawing shows (the page shot with the box and without it) wanders 4 px at the least across the columns, at rest
 *       and with the bar scrolled away; no card's clip cuts it straight.
 * (v)   NO RULE OF THE BAR OR THE SHEET CROSSES THE BOX OR SHOWS BEYOND THE SHEET'S SIDES: from 14 px over the bar's foot to
 *       40 under it, and at the card's top under the bar (where its paper begins: from 2 px over the bar's top to 6 under it),
 *       beyond each of the sheet's sides, across the sheet from the foot to the search input, and under the foot across the search
 *       input's empty end, no row steps from the row above it by 2 levels or more in four fifths of the columns. ONE LAYER PAINTS
 *       THE PAPER (the chair's ruling on the seam): on a made draft the card begins at the bar's top within 1 px.
 * Each read carries its presence control.
 */
import { test, expect } from '@playwright/test';
import sharp from 'sharp';
import { standsOnCreate } from './support/savedOnCreate.js';

const FREE = {
  user: { id: 'mock-joint', email: 'maker@example.test', user_metadata: {} }, session: { access_token: 'mock-token' },
  tier: 'free', role: 'user', displayName: 'Maker', isFounder: false, needsVerification: false, emailNotifications: true,
};
const PAINT = { pale: 'export-dispatch', dark: 'dim-desk' };

async function shot(page) {
  const png = await page.screenshot({ animations: 'disabled', caret: 'hide' });
  const { data, info } = await sharp(png).raw().toBuffer({ resolveWithObject: true });
  const at = (x, y) => { const i = (Math.round(y) * info.width + Math.round(x)) * info.channels; return [data[i], data[i + 1], data[i + 2]]; };
  return { info, at };
}
const diff = (a, b) => Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]), Math.abs(a[2] - b[2]));
const style = (page, css) => page.addStyleTag({ content: css });
const drop = (h) => h.evaluate((n) => n.remove());

async function open(page, face, side, vp) {
  await page.setViewportSize(vp);
  await page.addInitScript((a) => { try { localStorage.setItem('settlement_mock_auth', JSON.stringify(a)); } catch { /* private mode */ } }, FREE);
  if (side === 'right') { await page.goto('/account?section=preferences'); await page.getByRole('button', { name: 'Right side', exact: true }).click(); }
  await page.goto('/create');
  await page.getByRole('button', { name: /^Forge a town/ }).click();
  await expect(page.locator('[role="tabpanel"]')).toBeVisible({ timeout: 40_000 });
  if (face === 'saved') {
    const more = page.locator('.lk-dr-row__more[data-part="actions"]');
    if (await more.isVisible()) await more.locator('summary').click();
    await page.locator('.lk-dr__verbs--draft').filter({ visible: true }).getByRole('button', { name: /^Save to Library$/ }).click();
    await expect(standsOnCreate(page), 'saved: its own page stands on Create').toBeVisible({ timeout: 10_000 });
    const town = await page.evaluate(() => (JSON.parse(localStorage.getItem('dnd_settlement_saves') || '[]')[0] || {}));
    expect(town.id, 'presence control: the town was saved').toBeTruthy();
    await page.goto(`/settlements/${encodeURIComponent(String(town.id))}`);
    await expect(page.locator('.lk-db')).toBeVisible({ timeout: 15_000 });
    await expect(page.locator('[role="tabpanel"]')).toBeVisible({ timeout: 15_000 });
  }
  await page.mouse.move(vp.width - 2, vp.height - 2);
  // the page's late sheets move the search line, and the box is placed on it anew: both stand still for a second before they are read
  let last = ''; let still = 0;
  await expect.poll(async () => { const g = JSON.stringify(await geometry(page)); still = g === last && g !== 'null' ? still + 1 : 0; last = g; return still; }, { timeout: 20_000, intervals: [250] }).toBeGreaterThanOrEqual(4);
}

const geometry = (page) => page.evaluate(() => {
  const r = (e) => { const b = e.getBoundingClientRect(); return { l: b.left, t: b.top, r: b.right, b: b.bottom }; };
  const bar = document.querySelector('[data-dark-bar]');
  const card = document.querySelector('.dossier-ground');
  const box = document.querySelector('.lk-dr');
  const sum = box && box.querySelector(':scope > details > summary');
  const input = document.querySelector('[role="search"] input');
  if (!bar || !card || !box || !sum || !input) return null;
  const half = (e, side) => parseFloat(getComputedStyle(e)[`border${side}Width`]) / 2;
  // the first line's words and controls: every leaf of the head line with a drawn box
  const words = [...sum.querySelectorAll('*')].filter((e) => e.children.length === 0 && e.textContent.trim()).map(r)
    .filter((k) => k.r - k.l > 2 && k.b - k.t > 2);
  // whether the box fits whole at the spot (else the one spot's rule, T-51 point 1 (g) (viii), lifts it above its floor)
  const pin = box.closest('.lk-dr-pin');
  const probe = document.createElement('div'); probe.style.height = 'var(--_bm-floor, 0px)'; pin?.appendChild(probe);
  const floor = probe.getBoundingClientRect().height; probe.remove();
  const at = parseFloat(box.closest('.lk-dr-frame')?.style.getPropertyValue('--lk-bm-at')) || 0;
  const fits = at + box.getBoundingClientRect().height <= window.innerHeight - floor;
  return { bar: r(bar), card: r(card), box: r(box), sum: r(sum), input: r(input), words, fits, floor,
    boxRule: sum.getBoundingClientRect().bottom - half(sum, 'Bottom'), searchRule: input.getBoundingClientRect().bottom - half(input, 'Bottom') };
});

for (const vp of [{ width: 1440, height: 900 }, { width: 1920, height: 1080 }]) {
  for (const face of ['made', 'saved']) {
    for (const side of ['left', 'right']) {
      test(`${face} at ${vp.width}, the box at the ${side}: the bar's layer over the box, no dark on its first line, its line on the search line's, its own top edge, no rule`, async ({ page }) => {
        test.setTimeout(150_000);
        await open(page, face, side, vp);
        const faults = [];
        const g = await geometry(page);
        expect(g, 'presence control: the bar, the card, the box with its head line and the search line').not.toBeNull();
        expect(g.words.length, 'presence control: the box\'s first line holds words').toBeGreaterThan(0);
        const right = side === 'right';
        expect(right ? g.box.l >= g.card.r - 2 : g.box.r <= g.card.l + 2, 'presence control: the box stands on its side').toBe(true);
        const foot = g.bar.b;
        const tag = `${face}@${vp.width} ${side}`;

        // (v) ONE LAYER PAINTS THE PAPER: on a made draft the card begins at the bar's top, under the whole bar (its paper with it)
        if (face === 'made' && Math.abs(g.card.t - g.bar.t) > 1) faults.push(`${tag}: (v) the card's top ${g.card.t.toFixed(1)}, not the bar's top ${g.bar.t.toFixed(1)}`);
        // (iii) the box's first rule on the search line's rule, where the box fits whole at the spot; where it does not (a long list
        // over the right side's floor), the one spot's rule lifts it whole above its floor, and that is read instead
        if (g.fits && Math.abs(g.boxRule - g.searchRule) > 1) faults.push(`${tag}: (iii) the box's first rule ${g.boxRule.toFixed(1)}, the search line's ${g.searchRule.toFixed(1)}`);
        if (!g.fits && g.box.b > vp.height - g.floor + 1) faults.push(`${tag}: (iii) a box too long for the spot, its foot ${g.box.b.toFixed(1)} under its floor ${vp.height - g.floor}`);
        if (!g.fits) console.log(`${tag}: (iii) the box does not fit whole at the spot (its height ${(g.box.b - g.box.t).toFixed(1)}, floor ${g.floor}): lifted, read whole above its floor`);

        for (const [pn, pic] of Object.entries(PAINT)) {
          const paint = await style(page, `.page-wash { --page-bg: url('/backgrounds/${pic}.jpg') !important; }`);
          await page.waitForTimeout(500);
          const t = `${tag} ${pn}`;
          const full = await shot(page);
          const noLayer = await style(page, '[data-dark-bar]::before { visibility: hidden !important; }');
          const bare = await shot(page);
          await drop(noLayer);
          // (i) the bar's layer over the box's ground, where the dark's end meets the box's top
          const ix = right ? g.card.r + 4 : g.card.l - 4;
          const iy = foot - 12;
          expect(g.box.t - 30 < iy, 'presence control: the box\'s drawing reaches the read').toBe(true);
          if (Math.max(...full.at(ix, iy)) > 110) faults.push(`${t}: (i) at ${Math.round(ix)},${Math.round(iy)} not the dark (${full.at(ix, iy)})`);
          // (ii) no dark on the first line's words and controls
          let worst = 0;
          for (const k of g.words) {
            for (let y = Math.ceil(k.t); y < Math.floor(k.b); y++) for (let x = Math.ceil(k.l); x < Math.floor(k.r); x++) worst = Math.max(worst, diff(full.at(x, y), bare.at(x, y)));
          }
          if (worst > 5) faults.push(`${t}: (ii) a pixel of the box's first line moves by ${worst} with the bar's layer`);
          // (v) no straight row: beyond the sheet's far side from the box, and across the search input's empty end
          const runs = [
            { name: 'beyond the sheet', x0: right ? g.card.l - 40 : g.card.r + 2, x1: right ? g.card.l - 2 : g.card.r + 40 },
            { name: 'beyond the sheet on the box\'s side', x0: right ? g.card.r + 2 : g.card.l - 40, x1: right ? g.card.r + 40 : g.card.l - 2 },
            { name: 'the search input', x0: g.input.r - 300, x1: g.input.r - 20 },
            { name: 'the sheet under the bar\'s foot', x0: g.input.l + 20, x1: g.input.r - 20 },
          ];
          for (const run of runs) {
            // under the bar's foot; in the input, inside its own border
            // the rows: from 14 px over the foot to 40 under it, and beyond the sheet also the card's top under the bar (its paper's
            // sides begin there): from 2 px over the bar's top to 6 under it
            const rows = [];
            if (run.name === 'the sheet under the bar\'s foot') { for (let y = Math.ceil(foot) + 1; y < g.input.t - 2; y++) rows.push(y); }
            else {
              for (let y = Math.ceil(run.name === 'the search input' ? Math.max(foot, g.input.t + 2) : foot - 14) + 1; y < Math.min(g.input.b - 2, foot + 40); y++) rows.push(y);
              if (run.name !== 'the search input') for (let y = Math.ceil(g.bar.t) - 2; y < g.bar.t + 6; y++) rows.push(y);
            }
            for (const y of rows) {
              let n = 0, all = 0;
              for (let x = Math.ceil(run.x0); x < run.x1; x++) { all++; if (diff(full.at(x, y), full.at(x, y - 1)) >= 2 && diff(full.at(x, y), full.at(x, y + 1)) < diff(full.at(x, y), full.at(x, y - 1))) n++; }
              if (all > 10 && n >= 0.8 * all) faults.push(`${t}: (v) a straight row at ${y} ${run.name} (${n} of ${all} columns)`);
            }
          }
          // (iv) the box's own top edge, at rest and with the bar scrolled away: where its drawing first shows, down each column
          for (const y0 of [0, 300]) {
            await page.evaluate((y) => window.scrollTo(0, y), y0);
            await page.waitForTimeout(400);
            const g2 = await geometry(page);
            const withBox = await shot(page);
            const noBox = await style(page, '.lk-dr { visibility: hidden !important; } .lk-dr * { visibility: hidden !important; }');
            const without = await shot(page);
            await drop(noBox);
            const near = right ? g2.card.r + 40 : g2.card.l - 40; // clear of the dark's end
            const far = right ? g2.box.r - 40 : g2.box.l + 40;
            const tops = [];
            for (let x = Math.min(near, far); x < Math.max(near, far); x += 3) {
              for (let y = Math.max(1, Math.floor(g2.box.t - 40)); y < g2.box.t + 30; y++) {
                if (diff(withBox.at(x, y), without.at(x, y)) > 8) { tops.push(y); break; }
              }
            }
            if (tops.length < 10) faults.push(`${t} scrolled ${y0}: (iv) the box's top edge found in ${tops.length} columns`);
            else if (Math.max(...tops) - Math.min(...tops) < 4) faults.push(`${t} scrolled ${y0}: (iv) the box's top edge straight (${Math.min(...tops)} to ${Math.max(...tops)})`);
          }
          await page.evaluate(() => window.scrollTo(0, 0));
          await drop(paint);
        }
        expect(faults).toEqual([]);
      });
    }
  }
}
