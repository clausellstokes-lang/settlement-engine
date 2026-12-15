/**
 * THE DARK BAR ON A MADE DRAFT IS PINNED AT THE HEADER'S PAINTED FOOT (the twentieth chair's T-41 point 7, seating of DRAFT ACTIONS 2:
 * "on Create a strip of passing text was seen between the site's header and the dark bar as the page scrolls"). The site's header is
 * a painted band whose foot is drawn soft, and the bar's pin stood at the header's full length, a fraction of a pixel below where its
 * paint is whole: in that seam the page scrolling under both showed through. With a bright layer laid between the page and the two
 * (above the page, under the bar and the header), on a made draft scrolled at 1,366, 1,440 and 1,920, at twice the pixel density:
 * across the bar's width, the last two pixels of the header's length show none of it. The header stays above the bar.
 */
import { test, expect } from '@playwright/test';
import sharp from 'sharp';

test.use({ deviceScaleFactor: 2 });

for (const viewport of [{ width: 1366, height: 768 }, { width: 1440, height: 900 }, { width: 1920, height: 1080 }]) {
  test(`at ${viewport.width}, scrolled: nothing of the page shows between the header and the bar`, async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === 'mobile-safari', 'the windows are set by the case itself');
    test.setTimeout(180_000);
    await page.setViewportSize(viewport);
    await page.goto('/create');
    await page.getByRole('button', { name: /^Forge a town/ }).click();
    await expect(page.locator('[role="tabpanel"]')).toBeVisible({ timeout: 40_000 });
    await page.evaluate(() => window.scrollTo(0, 400));
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(100);
    const m = await page.evaluate(() => {
      const header = document.querySelector('header');
      const bar = [...document.querySelectorAll('div')].find((d) => d.style.position === 'sticky' && Number(d.style.zIndex) === 40);
      const layer = document.createElement('div');
      layer.style.cssText = 'position:fixed;inset:0;z-index:30;background:#00ff00;pointer-events:none';
      document.body.appendChild(layer);
      const hb = header.getBoundingClientRect(); const bb = bar.getBoundingClientRect();
      return { foot: hb.bottom, barTop: bb.top, left: bb.left, right: bb.right, headerZ: Number(getComputedStyle(header).zIndex), barZ: Number(bar.style.zIndex) };
    });
    expect(m.headerZ, 'the header stays above the bar').toBeGreaterThan(m.barZ);
    expect(m.barTop, 'positive control: the bar is pinned at the header').toBeLessThanOrEqual(m.foot + 0.5);
    const shot = await page.screenshot({ clip: { x: 0, y: 0, width: viewport.width, height: Math.ceil(m.foot) + 8 } });
    const { data, info } = await sharp(shot).raw().toBuffer({ resolveWithObject: true });
    const bright = (x, y) => { const i = (y * info.width + x) * info.channels; return data[i + 1] > 150 && data[i] < 120 && data[i + 2] < 120; };
    // positive control: the bright layer is seen somewhere the page is uncovered under the header's foot, so the measure can see it
    let seen = 0;
    for (let y = Math.ceil((m.foot + 2) * 2); y < Math.ceil((m.foot + 6) * 2); y += 1) for (let x = 0; x < info.width; x += 1) if (bright(x, y)) seen += 1;
    expect(seen, 'positive control: the layer shows where the page is uncovered').toBeGreaterThan(0);
    const rows = [];
    for (let y = Math.ceil((m.foot - 2) * 2); y < Math.ceil(m.foot * 2); y += 1) {
      let n = 0;
      for (let x = Math.ceil(m.left * 2) + 2; x < Math.floor(m.right * 2) - 2; x += 1) if (bright(x, y)) n += 1;
      if (n) rows.push([y, n]);
    }
    expect(rows, 'device rows of the header\'s last two pixels where the page shows through, across the bar (row, pixels)').toEqual([]);
  });
}
