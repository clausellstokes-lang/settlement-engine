/**
 * THE BOX'S ACTIONS AS LINES (DRAFT ACTIONS 7, S3; the owner's words of 2026-12-15, X-2 point 3 (c), X-4 point 2 (c), and his word
 * since: no line of the box prints a second line at rest, in any state, and no line overruns the box).
 * At 1,440 and 1,920, on a made draft unsaved, the same draft saved, and its saved page:
 *   (1) the actions' pitch equals the section links' pitch within 1 px (each line one line: no line taller than one link);
 *   (2) no line passes the box's own line on either side;
 *   (3) the save is a line like every other, first; once saved it reads "Saved to Library", inert, and stays so past 3 s;
 *   (4) no hint line stands under any action at rest. RE-AIMED (2026-12-21, POP-UPS 5; the owner's order "Remove the ? And their
 *       associated text"): OLD an explanation unfolded when a line's help mark was pressed, and the lines were measured with their
 *       marks; NEW no line of the box draws a "?" or an explanation, and the lines are measured without one.
 * THE CHAIR'S RULING OF 20:17 UTC ON S3 (the ellipsis struck), proved below: (R2) the box takes up to 13.5rem wherever the margin
 * beside the sheet holds it, covering nothing of the sheet, at 1,280, 1,440 and 1,920; (R3) where a line still does not fit, only its
 * quiet word goes to a second line under the words, at the links' pitch, the words whole on the first; (R4) at the save
 * limit the line is "Export", unavailable, with "Save first" (its sentence is pinned in tests/components/draftActionsInTheBox.test.jsx). No action's words are cut.
 * THE CHAIR'S RULING OF 20:46 UTC (the owner's words: the actions "should be consistent with the section links above in format"),
 * proved by (R5): AN ACTION LINE IS DRAWN AS A SECTION LINK IS: no underline at rest; under the pointer and on the keyboard's focus
 * the links' own underline (the hairline colour, the 0.16em offset); a quiet line and a line that cannot be pressed never underlined.
 * RE-AIMED BY POP-UPS 2 (the owner's words of 19:43 UTC on 2026-12-20; the chair's M-ACT (1)): "Forge again" leaves a made town's
 * Actions; the acting line with an explanation read in (4) and (R5) is the saved draft's "Share", and "Forge again" is found absent.
 * The real app through the repository's own browser seam (a free maker by `settlement_mock_auth`). Where the open tab prints fewer
 * than four heads, four are laid into its column as e2e/dossier-bookmarks-box.spec.js lays them, so the links stand to be measured.
 */
import { test, expect } from '@playwright/test';
import { purchasesOpen } from '../src/lib/launchGate.js';
import { holdTheList } from './support/savedOnCreate.js';

// RE-AIMED TO THE SWITCH (CURES BROWSER 1): on a maker's page what cannot be used yet is hidden, not shown with a hint (CURES LOOK
// 4, unit (k), the owner's word of 2026-12-16: "Edit dossier" and "Export dossier" while they would say "At launch", and "Narrate
// with AI" while purchases are not switched on; src/components/organic/DossierRail.jsx `hideNotYetUsable`), each returning when
// `purchasesOpen()` (src/lib/launchGate.js) turns on. The dev servers take the runner's environment, so the switch is read from it.
const PURCHASES_OPEN = purchasesOpen({ VITE_PURCHASES_OPEN: process.env.VITE_PURCHASES_OPEN });

const MOCK_FREE_AUTH = {
  user: { id: 'mock-free-e2e', email: 'wanderer@example.test', user_metadata: {} },
  session: { access_token: 'mock-token' },
  tier: 'free', role: 'user', displayName: 'Wanderer', isFounder: false, needsVerification: false, emailNotifications: true,
};

async function layHeads(page) {
  await page.waitForTimeout(600);
  const heads = await page.locator('.lk-sl-column h2.lk-sechead__text[id]').count();
  if (heads >= 4) return;
  await page.evaluate(() => {
    const lay = document.createElement('div');
    lay.innerHTML = Array.from({ length: 4 }, (_, i) => `<div class="lk-sechead"><h2 class="lk-sechead__text" id="proof-head-${i + 1}">Section ${i + 1}</h2></div>`).join('');
    document.querySelector('.lk-sl-column').prepend(lay);
  });
  await expect(page.locator('aside.lk-dr nav.lk-sl-list')).toBeVisible({ timeout: 10_000 });
}

/** Every line of the box, read against the links and the box's line. */
function readLines() {
  const ul = document.querySelector('aside.lk-dr .lk-dr__actions .lk-dr__verbs');
  const box = ul.getBoundingClientRect();
  const links = [...document.querySelectorAll('aside.lk-dr nav.lk-sl-list li:not(.lk-sl-list__top) a')].map((a) => a.getBoundingClientRect().height);
  const lines = [...ul.querySelectorAll('.lk-act')].map((line) => {
    const r = line.getBoundingClientRect();
    const press = line.querySelector('.lk-act__press');
    const li = line.closest('li');
    return {
      words: line.querySelector('.lk-act__words').textContent, state: line.querySelector('.lk-act__state')?.textContent ?? null,
      mark: !!line.querySelector('.lk-act__help'), left: r.left, right: r.right, height: r.height, li: li.getBoundingClientRect().height,
      gives: press.scrollWidth > press.clientWidth + 0.5, under: li.children.length,
      underline: getComputedStyle(line.querySelector('.lk-act__words')).textDecorationLine,
      hint: [...li.querySelectorAll('.lk-pill__tip')].some((t) => getComputedStyle(t).display !== 'none'),
    };
  });
  // the links' pitch is one line's: a section with a long name takes two lines of the box, and is no measure
  return { boxLeft: box.left, boxRight: box.right, link: links.length ? Math.min(...links) : null, lines };
}

function faultsOf(m, label) {
  const faults = [];
  if (m.link === null) faults.push(`${label}: no section link to measure against`);
  for (const l of m.lines) {
    const at = `${label} "${l.words}"`;
    if (l.left < m.boxLeft - 0.5 || l.right > m.boxRight + 0.5) faults.push(`${at}: the line ${l.left.toFixed(1)} to ${l.right.toFixed(1)} passes the box's ${m.boxLeft.toFixed(1)} to ${m.boxRight.toFixed(1)}`);
    if (m.link !== null && Math.abs(l.li - m.link) > 1) faults.push(`${at}: its pitch ${l.li.toFixed(1)}, the links' ${m.link.toFixed(1)}`);
    if (l.under !== 1) faults.push(`${at}: ${l.under} things under its line's item`);
    if (l.hint) faults.push(`${at}: an explanation shows at rest`);
    if (l.gives) faults.push(`${at}: its words are cut`);
    if (l.underline !== 'none') faults.push(`${at}: an underline at rest (${l.underline})`);
  }
  return faults;
}

test.describe('THE BOX\'S ACTIONS AS LINES (X-2 point 3 (c))', () => {
  test.beforeEach(async ({}, testInfo) => {
    test.skip(testInfo.project.name === 'mobile-safari', 'the windows are set by the case itself');
    test.setTimeout(240_000);
  });

  for (const width of [1440, 1920]) {
    test(`at ${width}: a made draft unsaved and saved, then its saved page: one line each, at the links' pitch, inside the box`, async ({ page }, testInfo) => {
      await page.setViewportSize({ width, height: 900 });
      await page.addInitScript((auth) => {
        try { localStorage.setItem('settlement_mock_auth', JSON.stringify(auth)); } catch { /* private mode */ }
      }, MOCK_FREE_AUTH);
      await holdTheList(page); // SAVED ON CREATE: the saved draft's own lines stand where the Library's list could not be read again
      await page.goto('/create');
      await page.getByRole('button', { name: /^Forge a town/ }).click();
      await expect(page.locator('.lk-dr__verbs--draft')).toHaveCount(1, { timeout: 40_000 });
      await layHeads(page);
      await page.mouse.move(0, 0);
      const faults = [];
      const given = [];
      const read = async (label) => {
        const m = await page.evaluate(readLines);
        faults.push(...faultsOf(m, label));
        for (const l of m.lines) if (l.gives) given.push(`${label} "${l.words}"${l.state ? ` + "${l.state}"` : ''}${l.mark ? ' + mark' : ''}`);
        return m;
      };
      const unsaved = await read('a made draft');
      expect(unsaved.lines[0].words, 'the save first, a line').toBe('Save to Library');
      await expect(page.locator('.lk-dr__actions .lk-act', { hasText: 'Forge again' }), 'no "Forge again"').toHaveCount(0);
      await page.locator('.lk-dr__verbs--draft .lk-act__press', { hasText: /^Save to Library$/ }).click();
      const save = page.locator('.lk-dr__verbs--draft [data-draft-action="save"] .lk-act__press');
      await expect(save).toHaveText('Saved to Library', { timeout: 10_000 });
      await page.waitForTimeout(3300);
      await expect(save).toHaveText('Saved to Library');
      await expect(save).toBeDisabled();
      // (4) RE-AIMED (2026-12-21, POP-UPS 5): no line draws a "?" and no explanation is said in the box (was: the "Share" line's
      // explanation unfolded in place when its help mark was pressed, and folded when pressed again)
      const share = page.locator('.lk-dr__actions .lk-act', { hasText: 'Share' });
      await expect(share.locator('.lk-act__press'), 'positive control: the "Share" line is drawn').toHaveText('Share', { timeout: 10_000 });
      await expect(page.locator('.lk-dr__actions').locator('.lk-act__help, .lk-pill, .lk-pill__tip, [role="tooltip"]'), 'no "?" and no note in the box').toHaveCount(0);
      await expect(page.locator('.lk-dr__actions').getByText('List it in the Gallery, or make a link for your players.'), 'the explanation is said nowhere in the box').toHaveCount(0);
      await page.mouse.move(0, 0);
      await read('the draft saved');
      const id = await page.evaluate(() => String(JSON.parse(localStorage.getItem('dnd_settlement_saves') || '[]')[0]?.id ?? ''));
      expect(id).toBeTruthy();
      await page.goto(`/settlements/${encodeURIComponent(id)}`);
      // RE-AIMED (FIX 2): "Share" left the reading pages (EDIT TABS 6 unit (c), e9741f017d, the owner's standard (viii)). RE-AIMED AGAIN
      // (6cc78bf585, the owner's order of about 15:18 UTC on 2026-12-22): old, with purchases closed the saved page held no line; new, it
      // holds one, "Hide marks", read below as every line is. AND AGAIN (2026-12-24): "Change settlement" stands first in it, for the page is
      // the Overview, and a saved page's changes begin there
      await expect(page.locator('aside.lk-dr .lk-dr__actions .lk-act').first()).toBeVisible({ timeout: 30_000 });
      await layHeads(page);
      await page.mouse.move(0, 0);
      const saved = (await read('its saved page')).lines.map((l) => l.words);
      if (PURCHASES_OPEN) expect(saved.length, 'positive control: the saved page draws its actions').toBeGreaterThan(2);
      else expect(saved, 'the saved page\'s two lines while purchases are closed').toEqual(['Change settlement', 'Hide marks']);
      expect(given, 'no action\'s words are cut').toEqual([]);
      expect(faults).toEqual([]);
    });
  }

  test('(R2) the box takes up to 13.5rem where the margin beside the sheet holds it, covering nothing of the sheet; each named line on one line where the box holds it, else in its designed second form', async ({ page }) => {
    await page.addInitScript((auth) => { try { localStorage.setItem('settlement_mock_auth', JSON.stringify(auth)); } catch { /* private mode */ } }, MOCK_FREE_AUTH);
    await page.setViewportSize({ width: 1440, height: 900 });
    await holdTheList(page); // SAVED ON CREATE: the saved draft's own lines stand where the Library's list could not be read again
    await page.goto('/create');
    await page.getByRole('button', { name: /^Forge a town/ }).click();
    await expect(page.locator('.lk-dr__verbs--draft')).toHaveCount(1, { timeout: 40_000 });
    // RE-AIMED BY POP-UPS 2 (M-ACT (1)): the lines the measure copies ("Forge again" and the like) are drawn no more;
    // the draft is saved first, so its "Share" line, an acting line, stands in the box.
    // RE-AIMED (2026-12-21, POP-UPS 5; the owner's order "Remove the ? And their associated text"): OLD the line copied was the one
    // carrying a help mark, and three of the four were measured with a mark; NEW the line copied is the acting "Share" line, which
    // draws no mark, and each of the four is measured as it is drawn now: its words and its quiet word, no mark.
    await page.locator('.lk-dr__verbs--draft .lk-act__press', { hasText: /^Save to Library$/ }).click();
    await expect(page.locator('aside.lk-dr .lk-dr__actions .lk-act', { hasText: 'Share' })).toHaveCount(1, { timeout: 10_000 });
    await expect(page.locator('aside.lk-dr .lk-dr__actions .lk-act__help'), 'no line of the box draws a "?"').toHaveCount(0);
    // THE FOUR REAL LINES THE SEAT NAMED, each as the part draws it (words, quiet word), set into a line of the box: each must be
    // whole on one line in the box's line at every width
    const FOUR = [['Narrate again', '5 credits', false], ['Buy this dossier', 'At launch', false], ['Apply an event', null, false], ['Export', 'Save first', false]];
    for (const width of [1280, 1440, 1920]) {
      await page.setViewportSize({ width, height: 900 });
      await page.waitForTimeout(800);
      const m = await page.evaluate((four) => {
        const box = document.querySelector('aside.lk-dr'); const sheet = document.querySelector('.lk-sheet-place') || document.querySelector('.lk-dossier-card');
        const b = box.getBoundingClientRect(); const s = sheet.getBoundingClientRect();
        const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
        const src = [...box.querySelectorAll('.lk-act')].find((l) => l.querySelector('.lk-act__words')?.textContent === 'Share');
        const ul = src.closest('ul');
        const fits = four.map(([w, st, mk]) => {
          const li = document.createElement('li'); li.className = 'lk-dr__act'; const line = src.cloneNode(true); li.appendChild(line); ul.appendChild(li);
          line.removeAttribute('data-two'); line.removeAttribute('data-wrap'); line.querySelector('.lk-act__words').textContent = w; line.querySelector('.lk-act__state')?.remove();
          if (st) { const e = document.createElement('span'); e.className = 'lk-act__state'; e.textContent = st; line.querySelector('.lk-act__press').after(e); }
          if (!mk) line.querySelector('.lk-act__help')?.remove();
          // the lines the words stand on, read from the words' own text (one rect per line box), so a line that wraps inside the
          // box is never read as one line
          const wordsEl = line.querySelector('.lk-act__words');
          const rows = () => { const r = document.createRange(); r.selectNodeContents(wordsEl); return new Set([...r.getClientRects()].filter((x) => x.width > 0).map((x) => Math.round(x.top))).size; };
          // what the line needs on one line against the room the box gives it, both measured in the page (never a typed number)
          const need = line.scrollWidth; const room = line.clientWidth;
          const one = line.scrollWidth <= line.clientWidth + 0.5 && rows() === 1;
          // R3's form, where one line does not hold it: the part marks the line `data-two` and only its quiet word goes under
          let two = false;
          if (!one && st) {
            line.setAttribute('data-two', '');
            const p = line.querySelector('.lk-act__press').getBoundingClientRect(); const q = line.querySelector('.lk-act__state').getBoundingClientRect();
            const m = line.querySelector('.lk-act__help')?.getBoundingClientRect() ?? null;
            two = line.scrollWidth <= line.clientWidth + 0.5 && q.top >= p.bottom - 1 && (!m || m.top < p.bottom);
          }
          // THE CHAIR'S RULING Z-8 point 8 (i): a line with no quiet word that one line cannot hold (the part marks it `data-wrap`)
          // stands on two lines of whole words: nothing passes the line, no word is cut (each word's text on one line box) and none
          // is clipped (the press holds all its words)
          let wrapped = false;
          if (!one && !st) {
            line.setAttribute('data-wrap', '');
            const press = line.querySelector('.lk-act__press'); const text = wordsEl.firstChild; let at = 0;
            const whole = w.split(' ').every((word) => { const r = document.createRange(); const i = w.indexOf(word, at); at = i + word.length;
              r.setStart(text, i); r.setEnd(text, at); return new Set([...r.getClientRects()].filter((x) => x.width > 0).map((x) => Math.round(x.top))).size === 1; });
            wrapped = rows() === 2 && whole && line.scrollWidth <= line.clientWidth + 0.5 && press.scrollWidth <= press.clientWidth + 0.5
              && press.scrollHeight <= press.clientHeight + 0.5;
          }
          li.remove();
          const name = `${w}${st ? ` + ${st}` : ''}${mk ? ' + mark' : ''}`;
          const form = need <= room + 0.5 ? 'one line' : st ? 'the quiet word under' : 'two lines of whole words';
          return { drawn: `${name}: ${one ? 'one line' : two ? 'the quiet word under' : wrapped ? 'two lines of whole words' : 'does not fit'}`,
            owed: `${name}: ${form}`, need, room };
        });
        return { margin: s.left, box: [b.left, b.right, b.width], sheetLeft: s.left, rem, fits,
          spill: parseFloat(getComputedStyle(box).getPropertyValue('--wash-box-dl')) || 0 };
      }, FOUR);
      // RE-AIMED (CURES BROWSER 1): the box's painted edge stands 0.5rem off the window's edge, the room taken out of the box's own
      // width, never the sheet's (CURES LOOK 2, unit (30), the owner's word of 2026-12-16; DossierRail.jsx `BM_EDGE_GAP_REM`)
      const want = Math.min(13.5 * m.rem, Math.max(12 * m.rem, m.margin) - m.spill - 0.5 * m.rem);
      expect(Math.abs(m.box[2] - want), `at ${width}: the box ${m.box[2]}, the ruled ${want}`).toBeLessThanOrEqual(1);
      expect(m.box[1], `at ${width}: the box covers nothing of the sheet`).toBeLessThanOrEqual(m.sheetLeft + 0.5);
      expect(m.box[0], `at ${width}: the box inside the window`).toBeGreaterThanOrEqual(-0.5);
      // THE CHAIR'S RULING OF 19:28 UTC ON 2026-12-18 (on Z-8 point 8 (i), (b), per line, not per box; the lines grew when the small
      // labels moved to the owner's floors, and the floors outrank one line at the box's full width): AT EVERY WIDTH a line the box
      // can hold stands on one line (a line that fits drawn on two fails, the full width included); a line it cannot hold takes its
      // designed second form: its quiet word under the words (R3), or, with no quiet word, two lines of whole words. Which form each
      // line owes is read from what it needs against the room the box gives, both measured in the page; nothing passes the line, no
      // word is cut and none is clipped (each form's own reading above)
      expect(m.fits.map((f) => f.drawn), `at ${width} (the box ${m.box[2]}; needs against room: ${m.fits.map((f) => `${f.need}/${f.room}`).join(', ')})`)
        .toEqual(m.fits.map((f) => f.owed));
      expect(m.fits.filter((f) => f.drawn.endsWith('does not fit')), `at ${width}: no line passes the box, is cut or clipped`).toEqual([]);
    }
  });

  // RE-AIMED (2026-12-21, POP-UPS 5): OLD "the words and the mark whole on the first"; NEW no line carries a mark (`mark: false`).
  test('(R3) where a line still does not fit, only its quiet word takes a second line under the words, at the links\' pitch; the words whole on the first, no "?"', async ({ page }) => {
    await page.addInitScript((auth) => { try { localStorage.setItem('settlement_mock_auth', JSON.stringify(auth)); } catch { /* private mode */ } }, MOCK_FREE_AUTH);
    await page.setViewportSize({ width: 1440, height: 900 });
    await holdTheList(page); // SAVED ON CREATE: the saved draft's own lines stand where the Library's list could not be read again
    await page.goto('/create');
    await page.getByRole('button', { name: /^Forge a town/ }).click();
    await expect(page.locator('.lk-dr__verbs--draft')).toHaveCount(1, { timeout: 40_000 });
    await page.locator('.lk-dr__verbs--draft .lk-act__press', { hasText: /^Save to Library$/ }).click();
    await expect(page.locator('.lk-dr__verbs--draft [data-draft-action="save"] .lk-act__press')).toHaveText('Saved to Library', { timeout: 10_000 });
    const id = await page.evaluate(() => String(JSON.parse(localStorage.getItem('dnd_settlement_saves') || '[]')[0]?.id ?? ''));
    await page.goto(`/settlements/${encodeURIComponent(id)}`);
    // RE-AIMED (FIX 2): "Share" left the reading pages (EDIT TABS 6 unit (c), e9741f017d, the owner's standard (viii)). RE-AIMED AGAIN
    // (6cc78bf585): with purchases closed the page holds two lines, "Change settlement" (2026-12-24) and "Hide marks", and neither carries a quiet word
    await expect(page.locator('aside.lk-dr .lk-dr__actions .lk-act').first()).toBeVisible({ timeout: 30_000 });
    if (!PURCHASES_OPEN) await expect(page.locator('aside.lk-dr .lk-dr__actions .lk-act__press')).toHaveText(['Change settlement', 'Hide marks']);
    await layHeads(page);
    // the box held narrow by a sheet of the case's own (the part re-hands its width as the box changes size), so that the real
    // lines that carry a quiet word cannot hold it
    await page.addStyleTag({ content: 'aside.lk-dr { width: 9rem !important; }' });
    await page.waitForTimeout(400);
    const m = await page.evaluate(() => {
      const link = Math.max(...[...document.querySelectorAll('aside.lk-dr nav.lk-sl-list li:not(.lk-sl-list__top) a')].map((a) => a.getBoundingClientRect().height));
      return { link, lines: [...document.querySelectorAll('aside.lk-dr .lk-dr__actions .lk-act')].filter((l) => l.querySelector('.lk-act__state')).map((l) => {
        const p = l.querySelector('.lk-act__press').getBoundingClientRect(); const st = l.querySelector('.lk-act__state').getBoundingClientRect();
        const mark = l.querySelector('.lk-act__help')?.getBoundingClientRect() ?? null; const press = l.querySelector('.lk-act__press');
        return { words: l.querySelector('.lk-act__words').textContent, two: l.hasAttribute('data-two'), cut: press.scrollWidth > press.clientWidth + 0.5,
          under: st.top >= p.bottom - 1, pitch: st.height, left: Math.abs(st.left - p.left), mark: !!mark };
      }) };
    });
    if (!PURCHASES_OPEN) {
      // the lines that carry a quiet word on a maker's saved page (the narration's price, the export's launch word) are hidden
      // while purchases are closed (above): none stands to be measured; opened, the case runs as it stood
      expect(m.lines.map((l) => l.words), 'purchases closed: no line with a quiet word is drawn on the saved page').toEqual([]);
      return;
    }
    expect(m.lines.length, 'positive control: lines with a quiet word').toBeGreaterThan(0);
    for (const l of m.lines) {
      expect(l, l.words).toMatchObject({ two: true, cut: false, under: true, mark: false });
      expect(Math.abs(l.pitch - m.link), `${l.words}: the second line at the links' pitch`).toBeLessThanOrEqual(1);
      expect(l.left, `${l.words}: under the words`).toBeLessThanOrEqual(1);
    }
  });

  test('(R5) an action line is drawn as a section link is: no underline at rest; the links\' own underline under the pointer and on the keyboard\'s focus; a quiet line and a disabled one never underlined', async ({ page }) => {
    await page.addInitScript((auth) => { try { localStorage.setItem('settlement_mock_auth', JSON.stringify(auth)); } catch { /* private mode */ } }, MOCK_FREE_AUTH);
    await page.setViewportSize({ width: 1440, height: 900 });
    await holdTheList(page); // SAVED ON CREATE: the saved draft's own lines stand where the Library's list could not be read again
    await page.goto('/create');
    await page.getByRole('button', { name: /^Forge a town/ }).click();
    await expect(page.locator('.lk-dr__verbs--draft')).toHaveCount(1, { timeout: 40_000 });
    await layHeads(page);
    await page.locator('.lk-dr__verbs--draft .lk-act__press', { hasText: /^Save to Library$/ }).click();
    const saved = page.locator('.lk-dr__verbs--draft [data-draft-action="save"] .lk-act__press');
    await expect(saved).toHaveText('Saved to Library', { timeout: 10_000 });
    // RE-AIMED (CURES BROWSER 1): the link's sign fades in over 120 ms (LINK REACH 1, the owner's word of 2026-12-15, src/styles/a11y.css),
    // so each reading is taken once the element's own transitions have ended, never mid-fade
    const deco = async (el) => { await Promise.all(el.getAnimations().map((a) => a.finished.catch(() => {}))); const cs = getComputedStyle(el); return { line: cs.textDecorationLine, color: cs.textDecorationColor, offset: cs.textUnderlineOffset }; };
    const link = page.locator('aside.lk-dr nav.lk-sl-list li:not(.lk-sl-list__top) a:not([aria-current])').first();
    await expect(page.locator('.lk-dr__actions .lk-act', { hasText: 'Forge again' }), 'no "Forge again"').toHaveCount(0);
    const forge = page.locator('.lk-dr__actions .lk-act', { hasText: 'Share' }).locator('.lk-act__press'); // the acting line read
    const words = (press) => press.locator('.lk-act__words');
    await page.mouse.move(0, 0);
    const linkRest = await link.evaluate(deco);
    const actRest = await words(forge).evaluate(deco);
    expect(linkRest.line, 'positive control: a section link at rest').toBe('none');
    expect(actRest.line, 'an acting line at rest, as a section link').toBe(linkRest.line);
    await link.hover();
    const linkHover = await link.evaluate(deco);
    expect(linkHover.line, 'positive control: a section link under the pointer').toBe('underline');
    await forge.hover();
    const actHover = await words(forge).evaluate(deco);
    expect(actHover, 'an acting line under the pointer, as a section link').toEqual(linkHover);
    // the keyboard's focus: a key pressed first, so the browser takes the focus that follows as the keyboard's
    await page.mouse.move(0, 0);
    await page.keyboard.press('Shift');
    await forge.focus();
    expect(await forge.evaluate((el) => el.matches(':focus-visible')), 'positive control: the keyboard\'s focus').toBe(true);
    expect(await words(forge).evaluate(deco), 'an acting line on the keyboard\'s focus, the links\' underline').toEqual(linkHover);
    await forge.blur();
    // a quiet line (the saved draft's "Saved to Library", inert) under the pointer
    await expect(saved).toBeDisabled();
    await saved.hover({ force: true });
    expect((await words(saved).evaluate(deco)).line, 'a quiet line under the pointer').toBe('none');
    // an unavailable line (the quiet ink, still pressable): an acting line marked so, under the pointer
    await page.mouse.move(0, 0);
    await forge.evaluate((el) => el.closest('.lk-act').classList.add('lk-act--unavailable'));
    await forge.hover();
    expect((await words(forge).evaluate(deco)).line, 'an unavailable line under the pointer').toBe('none');
    await forge.evaluate((el) => el.closest('.lk-act').classList.remove('lk-act--unavailable'));
    // a line that cannot be pressed: an acting line made disabled, under the pointer
    await page.mouse.move(0, 0);
    await forge.evaluate((el) => { el.disabled = true; });
    await forge.hover({ force: true });
    expect((await words(forge).evaluate(deco)).line, 'a disabled line under the pointer').toBe('none');
  });

  // RE-AIMED (2026-12-24, "it creates a box"): what the row's "Actions" unfolds stands under the row in the page's flow, no longer inside its press
  test('(R5) at a phone of 390 by 844, the lines under the docked row\'s "Actions" are drawn as the box\'s: no underline at rest, a finger\'s height, weight normal', async ({ page }) => {
    await page.addInitScript((auth) => { try { localStorage.setItem('settlement_mock_auth', JSON.stringify(auth)); } catch { /* private mode */ } }, MOCK_FREE_AUTH);
    await page.setViewportSize({ width: 390, height: 844 });
    await holdTheList(page); // SAVED ON CREATE: the saved draft's own lines stand where the Library's list could not be read again
    await page.goto('/create');
    await page.getByRole('button', { name: /^Forge a town/ }).click();
    const more = page.locator('.lk-dr-row__more[data-part="actions"]');
    await expect(more).toBeVisible({ timeout: 40_000 });
    await more.locator('summary').click();
    const menu = page.locator('.lk-dr-row__menu[aria-label="Actions"]');
    const presses = menu.locator('.lk-act__press');
    await expect(presses.first()).toBeVisible();
    const forge = menu.locator('.lk-act__press', { hasText: /^Save to Library$/ }); // the acting line read
    await forge.hover();
    expect(await forge.locator('.lk-act__words').evaluate((el) => getComputedStyle(el).textDecorationLine), 'an acting line under the pointer').toBe('underline');
    await page.mouse.move(0, 0);
    // RE-AIMED (32eb9749fc: a new settlement's Actions on a phone offer no Share, as the saved page): old, the acting line read was "Share",
    // beside the saved one; new, the menu's one line is read before the save and after it, and no "Share" is drawn
    const before = await read(presses);
    await forge.click();
    if (!(await menu.isVisible())) await more.locator('summary').click();
    await expect(menu.locator('.lk-act__press', { hasText: 'Saved to Library' })).toBeVisible({ timeout: 10_000 });
    await expect(menu.locator('.lk-act', { hasText: /Forge again|Share/ }), 'no "Forge again" and no "Share"').toHaveCount(0);
    await page.mouse.move(0, 0);
    const lines = [...before, ...await read(presses)];
    async function read(at) { return at.evaluateAll((ps) => ps.map((p) => ({ words: p.querySelector('.lk-act__words').textContent,
      line: getComputedStyle(p.querySelector('.lk-act__words')).textDecorationLine, weight: getComputedStyle(p).fontWeight, height: p.getBoundingClientRect().height }))); }
    const rem = await page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).fontSize));
    expect(lines.length, 'positive control: the menu draws its lines (the save, before it and after)').toBeGreaterThan(1);
    for (const l of lines) {
      expect(l.line, `${l.words}: no underline at rest`).toBe('none');
      expect(l.weight, `${l.words}: weight normal`).toBe('400');
      expect(l.height, `${l.words}: a finger's height (2.75rem)`).toBeGreaterThanOrEqual(2.75 * rem - 0.5);
    }
  });
});
