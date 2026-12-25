/**
 * @vitest-environment jsdom
 *
 * tests/components/accountMenuRows.test.jsx: THE PLATE'S MENU, its rows and its keys.
 *
 * The owner's orders (2026-09-16) made the header the owner's arrow painting, which has one
 * blank brass plate and no room for the old cluster of header controls. So the account lives
 * on the plate (components/AccountMenu.jsx) and credits, Upgrade and Admin moved into its
 * menu, which completes the WAI-ARIA menu-button pattern in the same change:
 *   (a) signed out: the plate is one button named "Sign in", on a parchment slip;
 *   (b) signed in: the plate's name is its visible name, then "Account menu" (WCAG 2.5.3; FIXES 2, census row iii-63);
 *   (c) the credits row names the balance ("..., N credits remaining") and opens the account's Subscription section;
 *   (d) Upgrade shows for the free tier only: locked with the launch pill while purchases are
 *       closed (aria-disabled, so the arrow keys still reach it, and a click or Enter does
 *       nothing), live and routing once they open (the launch lock is preserved);
 *   (e) the Developer Admin Panel row shows only for STAFF accounts and routes to admin.
 *       ODQ §934.28 (the owner): "move the developer tab that existed in the previous
 *       header to part of the dropdown under account for developers and admin". The
 *       retired header carried it as a Shield IconButton titled "Developer Admin
 *       Panel"; the row that replaced it read "Admin panel", which is why the owner
 *       could not find the tab they had asked to be moved. The NAME is pinned here so a
 *       rename cannot silently lose it again — and so is the measured fact that NO row
 *       in this menu renders an icon, so nobody re-adds the Shield believing it shows;
 *   (f) keys: Enter, Space or ArrowDown opens and focuses the first row, ArrowUp the last;
 *       the arrows, Home and End move among every row, the locked one included; Escape and
 *       choosing a row return focus to the plate; Tab closes; aria-controls names the open
 *       menu, which the plate labels; rows are out of the Tab order;
 *   (g) the slip: a signed-in name as written (no capitals, no letter-spacing), its type
 *       stepped down to SLIP_FLOOR before any ellipsis, the full name in a title and the
 *       plate's name; "Sign in" is written as printed (CURES LOOK 3, (27)), carries its words as its OWN aria-label,
 *       and on a phone sits inside a 44 x 44 plate while the painted slip stays put
 *       (ODQ §934.26 — the slip's sub-floor type is a registered exception, executed in
 *       tests/components/publicChromeFloor.census.test.js);
 *   (h) the menu stays on the page: at 320 px it shifts right just far enough to clear the
 *       page's left edge, and at 390 and 1440 it stays right-aligned to the plate.
 */
import React from 'react';
import { afterEach, describe, expect, test, vi } from 'vitest';
import.meta.env.VITE_LAUNCH_CONTROLS_SHOWN = 'true'; // the launch-locked controls drawn (lib/launchGate.js :: launchControlsShown; the owner's word of 2026-12-18)
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';

import { layoutArrow, padTarget } from '../../src/components/nav/arrowGeometry.js';
import { AVAILABLE_AT_LAUNCH } from '../../src/components/primitives/AvailableAtLaunchPill.jsx';
import { purchasesOpen } from '../../src/lib/launchGate.js';

const refreshMessages = vi.hoisted(() => vi.fn(async () => []));

vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => false }));
vi.mock('../../src/components/account/OperatorMessagesProvider.jsx', () => ({
  useOperatorMessages: () => ({ unreadCount: 0, refresh: refreshMessages }),
}));

import AccountMenu, { MENU_W, SLIP_FLOOR, menuShift } from '../../src/components/AccountMenu.jsx';

const layout = layoutArrow({ clientWidth: 1440, full: true });

afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
  refreshMessages.mockClear();
});

/** Render the plate for a signed-in account with every callback spied. */
function renderPlate(props = {}) {
  const calls = {
    onAccount: vi.fn(), onMessages: vi.fn(), onManageSubscription: vi.fn(), onUpgrade: vi.fn(), onAdmin: vi.fn(),
  };
  const view = render(
    <AccountMenu layout={layout} isAnon={false} displayName="Alice" creditBalance={7} unreadCount={0} {...calls} {...props} />,
  );
  return { ...view, calls, plate: screen.getByRole('button', { name: /(^|, )Account menu/ }) }; // FIXES 2, census row iii-63 (the twenty-third chair, Z-24 point 7): the spoken name begins with the printed name
}

const rowNames = () => screen.getAllByRole('menuitem').map((row) => row.getAttribute('aria-label') || row.textContent);

describe('(a) and (b) the plate and its names', () => {
  test('signed out: one button named "Sign in", its text on the parchment slip', () => {
    const onSignIn = vi.fn();
    const { container } = render(<AccountMenu layout={layout} isAnon onSignIn={onSignIn} />);
    const signIn = screen.getByRole('button', { name: 'Sign in' });
    expect(signIn.textContent).toBe('Sign in');
    expect(container.querySelectorAll('button').length).toBe(1);
    fireEvent.click(signIn);
    expect(onSignIn).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('menu')).toBeNull();
  });

  test('the anonymous plate carries its OWN name, identical to the painted word (§934.26)', () => {
    // ⛔ THE SLIP IS 10 px ON A PHONE BY REGISTERED EXCEPTION (the painting's geometry;
    // the row and its executed arm live in publicChromeFloor.census.test.js). That makes
    // the control's NAME load-bearing: it was the one ArrowControl in the header deriving
    // its name from a text node, so a slip that was ever hidden or replaced by a mark
    // would have left an anonymous button. The label is the painting's own capitals, so
    // it is IDENTICAL to the visible text and WCAG 2.5.3 (Label in Name) still holds —
    // a lower-cased label would have been a second spelling of the same control.
    render(<AccountMenu layout={layout} isAnon onSignIn={vi.fn()} />);
    const signIn = screen.getByRole('button', { name: 'Sign in' });
    expect(signIn.getAttribute('aria-label')).toBe('Sign in');
    expect(signIn.getAttribute('aria-label')).toBe(signIn.textContent);
  });

  test('on a PHONE the Sign In target is the padded plate, 44 x 44, and the slip does not move', () => {
    // The tap target is the brass, not the parchment: the slip carries pointerEvents:none
    // and the ArrowControl is the plate. `roomy` is what pads it on a phone, so the pin
    // drives BOTH states of that prop on the real compact layout rather than trusting it.
    const phone = layoutArrow({ clientWidth: 375, full: false });
    const { container, unmount } = render(<AccountMenu layout={phone} roomy isAnon onSignIn={vi.fn()} />);
    const box = container.querySelector('[data-sf-arrow-plate]');
    expect(Number.parseFloat(box.style.width), 'the padded plate is under 44px wide').toBeGreaterThanOrEqual(44);
    expect(Number.parseFloat(box.style.height), 'the padded plate is under 44px tall').toBeGreaterThanOrEqual(44);
    expect(Number.parseFloat(box.style.height)).toBe(44);
    // The PAINTED slip keeps the painting's own box inside that target — the control grew,
    // the painting did not.
    // RE-AIMED (CURES LOOK B 3, the plate's words at 12 px, the chair's 18:26 UTC): where "Sign in" does not stand at 12 px the
    // circle stands before the slip, so the slip is found by its own box, not as the control's first child.
    const signInButton = screen.getByRole('button', { name: 'Sign in' });
    const slip = [...signInButton.children].find((c) => c.style.width === `${phone.hits.slip.w}px`);
    expect(slip, 'the painted slip is drawn').toBeTruthy();
    expect(slip.style.width).toBe(`${phone.hits.slip.w}px`);
    expect(slip.style.pointerEvents).toBe('none');
    unmount();

    // …and without the phone flag the plate takes the fine-pointer floor instead, which
    // is what makes the 44 above attributable to `roomy` and not to the geometry.
    const fine = render(<AccountMenu layout={phone} isAnon onSignIn={vi.fn()} />);
    expect(Number.parseFloat(fine.container.querySelector('[data-sf-arrow-plate]').style.height)).toBe(40);
  });

  test('signed in: the plate\'s name contains its visible name, and it declares a menu', () => {
    const { plate } = renderPlate();
    expect(plate.getAttribute('aria-label')).toBe('Alice, Account menu'); // FIXES 2, census row iii-63 (the twenty-third chair, Z-24 point 7): the spoken name begins with the printed name
    expect(plate.getAttribute('aria-label')).toContain(plate.textContent);
    expect(plate.getAttribute('aria-haspopup')).toBe('menu');
    expect(plate.getAttribute('aria-expanded')).toBe('false');
    expect(plate.hasAttribute('aria-controls'), 'nothing to control while closed').toBe(false);
  });

  test('a nameless member reads "Account", and the plate is simply "Account menu"', () => {
    renderPlate({ displayName: null });
    expect(screen.getByRole('button', { name: 'Account menu' }).textContent).toBe('Account');
  });

  test('the slip sits between the plate\'s rivets: its box is the layout\'s slip, inside the plate', () => {
    const { plate } = renderPlate();
    const slip = plate.firstElementChild;
    const { plate: p, slip: s } = layout.hits;
    expect([slip.style.left, slip.style.top, slip.style.width, slip.style.height])
      .toEqual([`${s.x - p.x}px`, `${s.y - p.y}px`, `${s.w}px`, `${s.h}px`]);
    expect(s.x).toBeGreaterThan(p.x);
    expect(s.x + s.w).toBeLessThan(p.x + p.w);
  });
});

describe('(c) the credits row', () => {
  test('names the balance and routes to pricing', () => {
    const { plate, calls } = renderPlate({ creditBalance: 12 });
    fireEvent.click(plate);
    const credits = screen.getByRole('menuitem', { name: 'Plan and credits, 12 credits left' });
    expect(credits.textContent).toContain('12 credits');
    fireEvent.click(credits);
    expect(calls.onManageSubscription).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('menu')).toBeNull();
  });

  // RULED-9 AM6: a balance of one reads "1 credit", in the row and in its name.
  test('a balance of one is singular', () => {
    const { plate } = renderPlate({ creditBalance: 1 });
    fireEvent.click(plate);
    const credits = screen.getByRole('menuitem', { name: 'Plan and credits, 1 credit left' });
    expect(credits.textContent).toContain('1 credit');
    expectAbsentWithAnchor(credits.textContent, '1 credits', '1 credit', 'RULED-9 AM6: the row prints its balance, in the singular');
  });
});

describe('(c) where "Plan and credits" goes', () => {
  test('the site opens the account\'s own section Subscription; "Upgrade" stays with Pricing', async () => {
    const { readFileSync } = await import('node:fs');
    const app = readFileSync('src/App.jsx', 'utf8');
    expect(app).toContain("onManageSubscription: () => navigate('account', { search: '?section=subscription' })");
    expect(app).toContain("onUpgrade: () => setView('pricing')");
  });
});

describe('(d) Upgrade: free tier only, and launch-locked', () => {
  test('closed build: locked, wearing the pill, and a click routes nowhere', () => {
    expect(purchasesOpen(), 'the test env keeps purchases closed').toBe(false);
    const { plate, calls } = renderPlate({ showUpgrade: true, upgradeLocked: !purchasesOpen() });
    fireEvent.click(plate);
    const upgrade = screen.getByRole('menuitem', { name: /Upgrade/ });
    expect(upgrade.getAttribute('aria-disabled')).toBe('true');
    expect(upgrade.disabled, 'aria-disabled, not native disabled, so it stays reachable').toBe(false);
    expect(within(upgrade).getByText(AVAILABLE_AT_LAUNCH)).toBeTruthy();
    // X-39 (the owner, 2026-11-02): a launch-locked control wears the launch skin and is NOT dimmed —
    // the register is its state. The cursor still says it cannot be taken.
    expect(upgrade.getAttribute('data-skin')).toBe('launch');
    expect([upgrade.style.opacity, upgrade.style.cursor]).toEqual(['1', 'not-allowed']);
    fireEvent.click(upgrade);
    expect(calls.onUpgrade).not.toHaveBeenCalled();
    expect(screen.getByRole('menu'), 'a click on the locked row leaves the menu open').toBeTruthy();
  });

  test('open build: live, no pill, and it routes', () => {
    vi.stubEnv('VITE_PURCHASES_OPEN', 'true');
    const { plate, calls } = renderPlate({ showUpgrade: true, upgradeLocked: !purchasesOpen() });
    fireEvent.click(plate);
    const upgrade = screen.getByRole('menuitem', { name: 'Upgrade' });
    expect(upgrade.disabled).toBe(false);
    expect(upgrade.hasAttribute('aria-disabled')).toBe(false);
    expect(upgrade.textContent).toBe('Upgrade');
    fireEvent.click(upgrade);
    expect(calls.onUpgrade).toHaveBeenCalledTimes(1);
  });

  test('no Upgrade row unless the account is free tier (anchored on the credits row)', () => {
    const { plate } = renderPlate({ showUpgrade: false });
    fireEvent.click(plate);
    const names = rowNames();
    expect(names).toEqual(['Account', 'Messages', 'Plan and credits, 7 credits left']); // FIXES 2, census row iii-52 (Z-24 point 7): the spoken name holds the printed balance
  });
});

describe('(e) Developer Admin Panel: staff accounts only', () => {
  const ROW = 'Admin panel';

  test('shows for a staff account, last, under the old tab\'s name, and routes to admin', () => {
    const { plate, calls } = renderPlate({ isElevated: true, displayName: null });
    expect(plate.getAttribute('aria-label')).toBe('Account menu'); // STRICT J 1, row 10: "Account" for both (the chair, 04:17 UTC)
    fireEvent.click(plate);
    expect(rowNames().at(-1)).toBe(ROW);
    fireEvent.click(screen.getByRole('menuitem', { name: ROW }));
    expect(calls.onAdmin).toHaveBeenCalledTimes(1);
  });

  test('NO ROW IN THIS MENU RENDERS AN ICON — the icons-off gate drops all four', () => {
    // ⛔ WHY THIS IS PINNED RATHER THAN FIXED. A §934.28 draft gave the row the
    // retired header tab's Shield so it would "match its siblings". It would
    // have matched them in SOURCE and in nothing a reader sees: primitives/
    // IconsContext.js suppresses lucide everywhere outside the Realm map, and
    // Button drops its `icon` prop when the gate is off — and this menu renders
    // in the header, outside the map's Provider. So the three icons the menu
    // already passes (Settings, CreditCard, MessageSquare) reach the DOM no more
    // than a fourth would have. Measured here so the next author who reaches for
    // a glyph reads the measurement instead of repeating the draft.
    const { plate } = renderPlate({ isElevated: true });
    fireEvent.click(plate);
    const rows = screen.getAllByRole('menuitem');
    expect(rows.length, 'presence control: the staff menu rendered its rows').toBe(4);
    for (const row of rows) {
      expect(
        row.querySelector('svg'),
        `${row.textContent} rendered a glyph — has the icons-off gate moved?`,
      ).toBeNull();
    }
  });

  test('NEGATIVE CONTROL: a member account has no Developer row', () => {
    const { plate } = renderPlate({ isElevated: false });
    fireEvent.click(plate);
    const names = rowNames();
    expect(names.length, 'presence control: the menu rendered its rows').toBe(3);
    // Anchored: 'Account' travels the same render path, so the exclusion cannot
    // pass merely because the menu failed to render at all.
    expectAbsentWithAnchor(names, ROW, 'Account', 'the signed-in member menu');
  });
});

describe('(f) the menu-button keys', () => {
  test('ArrowDown on the plate opens the menu and focuses the first row; aria-controls names it', () => {
    const { plate } = renderPlate({ showUpgrade: true, upgradeLocked: true, isElevated: true });
    plate.focus();
    fireEvent.keyDown(plate, { key: 'ArrowDown' });
    const menu = screen.getByRole('menu');
    expect(plate.getAttribute('aria-expanded')).toBe('true');
    expect(plate.getAttribute('aria-controls')).toBe(menu.id);
    expect(document.getElementById(plate.getAttribute('aria-controls'))).toBe(menu);
    expect(menu.getAttribute('aria-labelledby')).toBe(plate.id);
    expect(document.activeElement).toBe(screen.getByRole('menuitem', { name: 'Account' }));
    for (const row of screen.getAllByRole('menuitem')) expect(row.getAttribute('tabindex')).toBe('-1');
  });

  test('Enter and Space open too; ArrowUp opens on the last enabled row', () => {
    const { plate } = renderPlate({ isElevated: true });
    fireEvent.keyDown(plate, { key: 'Enter' });
    expect(document.activeElement.textContent).toBe('Account');
    fireEvent.keyDown(document.activeElement, { key: 'Escape' });
    fireEvent.keyDown(plate, { key: ' ' });
    expect(document.activeElement.textContent).toBe('Account');
    fireEvent.keyDown(document.activeElement, { key: 'Escape' });
    fireEvent.keyDown(plate, { key: 'ArrowUp' });
    expect(document.activeElement.textContent).toBe('Admin panel');
  });

  test('arrows wrap, Home and End jump, and the locked Upgrade row is a stop that says it is locked', () => {
    const { plate } = renderPlate({ showUpgrade: true, upgradeLocked: true, isElevated: true });
    fireEvent.keyDown(plate, { key: 'ArrowDown' });
    const focused = () => document.activeElement.getAttribute('aria-label') || document.activeElement.textContent;
    const menu = screen.getByRole('menu');
    fireEvent.keyDown(menu, { key: 'End' });
    expect(focused()).toBe('Admin panel');
    fireEvent.keyDown(menu, { key: 'ArrowUp' });
    // The locked Upgrade row is discoverable (WAI-ARIA APG): focus lands on it and it reads
    // its pill, and Enter on it does nothing.
    expect(focused()).toBe(`Upgrade${AVAILABLE_AT_LAUNCH}`);
    expect(document.activeElement.getAttribute('aria-disabled')).toBe('true');
    fireEvent.keyDown(menu, { key: 'ArrowUp' });
    expect(focused()).toBe('Plan and credits, 7 credits left'); // FIXES 2, census row iii-52 (Z-24 point 7): the spoken name holds the printed balance
    fireEvent.keyDown(menu, { key: 'ArrowDown' });
    fireEvent.keyDown(menu, { key: 'ArrowDown' });
    expect(focused()).toBe('Admin panel');
    fireEvent.keyDown(menu, { key: 'ArrowDown' });
    expect(focused(), 'ArrowDown wraps to the first row').toBe('Account');
    fireEvent.keyDown(menu, { key: 'ArrowUp' });
    expect(focused(), 'ArrowUp wraps to the last row').toBe('Admin panel');
    fireEvent.keyDown(menu, { key: 'Home' });
    expect(focused()).toBe('Account');
  });

  test('Escape closes and returns focus to the plate', () => {
    const { plate } = renderPlate();
    fireEvent.keyDown(plate, { key: 'ArrowDown' });
    expect(document.activeElement.getAttribute('role')).toBe('menuitem');
    fireEvent.keyDown(document.activeElement, { key: 'Escape' });
    expect(screen.queryByRole('menu')).toBeNull();
    expect(document.activeElement).toBe(plate);
  });

  test('choosing a row closes the menu, returns focus to the plate, then acts', () => {
    const { plate, calls } = renderPlate();
    fireEvent.keyDown(plate, { key: 'ArrowDown' });
    fireEvent.click(document.activeElement);
    expect(calls.onAccount).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('menu')).toBeNull();
    expect(document.activeElement).toBe(plate);
  });

  test('Tab closes the menu and hands focus back to the plate for the browser to move on', () => {
    const { plate } = renderPlate();
    fireEvent.keyDown(plate, { key: 'ArrowDown' });
    fireEvent.keyDown(screen.getByRole('menu'), { key: 'Tab' });
    expect(screen.queryByRole('menu')).toBeNull();
    expect(document.activeElement).toBe(plate);
    expect(plate.getAttribute('aria-expanded')).toBe('false');
  });

  test('a mouse click toggles the menu and refreshes messages once per opening', () => {
    const { plate } = renderPlate();
    fireEvent.click(plate);
    expect(screen.getByRole('menu')).toBeTruthy();
    expect(refreshMessages).toHaveBeenCalledTimes(1);
    fireEvent.click(plate);
    expect(screen.queryByRole('menu')).toBeNull();
  });
});

describe('(g) the slip shows the signed-in name, readable', () => {
  /**
   * jsdom has no layout, so give the name a width that follows its own font size (about 0.55
   * of the size per character, the house sans's measured average) against the slip's width.
   */
  function fakeLayout(slipContent) {
    const text = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'scrollWidth');
    const client = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'clientWidth');
    Object.defineProperty(HTMLElement.prototype, 'scrollWidth', {
      configurable: true,
      get() { return this.title ? Math.ceil(this.textContent.length * 0.55 * parseFloat(this.style.fontSize)) : 0; },
    });
    Object.defineProperty(HTMLElement.prototype, 'clientWidth', {
      configurable: true,
      get() { return this.title ? Math.min(slipContent, this.scrollWidth) : 0; },
    });
    return () => {
      if (text) Object.defineProperty(HTMLElement.prototype, 'scrollWidth', text); else delete HTMLElement.prototype.scrollWidth;
      if (client) Object.defineProperty(HTMLElement.prototype, 'clientWidth', client); else delete HTMLElement.prototype.clientWidth;
    };
  }
  const nameSpan = (plate) => plate.querySelector('[title]');

  test('a name is shown as written: no capitals, no letter-spacing, with its full text in a title and the plate\'s name', () => {
    const { plate } = renderPlate({ displayName: 'Aldric Thornby' });
    const name = nameSpan(plate);
    expect(name.textContent).toBe('Aldric Thornby');
    expect(name.title).toBe('Aldric Thornby');
    expect([name.style.textTransform, name.style.letterSpacing]).toEqual(['none', 'normal']);
    expect(plate.getAttribute('aria-label')).toBe('Aldric Thornby, Account menu'); // FIXES 2, census row iii-63 (the twenty-third chair, Z-24 point 7): the spoken name begins with the printed name
    // Signed out is written as it is printed, no capitals (CURES LOOK 3, unit (27); the chair's words of 10:18 UTC on 2026-12-16).
    cleanup();
    render(<AccountMenu layout={layout} isAnon onSignIn={() => {}} />);
    const signIn = screen.getByRole('button', { name: 'Sign in' }).firstElementChild;
    expect(signIn.style.textTransform).toBe('none');
    expect(signIn.textContent).toBe('Sign in');
  });

  // RE-AIMED (CURES LOOK B 3; the chair's order of 18:08 UTC and his ruling of 18:26 UTC, on the owner's sight of the drawing):
  // the plate's words never stand under 12 px. A name that stands whole at 12 px in the slip is shown at 12 px; one that does not
  // (measured) gives its place to the member's circle, the name kept in the plate's spoken name. It was: the name stepped down to
  // 9 px, then to the 8 px floor with an ellipsis.
  test('a name that fits the slip at 12 px is shown at 12 px; one that does not gives its place to the member\'s circle; never under 12 px', () => {
    const phone = layoutArrow({ clientWidth: 390, full: false });
    const restore = fakeLayout(41);
    try {
      // 8 letters: 8 x 0.55 x 12 = 53 px at 12 px, over 41: the circle, the name hidden, the spoken name whole.
      const eight = renderPlate({ layout: phone, displayName: 'Wanderer' });
      expect(eight.container.querySelector('[data-sf-plate-circle]'), 'the member\'s circle').toBeTruthy();
      expect(nameSpan(eight.plate).style.fontSize).toBe('12px');
      expect(nameSpan(eight.plate).parentElement.style.visibility).toBe('hidden');
      expect(eight.plate.getAttribute('aria-label')).toBe('Wanderer, Account menu'); // FIXES 2, census row iii-63 (the twenty-third chair, Z-24 point 7): the spoken name begins with the printed name
      cleanup();
      // 5 letters: 33 px at 12 px, under 41: the name at 12 px, no circle.
      const five = renderPlate({ layout: phone, displayName: 'Aldra' });
      expect(nameSpan(five.plate).style.fontSize).toBe('12px');
      expect(five.container.querySelector('[data-sf-plate-circle]')).toBeNull();
      cleanup();
      // 14 letters: the circle, never an ellipsis under the floor.
      const fourteen = renderPlate({ layout: phone, displayName: 'Aldric Thornby' });
      expect(fourteen.container.querySelector('[data-sf-plate-circle]')).toBeTruthy();
      expect(parseFloat(nameSpan(fourteen.plate).style.fontSize)).toBeGreaterThanOrEqual(12);
      expect(SLIP_FLOOR).toBe(8);
    } finally {
      restore();
    }
  });
});

describe('(h) the menu stays on the page', () => {
  test('at 320 px it shifts right just far enough to keep MENU_W clear of the left edge; at 390 and 1440 it is right-aligned to the plate', () => {
    for (const [cw, full, wantShift] of [[320, false, true], [390, false, false], [1440, true, false]]) {
      const l = layoutArrow({ clientWidth: cw, full });
      const plateBox = full ? l.hits.plate : padTarget(l.hits.plate, 44, l.width);
      const right = plateBox.x + plateBox.w;
      const shift = menuShift(right, l.width);
      expect(shift > 0, `${cw} px shifts`).toBe(wantShift);
      // The menu's left edge (MENU_W wide at most) is at least 8 px inside the page, and its
      // right edge never passes the page's right edge less 8 px.
      expect(right + shift - MENU_W, `${cw} px left edge`).toBeGreaterThanOrEqual(8 - 1e-9);
      expect(right + shift, `${cw} px right edge`).toBeLessThanOrEqual(cw - 8 + 1e-9);
      const view = renderPlate({ layout: l, roomy: !full });
      fireEvent.click(view.plate);
      const menu = screen.getByRole('menu');
      expect(menu.style.right).toBe(`${-shift}px`);
      expect(menu.style.maxWidth).toBe(`${cw - 16}px`);
      cleanup();
    }
  });
});
