/**
 * THE SIGN-IN POP-UP IS DRAWN IN BOXES (FIXES 5, unit (SG); the owner's word of about 18:16 UTC on 2026-12-19, "Also revert the
 * sign in back to its boxes and regular buttons. That is the only place it's allowed to be geometric"; the twenty-third chair's
 * word of 18:47 UTC). On the desk's pop-up (1440 by 900) and the phone's sheet (390 by 844), on both its tabs: each field and each
 * button draws its box (a line of its own, no patch behind it), and nothing in it or on it draws an ink blot, a grey or a paper
 * edge (the dialog draws its own line and no paper past it; its dark band no torn edge). Outside the pop-up, with it open over
 * Forge, a blot button still wears its patch and the page's paper still runs on past its box; a blot of the family added inside
 * the pop-up later draws its box, by the dialog's own container.
 * The real app through the repository's own browser seam; the pop-up opened by the header's "Sign in" over /forge.
 */
import { test, expect } from '@playwright/test';

const shown = (c) => !!c && !/^rgba\(\d+, \d+, \d+, 0\)$|transparent/.test(c);

async function readPopUp(page) {
  return page.locator('[role="dialog"][aria-labelledby="auth-modal-title"]').evaluate((d) => {
    const patch = (el) => { const b = getComputedStyle(el, '::before'); return b.content !== 'none' && b.content !== 'normal'; };
    const line = (el) => { const s = getComputedStyle(el); return s.borderTopStyle !== 'none' && parseFloat(s.borderTopWidth) > 0 ? s.borderTopColor : null; };
    const fields = [...d.querySelectorAll('input:not([type="checkbox"])')].map((el) => ({ name: el.getAttribute('aria-label') || el.type, line: line(el), patch: patch(el) }));
    // the actions and Close; the two tabs (pressed toggles) are drawn as they were drawn (an underline), and the reveal stands
    // inside its field's box
    const buttons = [...d.querySelectorAll('button:not([aria-pressed])')].filter((el) => !el.closest('.sg-signin-reveal'))
      .map((el) => ({ name: el.textContent.trim(), line: line(el), patch: patch(el), blot: el.classList.contains('sf-blot') }));
    const inside = [...d.querySelectorAll('*')].filter((el) => patch(el) && !getComputedStyle(el, '::before').maskImage.startsWith('none') && getComputedStyle(el, '::before').maskImage !== '').map((el) => el.tagName + '.' + el.className);
    return { dialogLine: line(d), dialogPaper: patch(d), bandPaper: patch(d.firstElementChild), fields, buttons, masked: inside };
  });
}

for (const [width, height] of [[1440, 900], [390, 844]]) {
  test(`at ${width} the sign-in pop-up draws boxes on both tabs, and no blot, grey or paper edge; outside it a blot and a paper as before`, async ({ browser }, testInfo) => {
    test.skip(testInfo.project.name === 'mobile-safari', 'the window is set by the case itself');
    test.setTimeout(120_000);
    const context = await browser.newContext({ viewport: { width, height } });
    const page = await context.newPage();
    await page.goto('/forge');
    const outsideBlot = page.locator('.sg .sf-blot', { hasText: /^Forge a settlement$/ }).first();
    await expect(outsideBlot, 'positive control: Forge\'s main action is drawn').toBeVisible({ timeout: 30_000 });
    await page.getByRole('button', { name: /^Sign in$/ }).first().click();
    const dialog = page.locator('[role="dialog"][aria-labelledby="auth-modal-title"]');
    await expect(dialog).toBeVisible({ timeout: 15_000 });
    await page.waitForTimeout(800); // the late sheet of the blots
    for (const tab of ['Sign in', 'Create account']) {
      await dialog.locator('button[aria-pressed]', { hasText: new RegExp(`^${tab}$`) }).click();
      await page.waitForTimeout(300);
      const got = await readPopUp(page);
      const where = `${tab} @${width}`;
      expect(shown(got.dialogLine), `${where}: the dialog draws its own line (${got.dialogLine})`).toBe(true);
      expect(got.dialogPaper, `${where}: no paper past the dialog`).toBe(false);
      expect(got.bandPaper, `${where}: no torn edge on the band`).toBe(false);
      expect(got.masked, `${where}: nothing inside draws a masked patch (a blot, a grey or a paper edge)`).toEqual([]);
      expect(got.fields.length, `${where}: positive control, the fields are read`).toBeGreaterThanOrEqual(1);
      for (const f of got.fields) expect(shown(f.line), `${where}: the field ${f.name} draws its box (${f.line})`).toBe(true);
      const actions = got.buttons;
      expect(actions.some((b) => b.name === 'Close'), `${where}: positive control, Close is read`).toBe(true);
      expect(actions.length, `${where}: positive control, the actions are read`).toBeGreaterThanOrEqual(2);
      for (const b of actions) {
        expect(b.blot, `${where}: ${b.name} is no blot`).toBe(false);
        expect(shown(b.line), `${where}: ${b.name} draws its box (${b.line})`).toBe(true);
      }
    }
    // by the dialog's own container: a blot of the family added inside it later draws its box and no patch
    const added = await page.evaluate(() => {
      const blot = [...document.querySelectorAll('.sf-blot')].find((el) => !el.closest('[role="dialog"]'));
      const host = document.querySelector('[role="dialog"][aria-labelledby="auth-modal-title"] .sg-signin-modal');
      const copy = blot.cloneNode(true); host.appendChild(copy);
      const b = getComputedStyle(copy, '::before'), c = getComputedStyle(copy);
      const got = { patch: b.content !== 'none' && b.content !== 'normal', line: c.borderTopColor, width: c.borderTopWidth };
      copy.remove();
      return got;
    });
    expect(added.patch, 'a blot added inside the pop-up draws no patch').toBe(false);
    expect(shown(added.line) && parseFloat(added.width) > 0, `a blot added inside the pop-up draws its box (${added.line})`).toBe(true);
    // outside the pop-up, under it: Forge's blot keeps its patch and the page's paper runs on past its box
    const outside = await page.evaluate(() => {
      const blot = [...document.querySelectorAll('.sf-blot')].find((el) => !el.closest('[role="dialog"]'));
      const sheet = [...document.querySelectorAll('.sg')].find((el) => !el.closest('[role="dialog"]') && /gradient/.test(getComputedStyle(el, '::before').maskImage || ''));
      const b = blot && getComputedStyle(blot, '::before');
      return { blot: !!b && b.content !== 'none' && /url/.test(b.maskImage), paper: !!sheet };
    });
    expect(outside.blot, 'outside the pop-up a blot wears its patch').toBe(true);
    expect(outside.paper, 'outside the pop-up the page\'s paper runs on past its box').toBe(true);
    await context.close();
  });
}
