/**
 * THE BOX'S ACTIONS AS LINES (DRAFT ACTIONS 7, S3; the owner's words of 2026-12-15, X-2 point 3 (c), X-4 point 2 (c), and his word
 * since: no line of the box prints a second line at rest, in any state, and no line overruns the box).
 * At 1,440 and 1,920, on a made draft unsaved, the same draft saved, and its saved page:
 *   (1) the actions' pitch equals the section links' pitch within 1 px (each line one line: no line taller than one link);
 *   (2) no line passes the box's own line on either side;
 *   (3) the save is a line like every other, first; once saved it reads "Saved to Library", inert, and stays so past 3 s;
 *   (4) no hint line stands under any action at rest; an explanation shows under the pointer on its help mark.
 * Where a line's words give way (an ellipsis) to hold the line inside the box, the case records it as an annotation, so the
 * measure is read from the run.
 * The real app through the repository's own browser seam (a free maker by `settlement_mock_auth`). Where the open tab prints fewer
 * than four heads, four are laid into its column as e2e/dossier-bookmarks-box.spec.js lays them, so the links stand to be measured.
 */
import { test, expect } from '@playwright/test';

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
      hint: [...li.querySelectorAll('.lk-pill__tip')].some((t) => getComputedStyle(t).display !== 'none'),
    };
  });
  return { boxLeft: box.left, boxRight: box.right, link: links.length ? Math.max(...links) : null, lines };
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
      // (4) an explanation shows under the pointer on its help mark
      const forge = page.locator('.lk-dr__actions .lk-act', { hasText: 'Forge again' });
      await forge.locator('.lk-act__help button').hover();
      await expect(forge.locator('.lk-pill__tip')).toBeVisible();
      await expect(forge.locator('.lk-pill__tip')).toHaveText('The same settings, a new draft. The current draft is discarded.');
      await page.mouse.move(0, 0);
      await page.locator('.lk-dr__verbs--draft .lk-act__press', { hasText: /^Save to Library$/ }).click();
      const save = page.locator('.lk-dr__verbs--draft [data-draft-action="save"] .lk-act__press');
      await expect(save).toHaveText('Saved to Library', { timeout: 10_000 });
      await page.waitForTimeout(3300);
      await expect(save).toHaveText('Saved to Library');
      await expect(save).toBeDisabled();
      await read('the draft saved');
      const id = await page.evaluate(() => String(JSON.parse(localStorage.getItem('dnd_settlement_saves') || '[]')[0]?.id ?? ''));
      expect(id).toBeTruthy();
      await page.goto(`/settlements/${encodeURIComponent(id)}`);
      await expect(page.locator('aside.lk-dr .lk-dr__actions .lk-act').first()).toBeVisible({ timeout: 30_000 });
      await layHeads(page);
      await page.mouse.move(0, 0);
      const saved = await read('its saved page');
      expect(saved.lines.length, 'positive control: the saved page draws its actions').toBeGreaterThan(2);
      if (given.length) testInfo.annotations.push({ type: 'words give way', description: given.join('; ') });
      console.log(`AT ${width} WORDS GIVE WAY: ${given.length ? given.join('; ') : 'none'}`);
      expect(faults).toEqual([]);
    });
  }
});
