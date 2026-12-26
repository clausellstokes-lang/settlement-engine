/**
 * e2e/blot-faint.spec.js: THE FAINT BLOT (the owner, 2026-12-23, after two example pictures): behind every choice that is not
 * chosen lies a wash that has dried, about 1 part in 100 darker than the paper inside and about 2 on its thin rim.
 *
 * Measured in the pixels, the page with the blot against the same page without it, on Create's sizes (a set of choices) and on a
 * made draft:
 *   (1) at 390 (a touch screen) and at 1,280: a size not chosen has the tone behind it, inside and rim within the approved
 *       strength; the chosen one keeps its ink and no faint blot; no page scrolls sideways; no two choices' lines may cross;
 *   (2) at 1,280 the pointer still turns a choice black, and when it leaves the picture is the picture before, to the pixel;
 *   (3) the area that takes a press is the same with it and without it;
 *   (4) a line of the bookmark has nothing behind it; where more contrast is asked for the rim is stronger;
 *   (5) by night (the owner, 2026-12-25) the paper is dark, so the wash is a breath LIGHTER than it, by the same step to the eye, and
 *       a look turned while the page stands turns the blots that stand with it.
 */
import { test, expect } from '@playwright/test';

const BLACK = 'rgb(27, 20, 8)';
const FREE = {
  user: { id: 'mock-blot-faint', email: 'maker@example.test', user_metadata: {} }, session: { access_token: 'mock-token' },
  tier: 'free', role: 'user', displayName: 'Maker', isFounder: false, needsVerification: false, emailNotifications: true,
};

async function sizes(browser, { width, contrast, look = 'light' }) {
  const phone = width < 700;
  const ctx = await browser.newContext({ viewport: { width, height: 900 }, deviceScaleFactor: 2, hasTouch: phone, isMobile: phone, reducedMotion: 'reduce', ...(contrast ? { contrast } : {}) });
  const page = await ctx.newPage();
  await page.addInitScript(([a, l]) => { try { localStorage.setItem('settlement_mock_auth', JSON.stringify(a)); localStorage.setItem('sf_look', l); } catch { /* private mode */ } }, [FREE, look]);
  await page.goto('/create');
  await page.waitForFunction(() => document.querySelectorAll('.sf-gauge-station[style*="--blot-faint-t"]').length > 4, null, { timeout: 40_000 });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(1200); // a frame of measuring after the fonts
  return { ctx, page };
}

/** How much darker than the page without it a control's faint blot is, in parts of a hundred: inside, and on the rim. */
async function tone(page, loc) {
  const box = await loc.boundingBox();
  const clip = { x: box.x - 8, y: box.y - 8, width: box.width + 16, height: box.height + 16 };
  const withIt = await page.screenshot({ clip });
  await loc.evaluate((el) => el.style.setProperty('border-image', 'none', 'important'));
  const without = await page.screenshot({ clip });
  await loc.evaluate((el) => el.style.removeProperty('border-image'));
  return page.evaluate(async ([a, b]) => {
    const read = async (s) => {
      const im = new Image(); im.src = `data:image/png;base64,${s}`; await im.decode();
      const c = document.createElement('canvas'); c.width = im.width; c.height = im.height;
      const x = c.getContext('2d'); x.drawImage(im, 0, 0); return x.getImageData(0, 0, im.width, im.height).data;
    };
    const p = await read(a); const q = await read(b); const inside = []; const rim = [];
    for (let i = 0; i < p.length; i += 4) {
      const paper = (q[i] + q[i + 1] + q[i + 2]) / 3; if (paper < 225) continue; // the words
      const d = (100 * (paper - (p[i] + p[i + 1] + p[i + 2]) / 3)) / paper;
      if (d > 1.6) rim.push(d); else if (d > 0.15) inside.push(d);
    }
    const mean = (v) => (v.length ? v.reduce((s, d) => s + d, 0) / v.length : 0);
    return { inside: mean(inside), rim: mean(rim), touched: inside.length + rim.length };
  }, [withIt.toString('base64'), without.toString('base64')]);
}
/** How far off the paper without it the blot stands in LIGHTNESS (0 black to 100 white; above nought it is lighter), inside and on the rim. */
async function lift(page, loc) {
  const box = await loc.boundingBox();
  const clip = { x: box.x - 8, y: box.y - 8, width: box.width + 16, height: box.height + 16 };
  const withIt = await page.screenshot({ clip });
  await loc.evaluate((el) => el.style.setProperty('border-image', 'none', 'important'));
  const without = await page.screenshot({ clip });
  await loc.evaluate((el) => el.style.removeProperty('border-image'));
  return page.evaluate(async ([a, b]) => {
    const read = async (s) => {
      const im = new Image(); im.src = `data:image/png;base64,${s}`; await im.decode();
      const c = document.createElement('canvas'); c.width = im.width; c.height = im.height;
      const x = c.getContext('2d'); x.drawImage(im, 0, 0); return x.getImageData(0, 0, im.width, im.height).data;
    };
    const line = (v) => { const u = v / 255; return u <= 0.04045 ? u / 12.92 : ((u + 0.055) / 1.055) ** 2.4; };
    const light = (d, i) => { const y = 0.2126 * line(d[i]) + 0.7152 * line(d[i + 1]) + 0.0722 * line(d[i + 2]); return y > 0.008856 ? 116 * Math.cbrt(y) - 16 : 903.3 * y; };
    const p = await read(a); const q = await read(b); const inside = []; const rim = []; let paper = 0; let n = 0;
    for (let i = 0; i < p.length; i += 4) {
      const under = light(q, i); if (under > 25) continue; // the words
      paper += under; n += 1;
      const d = light(p, i) - under;
      if (Math.abs(d) > 1.6) rim.push(d); else if (Math.abs(d) > 0.2) inside.push(d);
    }
    const mean = (v) => (v.length ? v.reduce((s, d) => s + d, 0) / v.length : 0);
    return { inside: mean(inside), rim: mean(rim), touched: inside.length + rim.length, paper: paper / n };
  }, [withIt.toString('base64'), without.toString('base64')]);
}
const patch = (loc) => loc.evaluate((el) => getComputedStyle(el, '::before').backgroundColor);
const image = (loc) => loc.evaluate((el) => getComputedStyle(el).borderImageSource);

test.describe('the faint blot', () => {
  test.beforeEach(({ page: _page }, testInfo) => { test.skip(testInfo.project.name === 'mobile-safari', 'the widths are the test\'s own'); });

  for (const width of [390, 1280]) {
    test(`(1) at ${width}: a size not chosen has the faint tone, the chosen one its ink`, async ({ browser }) => {
      test.setTimeout(120_000);
      const { ctx, page } = await sizes(browser, { width });
      const chosen = page.locator('.sf-gauge-station[aria-pressed="true"]');
      const other = page.locator('.sf-gauge-station[aria-pressed="false"]').first();
      const t = await tone(page, other);
      expect(t.inside, `inside ${t.inside}`).toBeGreaterThan(0.7);
      expect(t.inside).toBeLessThan(1.8);
      expect(t.rim, `rim ${t.rim}`).toBeGreaterThan(1.6);
      expect(t.rim).toBeLessThan(3.2);
      expect(await image(chosen)).toBe('none');
      expect(await patch(chosen)).toBe(BLACK);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), 'nothing scrolls sideways').toBe(true);
      // the line stays 2 px inside its image (lib/blotRecipe.js, FAINT.inset): two images that overlap by no more than 4 never cross
      const over = await page.evaluate(() => {
        const r = [...document.querySelectorAll('.sf-gauge-station[aria-pressed="false"]')].map((el) => {
          const b = el.getBoundingClientRect(); const [t2, r2 = t2, b2 = t2, l2 = r2] = getComputedStyle(el).borderImageOutset.split(' ').map(parseFloat);
          return { left: b.left - l2, right: b.right + r2, top: b.top - t2, bottom: b.bottom + b2 };
        });
        return Math.max(...r.flatMap((a, i) => r.slice(i + 1).map((b) => Math.min(Math.min(a.right, b.right) - Math.max(a.left, b.left), Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)))));
      });
      expect(over).toBeLessThanOrEqual(4.3); // the sum of two rooms, each rounded to a tenth
      await ctx.close();
    });
  }

  test('(2) and (3): the pointer turns a choice black and leaves no trace; the area that takes a press is as without it', async ({ browser }) => {
    test.setTimeout(120_000);
    const { ctx, page } = await sizes(browser, { width: 1280 });
    const set = page.locator('[data-blot-set]:has(.sf-gauge-station)').first();
    const other = page.locator('.sf-gauge-station[aria-pressed="false"]').first();
    await page.mouse.move(1, 1);
    await page.waitForTimeout(400);
    const box = await set.boundingBox();
    const clip = { x: box.x - 24, y: box.y - 24, width: box.width + 48, height: box.height + 48 };
    const before = await page.screenshot({ clip });
    await other.hover();
    await page.waitForTimeout(400);
    expect(await patch(other)).toBe(BLACK);
    await page.mouse.move(1, 1);
    await page.waitForTimeout(500);
    expect((await page.screenshot({ clip })).equals(before), 'the picture before, to the pixel').toBe(true);
    const area = () => other.evaluate((el) => { const a = getComputedStyle(el, '::after'); return [a.top, a.right, a.bottom, a.left]; });
    const withIt = await area();
    await page.evaluate(() => { for (const el of document.querySelectorAll('[style*="--blot-own-faint"]')) el.style.removeProperty('--blot-own-faint'); dispatchEvent(new Event('resize')); });
    await page.waitForTimeout(400);
    expect(await image(other), 'presence control: the blot is gone').toBe('none');
    expect(await area()).toEqual(withIt);
    await ctx.close();
  });

  test('(4) a made draft: the pages not chosen have it, the bookmark none; more contrast, a stronger rim', async ({ browser }) => {
    test.setTimeout(150_000);
    const { ctx, page } = await sizes(browser, { width: 1280, contrast: 'more' });
    const strong = await tone(page, page.locator('.sf-gauge-station[aria-pressed="false"]').first());
    expect(strong.rim, `rim ${strong.rim}`).toBeGreaterThan(2.7);
    await page.getByRole('button', { name: /^Forge a town/ }).click();
    await page.locator('.lk-dr .lk-act__press, .lk-dr .lk-sl-list a[href]').first().waitFor({ state: 'visible', timeout: 60_000 });
    await page.waitForFunction(() => document.querySelectorAll('.lk-tabs__sub[style*="--blot-faint-t"]').length > 1, null, { timeout: 30_000 });
    for (const sel of ['.lk-tabs__sub:not(.is-on):not(.is-launch)', '.lk-tabs__group:not(.is-on)']) expect(await image(page.locator(sel).first()), sel).toMatch(/^url\(/);
    for (const sel of ['.lk-tabs__sub.is-on', '.lk-tabs__group.is-on']) expect(await image(page.locator(sel).first()), sel).toBe('none');
    const held = page.locator('.lk-dr .lk-act__press, .lk-dr .lk-sl-list a[href]');
    await expect.poll(() => held.count(), { message: 'presence control: the bookmark holds lines', timeout: 20_000 }).toBeGreaterThan(2);
    const lines = await held.evaluateAll((els) => els.map((el) => getComputedStyle(el).borderImageSource));
    expect(new Set(lines)).toEqual(new Set(['none']));
    await ctx.close();
  });

  test('(5) by night the blot is a breath lighter than the dark paper, and a look turned while the page stands turns it', async ({ browser }) => {
    test.setTimeout(120_000);
    const { ctx, page } = await sizes(browser, { width: 390, look: 'dark' });
    const other = page.locator('.sf-gauge-station[aria-pressed="false"]').first();
    const chosen = page.locator('.sf-gauge-station[aria-pressed="true"]');
    const drawn = () => other.evaluate((el) => el.style.getPropertyValue('--blot-own-faint'));
    const night = await lift(page, other);
    expect(night.paper, 'the paper is the night\'s').toBeLessThan(18);
    expect(night.inside, `inside ${night.inside}`).toBeGreaterThan(0.5);
    expect(night.inside).toBeLessThan(1.6);
    expect(night.rim, `rim ${night.rim}`).toBeGreaterThan(1.6);
    expect(night.rim).toBeLessThan(3.4);
    expect(await image(chosen)).toBe('none');
    expect(await patch(chosen), 'the chosen one is light, its letters dark').toBe('rgb(226, 212, 182)');
    const byNight = await drawn();
    const turn = (look) => page.evaluate((l) => { localStorage.setItem('sf_look', l); dispatchEvent(new CustomEvent('sf-look', { detail: l })); }, look);
    await turn('light');
    await expect.poll(drawn, { message: 'the blots that stand are drawn again by day' }).not.toBe(byNight);
    await page.waitForTimeout(400);
    const day = await tone(page, other);
    expect(day.inside, `inside ${day.inside}`).toBeGreaterThan(0.7);
    expect(day.rim, `rim ${day.rim}`).toBeGreaterThan(1.6);
    await turn('dark');
    await expect.poll(drawn, { message: 'and by night again as they were' }).toBe(byNight);
    await ctx.close();
  });
});
