/** @vitest-environment jsdom */
/**
 * tests/design/signinSheet.test.jsx: THE SIGN IN PAGE STANDS ON THE GRAMMAR'S SHEET (SITE-PAGE SIGNIN 2, letter (a);
 * the seventeenth chair's plate for the sign-in family, ruled 2026-12-08).
 *
 * What a visitor is promised on /signin, held by rendering the page:
 *   1. the page's root is the grammar's (`.sg`), its sheet the reading sheet (`sg-sheet sg-sheet--reading`);
 *   2. the plate carries NO band, card, corner, shadow, gradient or inline size: no element of the page's own sets a
 *      font size, a background, a box border, a left stripe, a rounded corner, a shadow or a gradient in its style
 *      attribute. A control drawn by the house's shared Button and IconButton primitives keeps that primitive's own
 *      drawing (its size and fill are the primitive's, used as it is), and is held only to no corner, no shadow and no
 *      gradient. The password field's reveal button (IconButton, whose drawing takes no caller style) is left out and
 *      named in STATE.
 *
 * Each arm runs on a control first (a hand-built plate with the very thing the arm forbids), so a broken reader cannot
 * pass vacuously. Red at the base (the page stood in AuthPageShell: a dark gradient band in a bordered card), green
 * at the tip.
 */
import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, cleanup, fireEvent, act } from '@testing-library/react';

vi.mock('../../src/hooks/useRoute.js', () => ({ navigate: vi.fn(), navigatePath: vi.fn() }));

import SetNewPasswordPage from '../../src/components/auth/SetNewPasswordPage.jsx';
import VerifyEmailPage from '../../src/components/auth/VerifyEmailPage.jsx';
import ConfirmEmailPage from '../../src/components/auth/ConfirmEmailPage.jsx';
import AuthModal from '../../src/components/AuthModal.jsx';
import { useStore } from '../../src/store/index.js';
import { REFUSAL_REASONS, refusalOf } from '../../src/lib/refusalReasons.js';
import { refusalCopy } from '../../src/components/primitives/RefusalNotice.jsx';

afterEach(cleanup);

/** Every breach of the plate under `root`, as "<tag>: <what>" lines. */
export function plateBreaches(root) {
  const out = [];
  const drawnByPrimitive = (el) => !!el.closest('button');
  for (const el of root.querySelectorAll('*')) {
    // The password field's reveal button is the house IconButton used as it is (its drawing takes no `style` from a
    // caller); its 4 px corner is named for the owner in the lane's STATE, not held here.
    if (el.closest('.sg-signin-reveal')) continue;
    const s = el.style;
    const tag = el.tagName.toLowerCase();
    const radius = s.borderRadius;
    if (radius && !/^0(px)?( 0(px)?)*$/.test(radius.trim())) out.push(`${tag}: corner ${radius}`);
    if (s.boxShadow && s.boxShadow !== 'none') out.push(`${tag}: shadow ${s.boxShadow}`);
    const bg = `${s.background} ${s.backgroundImage}`;
    if (/gradient/i.test(bg)) out.push(`${tag}: gradient`);
    if (drawnByPrimitive(el)) continue;
    if (s.fontSize) out.push(`${tag}: inline size ${s.fontSize}`);
    if ((s.background && s.background !== 'transparent') || (s.backgroundColor && s.backgroundColor !== 'transparent')) out.push(`${tag}: band or card fill`);
    if (s.border && !/^(none|0)/.test(s.border)) out.push(`${tag}: card border ${s.border}`);
    if (!s.border && s.borderLeft && !/^(none|0)/.test(s.borderLeft)) out.push(`${tag}: left stripe ${s.borderLeft}`);
  }
  return out;
}

describe('the sign-in plate reader (controls first)', () => {
  it('names a band, a card, a corner, a shadow, a gradient and an inline size in a hand-built plate', () => {
    // Built from markup, so each forbidden drawing is written once, literally, as a page would carry it.
    const container = document.createElement('div');
    container.innerHTML = [
      '<div style="background: linear-gradient(to right, rgb(17, 17, 17), rgb(0, 0, 0))">band</div>',
      '<div style="border: 1px solid rgb(204, 204, 204); background-color: rgb(255, 255, 255)">card</div>',
      '<p style="font-size: 13px">sized</p>',
      '<div style="border-left: 3px solid red">stripe</div>',
      '<button type="button" style="border-radius: 4px; box-shadow: 0 1px 2px black">pressed</button>',
    ].join('');
    const found = plateBreaches(container).join('\n');
    expect(found).toMatch(/gradient/);
    expect(found).toMatch(/card border/);
    expect(found).toMatch(/band or card fill/);
    expect(found).toMatch(/inline size 13px/);
    expect(found).toMatch(/left stripe/);
    expect(found).toMatch(/button: corner 4px/);
    expect(found).toMatch(/button: shadow/);
  });

  it('finds nothing in a plain plate (the clean control)', () => {
    const { container } = render(<div className="sg"><p>plain</p><button type="button" style={{ borderRadius: 0 }}>go</button></div>);
    expect(plateBreaches(container)).toEqual([]);
  });
});

// THE THREE PAGES /signin, /register AND /reset-password LEFT ON 2026-12-11 (SITE-PAGE SIGNIN 14, P6; the owner's pick
// of 2026-12-09: the three addresses open the pop-up over the landing since SIGNIN 12's step 3). Their arms here retire
// with them: the plate of each form is held in the pop-up's describe below (sign in, create account, and forgot
// password's email step, question and close), and each form's heading by the pop-up's own band.

// /set-new-password (SITE-PAGE SIGNIN 5, 2026-12-08). This test's build has no sign-in service, so the page opens on its
// form ('ready'), as it does after a reset link; the success notice is reached by stubbing the store's password update
// (no account, no service). The phase with no reset link ('no-session') is what a configured build shows, and is read in
// the browser by the lane's tools.
describe('/set-new-password stands on the grammar, its form and its notice (red before its rebuild, green after)', () => {
  it("the page's root is the grammar's `.sg`, its sheet the reading sheet, no line under the title (S14)", () => {
    const { container } = render(<SetNewPasswordPage />);
    const root = container.firstElementChild;
    expect(root, 'the page rendered nothing').toBeTruthy();
    expect(root.classList.contains('sg'), `root is <${root.tagName.toLowerCase()} class="${root.className}">`).toBe(true);
    const sheet = root.querySelector('.sg-sheet');
    expect(sheet && sheet.classList.contains('sg-sheet--reading'), 'no reading sheet under the root').toBe(true);
    expect(sheet.querySelector('h1')?.textContent).toBe('Set a new password');
    expect(sheet.querySelector('.sg-head .sg-deck')).toBeNull(); // anchored: the h1 above is read from the same head
  });

  it('the plate carries no band, card, corner, shadow, gradient or inline size: the form, then the notice', async () => {
    const saved = useStore.getState().authUpdatePassword;
    useStore.setState({ authUpdatePassword: vi.fn(async () => {}) });
    try {
      const { container } = render(<SetNewPasswordPage />);
      // Anchor: the form drew its two password fields and its gold action.
      const fields = container.querySelectorAll('input[type="password"]');
      expect(fields.length).toBe(2);
      const submit = [...container.querySelectorAll('button')].find((b) => b.textContent === 'Set password');
      expect(submit).toBeTruthy();
      expect(plateBreaches(container)).toEqual([]);

      fireEvent.change(fields[0], { target: { value: 'abcdefgh' } });
      fireEvent.change(fields[1], { target: { value: 'abcdefgh' } });
      await act(async () => { fireEvent.click(submit); });
      // Anchor: the notice of success.
      expect(container.textContent).toContain('Password set.');
      expect(plateBreaches(container)).toEqual([]);
    } finally {
      useStore.setState({ authUpdatePassword: saved });
    }
  });
});

describe('/verify-email stands on the grammar, each phase (red before its rebuild, green after)', () => {
  const PHASES = [
    // [the phase, the auth state that draws it, the words that anchor it]
    ['confirming', { loading: true, tier: 'anon', user: null }, 'Confirming your email…'],
    ['confirmed', { loading: false, tier: 'free', user: { id: 'u1', email: 'gm@example.test' } }, 'You are signed in.'],
    ['expired', { loading: false, tier: 'anon', user: null }, 'This link did not confirm your email. It may have expired or already been used. Press “Sign in”, then “Email me a sign-in link”.'],
  ];
  const at = (auth) => useStore.setState((s) => ({ auth: { ...s.auth, ...auth } }));

  it("the page's root is the grammar's `.sg`, its sheet the reading sheet, its title the h1", () => {
    const saved = useStore.getState().auth;
    try {
      at(PHASES[2][1]);
      const { container } = render(<VerifyEmailPage />);
      const root = container.firstElementChild;
      expect(root, 'the page rendered nothing').toBeTruthy();
      expect(root.classList.contains('sg'), `root is <${root.tagName.toLowerCase()} class="${root.className}">`).toBe(true);
      const sheet = root.querySelector('.sg-sheet');
      expect(sheet && sheet.classList.contains('sg-sheet--reading'), 'no reading sheet under the root').toBe(true);
      expect(sheet.querySelector('h1')?.textContent).toBe('Confirm your email');
    } finally {
      useStore.setState({ auth: saved });
    }
  });

  it('the plate carries no band, card, corner, shadow, gradient or inline size: confirming, confirmed, expired', () => {
    const saved = useStore.getState().auth;
    try {
      for (const [phase, auth, words] of PHASES) {
        at(auth);
        const { container, unmount } = render(<VerifyEmailPage />);
        // Anchor: the phase drew its own line.
        expect(container.textContent, phase).toContain(words);
        expect(plateBreaches(container), phase).toEqual([]);
        unmount();
      }
    } finally {
      useStore.setState({ auth: saved });
    }
  });
});

describe('/confirm-email stands on the grammar, each phase (red before its rebuild, green after)', () => {
  const PHASES = [
    // [the phase, the auth state that draws it, its h1, the words that anchor it]
    ['confirming', { loading: true, tier: 'anon', user: null }, 'Confirm your email', 'Confirming your email…'],
    ['confirmed', { loading: false, tier: 'free', user: { id: 'u1', email: 'gm@example.test' } }, 'Email confirmed',
      'You are signed in.'],
    ['failed', { loading: false, tier: 'anon', user: null }, 'Confirm your email', 'This link did not confirm your email. It may have expired or already been used. Press “Sign in”, then “Email me a sign-in link”.'],
  ];
  const at = (auth) => useStore.setState((s) => ({ auth: { ...s.auth, ...auth } }));

  it("the page's root is the grammar's `.sg`, its sheet the reading sheet, the phase's title the h1", () => {
    const saved = useStore.getState().auth;
    try {
      for (const [phase, auth, title] of PHASES) {
        at(auth);
        const { container, unmount } = render(<ConfirmEmailPage />);
        const root = container.firstElementChild;
        expect(root, `${phase}: the page rendered nothing`).toBeTruthy();
        expect(root.classList.contains('sg'), `${phase}: root is <${root.tagName.toLowerCase()} class="${root.className}">`).toBe(true);
        const sheet = root.querySelector('.sg-sheet');
        expect(sheet && sheet.classList.contains('sg-sheet--reading'), `${phase}: no reading sheet under the root`).toBe(true);
        expect(sheet.querySelector('h1')?.textContent, phase).toBe(title);
        unmount();
      }
    } finally {
      useStore.setState({ auth: saved });
    }
  });

  it('the plate carries no band, card, corner, shadow, gradient or inline size: confirming, confirmed, failed', () => {
    const saved = useStore.getState().auth;
    try {
      for (const [phase, auth, , words] of PHASES) {
        at(auth);
        const { container, unmount } = render(<ConfirmEmailPage />);
        // Anchor: the phase drew its own line.
        expect(container.textContent, phase).toContain(words);
        expect(plateBreaches(container), phase).toEqual([]);
        unmount();
      }
    } finally {
      useStore.setState({ auth: saved });
    }
  });
});

// THE POP-UP (SITE-PAGE SIGNIN 7, 2026-12-09): the sign-in dialog the shell opens over a page. Its frame is the dialog's
// and does not move (the chair's ruling: its dark band with the title, its close control, its width, its key guard); the
// panel inside stands in a `.sg` wrapper of its own (the lane's rule zeroes the root's page padding there) and draws the
// sheet's controls. The "Sign In" / "Create Account" tabs are the dialog's own (no device of the grammar draws them;
// SIGNIN 2's proposal keeps them the dialog's) and are read apart: kept exactly as drawn today, not held to the plate.
// Red at SIGNIN 6's tip `1e024e67a` (the panel drew authUI's controls straight into the dialog's body), green after.
describe('the sign-in pop-up: its frame the dialog\'s, its panel on the grammar (red before its rebuild, green after)', () => {
  /** The panel's wrapper and its plate with the dialog's tabs row taken out (they are the dialog's, read apart). */
  const panelOf = (dialog) => {
    const wrapper = dialog.querySelector('.sg');
    const plate = wrapper ? wrapper.cloneNode(true) : null;
    plate?.querySelector('button[aria-pressed]')?.parentElement?.remove();
    return { wrapper, plate };
  };

  it("the frame stays the dialog's: the band with its title and the close control, the width; the panel in a `.sg` wrapper", () => {
    const { getByRole } = render(<AuthModal onClose={() => {}} />);
    const dialog = getByRole('dialog');
    expect(dialog.style.maxWidth).toBe('420px');
    const title = dialog.querySelector('#auth-modal-title');
    expect(title?.textContent).toBe('Sign in');
    expect(/gradient/.test(title.parentElement.style.background), 'the band is not the dialog\'s').toBe(true);
    expect(title.parentElement.querySelector('button[aria-label="Close"]')).toBeTruthy();
    const { wrapper } = panelOf(dialog);
    expect(wrapper, 'no `.sg` wrapper in the dialog').toBeTruthy();
    expect(wrapper.classList.contains('sg-signin-modal'), `wrapper is class="${wrapper.className}"`).toBe(true);
    expect(wrapper.contains(title), 'the band moved inside the panel').toBe(false);
    // the tabs are still the dialog's own, drawn as today
    expect(wrapper.querySelector('button[aria-pressed="true"]')?.textContent).toBe('Sign in');
  });

  // SITE-PAGE SIGNIN 10, step 1 (the measure's plan, unit F): the bound at every width. On a short desk window the
  // unbounded dialog hid its lowest controls (measured: 10 of 12 reachable at 1440 x 600). Red before step 1.
  it('a desk-width pop-up is bounded to the window and its body scrolls, as on a phone', () => {
    const { getByRole } = render(<AuthModal onClose={() => {}} isMobile={false} />);
    const dialog = getByRole('dialog');
    expect(dialog.style.maxHeight, 'the dialog carries no bound at a desk').toBe('90dvh');
    expect(dialog.style.flexDirection).toBe('column');
    const body = dialog.children[1];
    expect(body.querySelector('.sg-signin-modal'), 'the second child is the body holding the panel').toBeTruthy();
    expect(body.style.overflowY, 'the body does not scroll at a desk').toBe('auto');
    expect(body.style.minHeight).toBe('0px');
  });

  // SITE-PAGE SIGNIN 11, step 2 (the measure's plan, unit F): the pop-up takes its state, its success and its notice, so
  // the three addresses can open it in place of their pages (step 3). Red before step 2 (the props were ignored).
  it('opened in create account or forgot password, it shows that form under that heading', () => {
    const first = render(<AuthModal onClose={() => {}} initialMode="signup" />);
    let dialog = first.getByRole('dialog');
    const press = (name) => [...dialog.querySelectorAll('button')].find((b) => b.textContent === name && !b.hasAttribute('aria-pressed')); // an action, not a tab (the tabs read in sentence case too)
    expect(dialog.querySelectorAll('input[type="password"]').length, 'create account draws two password fields').toBe(2);
    expect(press('Create account'), 'create account draws its gold action').toBeTruthy();
    expect(dialog.querySelector('#auth-modal-title')?.textContent).toBe('Create account');
    cleanup();
    dialog = render(<AuthModal onClose={() => {}} initialMode="reset" />).getByRole('dialog');
    expect(press('Continue'), 'forgot password draws its first step').toBeTruthy();
    expect(dialog.querySelector('#auth-modal-title')?.textContent).toBe('Reset password');
  });

  it('a notice (a guarded page sent the visitor) prints its line above the form; none prints nothing', () => {
    const notice = refusalOf(REFUSAL_REASONS.AUTH_REQUIRED, { page: 'Account' });
    const want = refusalCopy(notice.reason, notice.vars);
    let dialog = render(<AuthModal onClose={() => {}} notice={notice} />).getByRole('dialog');
    const line = dialog.querySelector('.sg-signin-refusal');
    expect(line, 'the notice did not print').toBeTruthy();
    expect(line.textContent).toBe(`${want.rubric}${want.body}`);
    expect(line.compareDocumentPosition(dialog.querySelector('input[type="email"]')) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    cleanup();
    dialog = render(<AuthModal onClose={() => {}} />).getByRole('dialog');
    expect(dialog.querySelectorAll('.sg-signin-refusal').length).toBe(0);
  });

  it('a sign-in made in it calls its onAuthed (not its onClose) when one is given', async () => {
    const authSignIn = vi.fn(async () => {});
    const before = useStore.getState().authSignIn;
    useStore.setState({ authSignIn });
    try {
      const onClose = vi.fn(); const onAuthed = vi.fn();
      const dialog = render(<AuthModal onClose={onClose} onAuthed={onAuthed} />).getByRole('dialog');
      fireEvent.change(dialog.querySelector('input[type="email"]'), { target: { value: 'nobody@example.invalid' } });
      fireEvent.change(dialog.querySelector('input[type="password"]'), { target: { value: 'made-up' } });
      await act(async () => { fireEvent.click([...dialog.querySelectorAll('button')].find((b) => b.textContent === 'Sign in' && !b.hasAttribute('aria-pressed'))); });
      expect(authSignIn).toHaveBeenCalledTimes(1);
      expect(onAuthed).toHaveBeenCalledTimes(1);
      expect(onClose).toHaveBeenCalledTimes(0);
    } finally { useStore.setState({ authSignIn: before }); }
  });

  it('the panel carries no band, card, corner, shadow, gradient or inline size: sign in, create account, reset', () => {
    const { getByRole } = render(<AuthModal onClose={() => {}} />);
    const dialog = getByRole('dialog');
    const press = (name) => [...dialog.querySelectorAll('button')].find((b) => b.textContent === name && !b.hasAttribute('aria-pressed')); const tab = (name) => [...dialog.querySelectorAll('button[aria-pressed]')].find((b) => b.textContent === name);
    // Anchor: the sign-in form drew its email field and the gold action.
    expect(dialog.querySelector('input[type="email"]')).toBeTruthy();
    expect(press('Sign in')).toBeTruthy();
    expect(panelOf(dialog).plate, 'no `.sg` wrapper in the dialog').toBeTruthy();
    expect(plateBreaches(panelOf(dialog).plate)).toEqual([]);

    fireEvent.click(tab('Create account'));
    // Anchor: the sign-up form drew two password fields and its gold action.
    expect(dialog.querySelectorAll('input[type="password"]').length).toBe(2);
    expect(press('Create account')).toBeTruthy();
    expect(plateBreaches(panelOf(dialog).plate)).toEqual([]);

    fireEvent.click(tab('Sign in'));
    fireEvent.click(press('Reset password'));
    // Anchor: the reset flow's email step drew its field and its action.
    expect(dialog.querySelector('input[type="email"]')).toBeTruthy();
    expect(press('Continue')).toBeTruthy();
    expect(plateBreaches(panelOf(dialog).plate)).toEqual([]);
  });

  // SITE-PAGE SIGNIN 14, P6: forgot password's later phases, held on the /reset-password page until it left, read in the
  // pop-up opened in forgot password. The recovery service's two answers are stubbed on the store (the chair's ruling (B)
  // to SIGNIN 5): no account and no service is touched.
  it('forgot password in it carries no band, card, corner, shadow, gradient or inline size: the email phase, the question, the close', async () => {
    const saved = useStore.getState();
    useStore.setState({
      authRecoveryLookup: vi.fn(async () => ({ exists: true, slot: 1, questionId: 'first_street' })),
      authRecoveryVerify: vi.fn(async () => ({ ok: true })),
    });
    try {
      const dialog = render(<AuthModal onClose={() => {}} initialMode="reset" />).getByRole('dialog');
      const press = (name) => [...dialog.querySelectorAll('button')].find((b) => b.textContent === name);
      // Anchor: the email phase drew its field and its gold action.
      expect(dialog.querySelector('input[type="email"]')).toBeTruthy();
      expect(press('Continue')).toBeTruthy();
      expect(plateBreaches(panelOf(dialog).plate)).toEqual([]);

      fireEvent.change(dialog.querySelector('input[type="email"]'), { target: { value: 'nobody@example.invalid' } });
      await act(async () => { fireEvent.click(press('Continue')); });
      // Anchor: the question phase drew the question, the answer field and its action.
      expect(dialog.textContent).toContain('What was the name of the first street you lived on?');
      const answer = dialog.querySelector('input[type="text"]');
      expect(answer).toBeTruthy();
      expect(plateBreaches(panelOf(dialog).plate)).toEqual([]);

      expect(press('Check answer')).toBeTruthy();
      fireEvent.change(answer, { target: { value: 'x' } });
      await act(async () => { fireEvent.click(press('Check answer')); });
      // Anchor: the close drew its notice.
      expect(dialog.querySelector('.sg-signin-modal [role="status"]')).toBeTruthy();
      expect(plateBreaches(panelOf(dialog).plate)).toEqual([]);
    } finally {
      useStore.setState({ authRecoveryLookup: saved.authRecoveryLookup, authRecoveryVerify: saved.authRecoveryVerify });
    }
  });
});

// THE ACTIONS AT THE GRAMMAR'S FLOOR (SITE-PAGE SIGNIN 8, unit (2), 2026-12-09): no label of the family's actions under
// 14 px at a desk. Measured in a browser on every state of the family (the lane's tools/states.mjs): the only text under
// 14 px left was an action's label, the house Button at its `lg` size (13 px); the grammar's own action is 14 px. This
// test's window is a desk's, so the Button's size here is the desk's. Red at 2647d068d (13px on every action), green
// once the family's three action twins pass the grammar's 14 px.
/** Every action of `root` (a button, the password field's reveal excepted) whose label is drawn under 14 px. */
export function smallActions(root) {
  const out = [];
  for (const b of root.querySelectorAll('button')) {
    if (b.closest('.sg-signin-reveal')) continue;
    for (const el of [b, ...b.querySelectorAll('*')]) {
      const px = parseFloat(el.style.fontSize);
      if (px < 14) out.push(`"${b.textContent.trim()}": ${el.style.fontSize}`);
    }
  }
  return out;
}

describe("the family's actions at the grammar's floor of 14 px (red before SIGNIN 8's cure, green after)", () => {
  it('names a label under 14 px in a hand-built plate, and passes one at 14 (the controls)', () => {
    const planted = document.createElement('div');
    planted.innerHTML = '<button type="button" style="font-size: 13px">small</button><button type="button" style="font-size: 14px">floor</button>';
    expect(smallActions(planted)).toEqual(['"small": 13px']);
  });

  const actionsOf = (container) => [...container.querySelectorAll('button')].filter((b) => !b.closest('.sg-signin-reveal'));

  // The tabs row is the dialog's, read apart (ruling (a)).
  const popUpPlate = (dialog) => {
    const plate = dialog.querySelector('.sg-signin-modal').cloneNode(true);
    plate.querySelector('button[aria-pressed]')?.parentElement?.remove();
    return plate;
  };

  // Since SITE-PAGE SIGNIN 14's P6 the forms of /signin and /register are read in the pop-up alone (the pages left).
  it('the pop-up in sign in and in create account: every action at 14 px or more', () => {
    for (const [mode, anchor] of [['signin', 'Sign in'], ['signup', 'Create account']]) {
      const { getByRole, unmount } = render(<AuthModal onClose={() => {}} initialMode={mode} />);
      const dialog = getByRole('dialog');
      expect(actionsOf(dialog.querySelector('.sg-signin-modal')).some((b) => b.textContent === anchor && !b.hasAttribute('aria-pressed')), `the pop-up, ${mode}`).toBe(true);
      expect(smallActions(popUpPlate(dialog)), `the pop-up, ${mode}`).toEqual([]);
      unmount();
    }
  });

  it("Forgot password's email step, question and sent notice (in the pop-up); New password's form: every action at 14 px or more", async () => {
    const saved = useStore.getState();
    useStore.setState({
      authRecoveryLookup: vi.fn(async () => ({ exists: true, slot: 1, questionId: 'first_street' })),
      authRecoveryVerify: vi.fn(async () => ({ ok: true })),
      authUpdatePassword: vi.fn(async () => {}),
    });
    try {
      // Since SITE-PAGE SIGNIN 14's P6 forgot password is read in the pop-up (the /reset-password page left).
      const reset = render(<AuthModal onClose={() => {}} initialMode="reset" />);
      const dialog = reset.getByRole('dialog');
      const press = (c, name) => [...c.querySelectorAll('button')].find((b) => b.textContent === name);
      expect(press(dialog, 'Continue'), 'email step').toBeTruthy();
      expect(smallActions(popUpPlate(dialog)), 'email step').toEqual([]);
      fireEvent.change(dialog.querySelector('input[type="email"]'), { target: { value: 'nobody@example.invalid' } });
      await act(async () => { fireEvent.click(press(dialog, 'Continue')); });
      expect(press(dialog, 'Check answer'), 'question').toBeTruthy();
      expect(smallActions(popUpPlate(dialog)), 'question').toEqual([]);
      fireEvent.change(dialog.querySelector('input[type="text"]'), { target: { value: 'x' } });
      await act(async () => { fireEvent.click(press(dialog, 'Check answer')); });
      expect(press(dialog, 'Sign in'), 'sent').toBeTruthy();
      expect(smallActions(popUpPlate(dialog)), 'sent').toEqual([]);
      reset.unmount();

      const setNew = render(<SetNewPasswordPage />);
      expect(press(setNew.container, 'Set password'), 'form').toBeTruthy();
      expect(smallActions(setNew.container), 'form').toEqual([]);
      setNew.unmount();
    } finally {
      useStore.setState({ authRecoveryLookup: saved.authRecoveryLookup, authRecoveryVerify: saved.authRecoveryVerify,
        authUpdatePassword: saved.authUpdatePassword });
    }
  });

  it("Verify's and Confirmed's phases: every action at 14 px or more", () => {
    const saved = useStore.getState().auth;
    const at = (auth) => useStore.setState((s) => ({ auth: { ...s.auth, ...auth } }));
    try {
      for (const [phase, auth, verifyAnchor, confirmAnchor] of [
        ['confirmed', { loading: false, tier: 'free', user: { id: 'u1', email: 'gm@example.test' } }, 'Go to Forge', 'Go to Forge'],
        ['not confirmed', { loading: false, tier: 'anon', user: null }, 'Sign in', 'Sign in'],
      ]) {
        at(auth);
        for (const [name, el, anchor] of [['/verify-email', <VerifyEmailPage />, verifyAnchor], ['/confirm-email', <ConfirmEmailPage />, confirmAnchor]]) {
          const { container, unmount } = render(el);
          expect(actionsOf(container).some((b) => b.textContent === anchor), `${name} ${phase}`).toBe(true);
          expect(smallActions(container), `${name} ${phase}`).toEqual([]);
          unmount();
        }
      }
    } finally {
      useStore.setState({ auth: saved });
    }
  });
});
