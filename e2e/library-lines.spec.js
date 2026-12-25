import { test, expect } from '@playwright/test';
import { tierStockImage } from '../src/domain/display/tierStockImage.js';

/**
 * e2e/library-lines.spec.js: A SETTLEMENT'S LINE IN THE LIBRARY, AS A BROWSER LAYS IT OUT (2026-12-24, by the owner's words "The
 * problem with action is that it creates a box. Also delete should be a button", "change action to visit" and "The library should
 * have the image of the settlement in there as well").
 *
 * IN PLACE OF e2e/library-card-menu.spec.js, whose subject, the line's "Actions" menu, is gone. What it held of the menu is held here
 * of what a line unfolds now, the question "Delete" asks: for one settlement and for the last of six, at a desk's, a tablet's and a
 * phone's width, it stands whole, both answers above the bar at the window's foot, and so it does where the line stood just above
 * that bar. It stands in the page's flow: the page grows by it, and nothing lies over anything.
 *
 * AND THE LINE ITSELF: nothing can be pushed sideways at any width, with the longest names and the longest words in every column, a
 * frozen settlement and one in a campaign, with the column "Status" and without it, at rest and in "Select"; nothing of a line runs out
 * of its sheet and no press over another; "Visit" and "Delete" are of one size, side by side, a finger's size on a phone; the picture
 * takes its fixed place before it has come, and one that cannot be loaded gives way to the painting of the settlement's size.
 */

test.skip(({ browserName }) => browserName !== 'chromium', 'Measured in Chromium');

const NAMES = ['Ashford', 'Brindle', 'Coldwater', 'Dunmere', 'Eastmere', 'Fallowby'];
function save(id, name, { settlement = {}, ...row } = {}) {
  return {
    id, name, tier: 'town', timestamp: '2026-01-01T00:00:00.000Z',
    settlement: {
      id, name, tier: 'town', population: 1500, config: {}, institutions: [],
      powerStructure: { factions: [], conflicts: [] }, npcs: [],
      economicState: { prosperity: 'Comfortable', primaryExports: [], primaryImports: [], activeChains: [] },
      activeConditions: [], neighbourNetwork: [], ...settlement,
    },
    campaignState: { phase: 'draft', eventLog: [], locks: {} },
    ...row,
  };
}
const few = (count) => NAMES.slice(0, count).map((name, i) => save(`line-${i}`, name));

async function seat(page, saves, campaigns = []) {
  await page.addInitScript((held) => {
    try {
      localStorage.clear();
      sessionStorage.clear();
      localStorage.setItem('dnd_settlement_saves', JSON.stringify(held.saves));
      localStorage.setItem('sf_campaigns', JSON.stringify(held.campaigns));
      localStorage.setItem('sf_campaigns:mock-e2e', JSON.stringify(held.campaigns));
      localStorage.setItem('settlement_mock_auth', JSON.stringify({
        user: { id: 'mock-e2e', email: 'dm@example.test', user_metadata: {} },
        session: { access_token: 'mock-token' },
        tier: 'premium', role: 'user', displayName: 'DM', isFounder: false, needsVerification: false,
      }));
    } catch { /* storage unavailable */ }
  }, { saves, campaigns });
  await page.goto('/settlements');
  await page.waitForFunction(() => !document.querySelector('[data-sf-route-loading]'));
  await expect(page.getByRole('button', { name: /^Visit / }).first()).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
}

/** The question a line's "Delete" has unfolded: its place, its answers', the head of the window's foot, and what stands there to be pressed. */
function readQuestion(line) {
  const block = line.parentElement;
  const cell = block.closest('td');
  const answers = [...block.querySelectorAll('button')];
  const bar = document.querySelector('[data-sf-bottom-nav]')?.getBoundingClientRect();
  const foot = bar && bar.height > 0 ? bar.top : window.innerHeight;
  const seen = (el) => { const r = el.getBoundingClientRect(); const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!hit && (hit === el || el.contains(hit)); };
  const places = [];
  for (let el = block; el && el !== cell.closest('table').parentElement; el = el.parentElement) places.push(getComputedStyle(el).position);
  return {
    top: line.getBoundingClientRect().top, answers: answers.map((b) => b.textContent.trim()),
    below: Math.max(...answers.map((b) => b.getBoundingClientRect().bottom)) - foot,
    seen: [line, ...answers].map(seen), laid: places.filter((p) => p !== 'static' && p !== 'relative'),
  };
}
async function standsWhole(page, name) {
  const line = page.getByText(`Delete “${name}”?`, { exact: true });
  await expect(line).toBeVisible();
  await expect.poll(async () => (await line.evaluate(readQuestion)).seen, { message: 'the question and both its answers stand to be read and pressed' }).toEqual([true, true, true]);
  const q = await line.evaluate(readQuestion);
  expect(q.answers).toEqual(['Delete', 'Keep']);
  expect(q.below, 'both answers above the window\'s foot, or the bar there').toBeLessThanOrEqual(0);
  expect(q.top, 'the question under the window\'s head').toBeGreaterThanOrEqual(0);
  expect(q.laid, 'no layer over the page').toEqual([]);
}

for (const [width, height] of [[1440, 900], [620, 844], [390, 844]]) {
  for (const count of [1, 6]) {
    test(`${width}: with ${count} settlement(s) the question of the last line's "Delete" stands whole, in the page's flow`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await seat(page, few(count));
      const name = NAMES[count - 1];
      const press = page.getByRole('button', { name: `Delete ${name}` });
      await press.scrollIntoViewIfNeeded();
      const before = await page.evaluate(() => document.querySelector('main table').getBoundingClientRect().height);
      await press.click();
      await standsWhole(page, name);
      const after = await page.evaluate(() => document.querySelector('main table').getBoundingClientRect().height);
      expect(after - before, 'the register has made room for it').toBeGreaterThan(60);
      await page.getByRole('button', { name: 'Keep', exact: true }).click();
      await expect(page.getByText(`Delete “${name}”?`, { exact: true })).toHaveCount(0);
      await expect(press).toBeFocused();
    });
  }
}

for (const width of [390, 620]) {
  test(`${width}: the last line in view just above the bar: its question and both answers stand above the bar`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await seat(page, few(6));
    const press = page.getByRole('button', { name: 'Delete Fallowby' });
    const room = () => press.evaluate((el) => document.querySelector('[data-sf-bottom-nav]').getBoundingClientRect().top - el.getBoundingClientRect().bottom);
    await press.scrollIntoViewIfNeeded();
    // its "Delete" set 20 px above the bar: what it unfolds would lie behind the bar if nothing moved
    await page.evaluate((by) => window.scrollBy({ top: by, behavior: 'instant' }), 20 - await room());
    await expect.poll(async () => Math.round(await room())).toBe(20);
    await press.click();
    await standsWhole(page, 'Fallowby');
  });
}

// ── THE LINE ITSELF ──
/** Names as long as the forge makes them (24 letters), in one word and in two. */
const LONG = ['Bruggemeierhofenschwaben', 'Llanfairpwllgwyn Rhosfan'];
const CANON = { campaignState: { phase: 'canon', eventLog: [], locks: {} } };
/** Five lines; `canon` lays two into the canon, one of them destroyed, so that the column "Status" stands. */
const many = (canon) => [
  save('long-1', LONG[0], { settlement: { stress: [{ label: 'UNDER SIEGE' }], neighbourNetwork: NAMES.slice(0, 5).map((name) => ({ name, neighbourName: name, relationshipType: 'trade_partner' })) } }),
  save('long-2', LONG[1], { tier: 'metropolis', ...(canon && CANON) }),
  save('gone-1', 'Harrowmere', canon ? { settlement: { status: 'destroyed' }, ...CANON } : {}),
  save('frozen-1', 'Coldwater-under-the-Hill', { accessState: 'inactive_plan', retentionExpiresAt: '2027-03-01T00:00:00.000Z', unlisted_slug: 'party-coldwater' }),
  save('folder-1', LONG[0].split('').reverse().join('').toLowerCase().replace(/^./, (c) => c.toUpperCase()), { tier: 'metropolis', timestamp: '2026-09-28T00:00:00.000Z' }),
];
const CAMPAIGNS = [{
  id: 'camp-long', name: 'The Grand Duchy of the Westmarch Highlands', createdAt: '2026-01-01T00:00:00.000Z', updatedAt: '2026-01-01T00:00:00.000Z',
  settlementIds: ['folder-1'], collapsed: false, mapState: null,
}];
/** Each form of the line at both its ends: a phone's, the facts under the name, the columns with "Status" and without it. */
const WIDTHS = [360, 390, 600, 601, 700, 768, 799, 800, 820, 899, 900, 1000, 1024, 1100, 1101, 1440];

/** The page as it can be pushed, and every line's presses against the sheet's main column and against each other. */
function readLines() {
  const doc = document.documentElement;
  for (const word of document.querySelectorAll('[data-testid="health-pip"]')) word.textContent = 'Vulnerable'; // the longest of the healths
  window.scrollTo({ left: 400, top: window.scrollY, behavior: 'instant' });
  const pushed = window.scrollX;
  window.scrollTo({ left: 0, top: window.scrollY, behavior: 'instant' });
  const wide = doc.clientWidth;
  const faults = [];
  const pairs = [];
  for (const tr of document.querySelectorAll('[data-testid="settlement-card"]')) {
    const name = tr.querySelector('h3').textContent;
    // every part by its own box: the blot a press draws reaches past its box, and past nothing else
    const room = tr.closest('table').parentElement.getBoundingClientRect();
    for (const el of tr.querySelectorAll('*')) {
      const r = el.getBoundingClientRect();
      if (r.width > 0 && (r.right > room.right + 0.5 || r.left < room.left - 0.5)) faults.push(`${name}: ${el.tagName} "${(el.textContent || '').trim().slice(0, 24)}" at ${Math.round(r.left)} to ${Math.round(r.right)} of ${Math.round(room.left)} to ${Math.round(room.right)}`);
    }
    const at = [...tr.querySelectorAll('[data-card-actions] button')].map((b) => ({ words: b.textContent.trim(), r: b.getBoundingClientRect() }));
    for (let i = 0; i < at.length; i += 1) {
      for (let j = i + 1; j < at.length; j += 1) {
        const [a, b] = [at[i].r, at[j].r];
        if (a.left < b.right - 0.5 && b.left < a.right - 0.5 && a.top < b.bottom - 0.5 && b.top < a.bottom - 0.5) faults.push(`${name}: "${at[i].words}" lies over "${at[j].words}"`);
      }
    }
    const visit = at.find((b) => b.words === 'Visit')?.r;
    const drop = at.find((b) => b.words === 'Delete')?.r;
    if (visit && drop) pairs.push({ name, size: [Math.round(visit.width), Math.round(visit.height)], same: Math.round(visit.width) === Math.round(drop.width) && Math.round(visit.height) === Math.round(drop.height), row: Math.abs(visit.top - drop.top) < 1, gap: Math.round(drop.left - visit.right) });
  }
  return { over: doc.scrollWidth - wide, pushed, faults, pairs, least: Math.min(...[...document.querySelectorAll('[data-card-actions] button')].map((b) => b.getBoundingClientRect().height)) };
}

for (const canon of [true, false]) {
  test(`${canon ? 'with' : 'without'} the column "Status": no line can be pushed sideways, nothing runs out of the sheet, "Visit" and "Delete" are a pair, at every width`, async ({ page }) => {
    test.setTimeout(120_000);
    await page.setViewportSize({ width: 1440, height: 1000 });
    await seat(page, many(canon), CAMPAIGNS);
    await expect(page.getByRole('columnheader', { name: 'Status' }), 'positive control: which columns stand').toHaveCount(canon ? 2 : 0);
    for (const face of ['at rest', 'in "Select"']) {
      if (face !== 'at rest') { await page.setViewportSize({ width: 1440, height: 1000 }); await page.getByRole('button', { name: 'Select', exact: true }).click(); }
      for (const width of WIDTHS) {
        const at = `${width}, ${face}`;
        await page.setViewportSize({ width, height: width <= 600 ? 844 : 1000 });
        await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
        const read = await page.evaluate(readLines);
        expect([read.over, read.pushed], `${at}: the page's room sideways`).toEqual([0, 0]);
        expect(read.faults, at).toEqual([]);
        expect(read.pairs.length, `${at}: positive control: four settlements that open, each with its pair`).toBe(4);
        for (const pair of read.pairs) {
          expect([pair.same, pair.row], `${at}: ${pair.name}: of one size, side by side`).toEqual([true, true]);
          expect(pair.gap, `${at}: ${pair.name}: "Delete" at the right, no nearer than 12 px`).toBeGreaterThanOrEqual(12);
        }
        if (width <= 600) expect(read.least, `${at}: the lowest press`).toBeGreaterThanOrEqual(44);
      }
    }
  });
}

// ONE SIZE WHATEVER THE LETTERS (LAST CHECKS 1): on a tablet "Delete" is as wide as its own letters ask, a hair past the least width;
// where a machine draws them wider, it was wider than "Visit". The letters are set wider here, so the case reads the same anywhere.
test('with wider letters too "Visit" and "Delete" are of one size, at every width', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await seat(page, many(true), CAMPAIGNS);
  await page.addStyleTag({ content: '.lib-table .sf-btn { letter-spacing: 0.6px !important; }' });
  for (const width of WIDTHS) {
    await page.setViewportSize({ width, height: 1000 });
    const { pairs } = await page.evaluate(readLines);
    expect(pairs.length, `${width}: positive control: the pairs`).toBe(4);
    for (const pair of pairs) expect([pair.same, pair.row], `${width}: ${pair.name}`).toEqual([true, true]);
  }
});

test('the picture: the maker\'s own where there is one, else the painting of the size; in its place before it has come, never broken', async ({ page }) => {
  // a red square of 4 by 4 stands for the maker's picture; the other settlement's cannot be loaded
  const red = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAQAAAAECAIAAAAmkwkpAAAAEElEQVR4nGM4IScHRwzEcQCxYxBBO0tjggAAAABJRU5ErkJggg==', 'base64');
  let answer;
  const asked = new Promise((r) => { answer = r; });
  await page.route('https://pictures.example.test/**', async (route) => {
    if (/lost/.test(route.request().url())) { await route.abort(); return; }
    await asked; // held back until the line has been measured without it
    await route.fulfill({ status: 200, contentType: 'image/png', body: red });
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await seat(page, [
    save('own-1', 'Ashford', { gallery_image_url: 'https://pictures.example.test/ashford.png', gallery_image_alt: 'The mill at dusk' }),
    save('lost-1', 'Brindle', { gallery_image_url: 'https://pictures.example.test/lost.png', gallery_image_alt: 'The harbour' }),
    save('none-1', 'Coldwater'),
  ]);
  const picture = (name) => page.locator('[data-testid="settlement-card"]', { hasText: name }).locator('img');
  const read = (name) => picture(name).evaluate((img) => { const r = img.getBoundingClientRect(); return { size: [r.width, r.height], src: img.currentSrc || img.src, alt: img.alt, drawn: img.complete && img.naturalWidth > 0 }; });
  const waiting = await read('Ashford');
  expect([waiting.size, waiting.drawn], 'its place is held while it is on its way').toEqual([[144, 72], false]);
  answer();
  await expect.poll(async () => (await read('Ashford')).drawn).toBe(true);
  expect(await read('Ashford')).toMatchObject({ size: [144, 72], src: 'https://pictures.example.test/ashford.png', alt: 'The mill at dusk' });
  await expect.poll(async () => (await read('Brindle')).drawn, { message: 'the painting stands in place of the picture that was lost' }).toBe(true);
  const [lost, none] = [await read('Brindle'), await read('Coldwater')];
  expect(lost).toEqual(none);
  expect([none.size, none.alt, none.drawn]).toEqual([[144, 72], '', true]);
  expect(new URL(none.src).pathname, 'the painting of a town').toBe(tierStockImage('town'));
});
