/**
 * e2e/create-first-screen.spec.js: CREATE'S FIRST SCREEN, ON THE WASH, STANDS CLEAR OF THE HEADER'S HANG.
 *
 * The first screen (/create before a mode is chosen) stands on the wash's paper, and under the wash
 * main has no padding of its own (App.jsx; styles/siteWash.css owns the room around the page). The
 * shell's own contract (main reserves the hang) is held on a page of today's ground by
 * tests/components/arrowHeader.test.jsx (f) and (g). This case holds the visitor's side of it on the
 * washed first screen, in a real browser: at 1440 px (the full arrow) and at 800 px (the compact arrow
 * over the six-seat bar), the first thing a visitor meets on the page (its first visible word or
 * control inside main) starts at or below the header's band plus the hang the header writes.
 */

import { test, expect } from '@playwright/test';

const EPS = 0.5;

async function freshPage(page) {
  await page.addInitScript(() => {
    try { localStorage.clear(); } catch { /* sandboxed storage */ }
    try { sessionStorage.clear(); } catch { /* sandboxed storage */ }
  });
}

/** The header laid out with its painted lengths written, the view's chunk in, the document still. */
async function settle(page) {
  await page.waitForSelector('.parchment-bg > header[data-sf-arrow-header]');
  await page.waitForFunction(() => document.documentElement.style.getPropertyValue('--sf-header-h') !== '');
  await page.waitForFunction(() => !document.querySelector('[data-sf-route-loading]'));
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => new Promise((resolve) => {
    let last = -1;
    let stable = 0;
    let frames = 0;
    const tick = () => {
      const height = document.documentElement.scrollHeight;
      stable = height === last ? stable + 1 : 0;
      last = height;
      frames += 1;
      if (stable >= 5 || frames > 600) resolve();
      else requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }));
}

test.describe('Create\'s first screen on the wash (Chromium)', () => {
  test.skip(({ browserName, isMobile }) => browserName !== 'chromium' || isMobile, 'Desktop Chromium: the case sets its own viewports');

  for (const [width, mode] of [[1440, 'full'], [800, 'compact']]) {
    test(`at ${width} px a visitor's first word or control stands clear of the header's hang`, async ({ page }) => {
      await freshPage(page);
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/create', { waitUntil: 'domcontentloaded' });
      await settle(page);
      await page.waitForSelector('main#main-content .sg .sg-sheet');
      const m = await page.evaluate(() => {
        const header = document.querySelector('.parchment-bg > header');
        const main = document.querySelector('main#main-content');
        const hang = parseFloat(document.documentElement.style.getPropertyValue('--sf-arrow-hang'));
        const visible = (el) => {
          const cs = getComputedStyle(el);
          return cs.visibility !== 'hidden' && cs.display !== 'none' && Number(cs.opacity) > 0;
        };
        let top = Infinity;
        let first = null;
        // Every visible word in main.
        const walker = document.createTreeWalker(main, NodeFilter.SHOW_TEXT);
        for (let n = walker.nextNode(); n; n = walker.nextNode()) {
          if (!n.textContent.trim() || !n.parentElement || !visible(n.parentElement)) continue;
          if (n.parentElement.closest('[aria-hidden="true"]')) continue;
          const range = document.createRange();
          range.selectNodeContents(n);
          for (const r of range.getClientRects()) {
            if (r.width > 0 && r.height > 0 && r.top < top) { top = r.top; first = n.textContent.trim().slice(0, 40); }
          }
        }
        // Every visible control in main.
        for (const el of main.querySelectorAll('button, a[href], input, select, textarea, [role="button"]')) {
          const r = el.getBoundingClientRect();
          if (r.width > 0 && r.height > 0 && visible(el) && r.top < top) { top = r.top; first = `<${el.tagName.toLowerCase()}>`; }
        }
        return {
          mode: header.getAttribute('data-sf-arrow-header'),
          washed: document.querySelector('.parchment-bg').classList.contains('page-wash'),
          wash: document.querySelector('.parchment-bg').getAttribute('data-wash'),
          scrollY: window.scrollY,
          hang,
          clear: header.getBoundingClientRect().bottom + hang,
          top,
          first,
        };
      });
      expect(m.mode).toBe(mode);
      expect([m.washed, m.wash], 'presence control: the first screen stands on the wash `create`').toEqual([true, 'create']);
      expect(m.scrollY, 'taken at the top of the page').toBe(0);
      expect(m.hang, 'presence control: the header wrote a hang').toBeGreaterThan(0);
      expect(m.first, 'presence control: a word or control was found in main').not.toBeNull();
      expect(m.top, `the first thing ("${m.first}") at ${m.top} px; the hang ends at ${m.clear} px`).toBeGreaterThanOrEqual(m.clear - EPS);
    });
  }
});

// SITE-PAGE CREATE FIRST 8, unit (d): the first screen's footnote no longer carries its own "Sign in" (the lane's E2);
// a visitor still has the site header's own sign-in control, at 1440 and at 390, and it opens sign in.
test.describe('Create\'s first screen: a visitor keeps the header\'s sign-in (Chromium)', () => {
  test.skip(({ browserName, isMobile }) => browserName !== 'chromium' || isMobile, 'Desktop Chromium: the case sets its own viewports');

  for (const [width, height] of [[1440, 900], [390, 844]]) {
    test(`at ${width} px the header's "Sign In" stands and opens sign in`, async ({ page }) => {
      await freshPage(page);
      await page.setViewportSize({ width, height });
      await page.goto('/create', { waitUntil: 'domcontentloaded' });
      await settle(page);
      await page.waitForSelector('main#main-content .sg .sg-sheet');
      const control = page.locator('.parchment-bg > header').getByRole('button', { name: 'Sign in', exact: true });
      await expect(control, 'the header carries the sign-in control').toBeVisible();
      await control.click();
      const d = page.getByRole('dialog');
      await expect(d, 'the pop-up opens').toBeVisible();
      await expect(d.locator('#auth-modal-title')).toHaveText('Sign in');
    });
  }
});

// SITE-PAGE CREATE FIRST 9, unit (e): A MEMBER'S GAUGE ON A PHONE KEEPS EVERY WORD CLEAR. At phone width the six
// stations' names alternate on two lines and every second one hangs from a gold drop line (HomeHero.jsx). At 390 and
// at 360, every station's words (its name and its population band) stand 4 px or more clear of every drop line and of
// each other station's words, and none is under 14 px. Measured in the browser, letter boxes against the lines' boxes.
// RE-AIMED BY THE CHAIR'S RULING OF 22:06 UTC ON 2026-12-18 (CURES BROWSER 3) TO WHAT THE RULED UNIT LEFT: CURES LOOK B 1, unit (36)
// (X-10 point 1 (s): "remove the line ...") took the drop lines, their dots, the leaders and the double rule away. The presence
// control is what the phone draws now, six stations in two rows of three; the drop line, the dots, the leaders and the double rule
// are asserted ABSENT by name. Kept as they were: every station's words 4 px clear of each other; none under 14 px.
const MOCK_FREE_AUTH = {
  user: { id: 'mock-free-e2e', email: 'wanderer@example.test', user_metadata: {} },
  session: { access_token: 'mock-token' },
  tier: 'free', role: 'user', displayName: 'Wanderer', isFounder: false, needsVerification: false, emailNotifications: true,
};
const CLEAR = 4;

test.describe('Create\'s first screen: a member\'s gauge on a phone keeps every word clear (Chromium)', () => {
  test.skip(({ browserName, isMobile }) => browserName !== 'chromium' || isMobile, 'Desktop Chromium: the case sets its own viewports');

  for (const width of [390, 360]) {
    test(`at ${width} px six stations in two rows of three, no drop line, dot or rule; every station's words ${CLEAR} px clear of each other`, async ({ page }) => {
      await page.addInitScript((auth) => {
        try { localStorage.clear(); localStorage.setItem('settlement_mock_auth', JSON.stringify(auth)); } catch { /* sandboxed storage */ }
      }, MOCK_FREE_AUTH);
      await page.setViewportSize({ width, height: 844 });
      await page.goto('/create', { waitUntil: 'domcontentloaded' });
      await settle(page);
      await page.waitForSelector('[data-settlement-size="metropolis"]');
      const m = await page.evaluate(() => {
        const stations = [...document.querySelectorAll('[data-settlement-size]')];
        const words = [];
        const lines = [];
        for (const s of stations) {
          const size = s.getAttribute('data-settlement-size');
          for (const [i, el] of [...s.querySelectorAll(':scope > div')].entries()) {
            // The letters alone: the station's own drop line is a child of its name, and is no word.
            const rs = [...el.childNodes].filter((n) => n.nodeType === Node.TEXT_NODE && n.textContent.trim()).flatMap((n) => {
              const range = document.createRange();
              range.selectNodeContents(n);
              return [...range.getClientRects()];
            }).filter((r) => r.width > 0 && r.height > 0);
            const box = rs.reduce((a, r) => ({
              left: Math.min(a.left, r.left), right: Math.max(a.right, r.right),
              top: Math.min(a.top, r.top), bottom: Math.max(a.bottom, r.bottom),
            }), { left: Infinity, right: -Infinity, top: Infinity, bottom: -Infinity });
            words.push({ name: `${size} ${i === 0 ? 'name' : 'band'} "${el.textContent.trim()}"`, size, box, px: parseFloat(getComputedStyle(el).fontSize) });
          }
          // a drop line, a leader or a dot: a mark drawn inside the station that is no word (the old leader was an aria-hidden span)
          for (const mark of s.querySelectorAll('span[aria-hidden="true"], svg')) {
            const r = mark.getBoundingClientRect();
            if (r.width > 0 || r.height > 0) lines.push({ name: `${size}'s drop line, leader or dot`, size });
          }
        }
        // the rule through the sizes and the double rule above them: no edge on the stations' row or on anything between the
        // hero's heading and that row, and no double line anywhere in the hero
        const row = stations[0].parentElement;
        const hero = row.closest('section') || document.body;
        const ruled = [];
        const edge = (el, label) => {
          const cs = getComputedStyle(el);
          for (const side of ['Top', 'Bottom']) {
            if (parseFloat(cs[`border${side}Width`]) > 0 && cs[`border${side}Style`] !== 'none' && !/rgba\([^)]*,\s*0\)$/.test(cs[`border${side}Color`])) ruled.push(`${label}: a ${cs[`border${side}Style`]} rule on its ${side.toLowerCase()}`);
          }
          for (const pe of ['::before', '::after']) {
            const ps = getComputedStyle(el, pe);
            if (ps.content && ps.content !== 'none' && ps.content !== 'normal' && (parseFloat(ps.height) <= 4 || parseFloat(ps.borderTopWidth) > 0)) ruled.push(`${label}${pe}: a rule`);
          }
        };
        edge(row, 'the stations\' row');
        for (let a = row.previousElementSibling; a; a = a.previousElementSibling) edge(a, `above the row, ${a.tagName.toLowerCase()}`);
        for (const el of hero.querySelectorAll('*')) {
          const cs = getComputedStyle(el);
          if (['Top', 'Bottom'].some((side) => cs[`border${side}Style`] === 'double' && parseFloat(cs[`border${side}Width`]) > 0)) ruled.push(`a double rule (${el.tagName.toLowerCase()})`);
        }
        const rows = [...new Set(stations.map((st) => Math.round(st.getBoundingClientRect().top)))].map((top) => stations.filter((st) => Math.round(st.getBoundingClientRect().top) === top).length);
        // The gap between two boxes: 0 or less where they meet, else the larger of the two axes' separations.
        const gap = (a, b) => Math.max(a.left - b.right, b.left - a.right, a.top - b.bottom, b.top - a.bottom);
        const faults = [];
        for (const w of words) {
          if (w.px < 14) faults.push(`${w.name} at ${w.px} px`);
        }
        for (let i = 0; i < words.length; i += 1) {
          for (let j = i + 1; j < words.length; j += 1) {
            if (words[i].size === words[j].size) continue;
            const g = gap(words[i].box, words[j].box);
            if (g < 4) faults.push(`${words[i].name} meets ${words[j].name} (gap ${g.toFixed(1)} px)`);
          }
        }
        return { stations: stations.length, rows, lines: lines.map((l) => l.name), ruled, words: words.length, faults, overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth };
      });
      expect(m.stations, 'presence control: a member sees six stations').toBe(6);
      expect(m.rows, 'presence control: six stations in two rows of three').toEqual([3, 3]);
      expect(m.lines, 'ABSENT: no drop line, no leader, no dot (CURES LOOK B 1 (36))').toEqual([]);
      expect(m.ruled, 'ABSENT: no rule through the sizes, no double rule above them (CURES LOOK B 1 (36))').toEqual([]);
      expect(m.words, 'presence control: a name and a band per station').toBe(12);
      expect(m.overflow, 'no sideways scroll').toBeLessThanOrEqual(0);
      expect(m.faults, `at ${width} px`).toEqual([]);
    });
  }
});
