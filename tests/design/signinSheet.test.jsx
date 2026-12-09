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

import SignInPage from '../../src/components/auth/SignInPage.jsx';
import RegisterPage from '../../src/components/auth/RegisterPage.jsx';
import ResetPasswordPage from '../../src/components/auth/ResetPasswordPage.jsx';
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

describe('/signin stands on the grammar (red at the base, green at the tip)', () => {
  it("the page's root is the grammar's `.sg`, its sheet the reading sheet", () => {
    const { container } = render(<SignInPage />);
    const root = container.firstElementChild;
    expect(root, 'the page rendered nothing').toBeTruthy();
    expect(root.classList.contains('sg'), `root is <${root.tagName.toLowerCase()} class="${root.className}">`).toBe(true);
    const sheet = root.querySelector('.sg-sheet');
    expect(sheet && sheet.classList.contains('sg-sheet--reading'), 'no reading sheet under the root').toBe(true);
    expect(sheet.querySelector('h1')?.textContent).toBe('Welcome back');
  });

  it('the plate carries no band, card, corner, shadow, gradient or inline size', () => {
    const { container } = render(<SignInPage />);
    // Anchor: the page drew its form (an email field and the gold action), so an empty plate cannot pass.
    expect(container.querySelector('input[type="email"]')).toBeTruthy();
    expect([...container.querySelectorAll('button')].some((b) => b.textContent === 'Sign in')).toBe(true);
    expect(plateBreaches(container)).toEqual([]);
  });
});

// THE FAMILY, ONE PAGE A COMMIT (SITE-PAGE SIGNIN 4, 2026-12-08): each rebuilt page held as /signin is. Red at
// SITE-PAGE SIGNIN 3's tip (the page stood in AuthPageShell), green once the page takes the plate.
describe('/register stands on the grammar (red before its rebuild, green after)', () => {
  it("the page's root is the grammar's `.sg`, its sheet the reading sheet", () => {
    const { container } = render(<RegisterPage />);
    const root = container.firstElementChild;
    expect(root, 'the page rendered nothing').toBeTruthy();
    expect(root.classList.contains('sg'), `root is <${root.tagName.toLowerCase()} class="${root.className}">`).toBe(true);
    const sheet = root.querySelector('.sg-sheet');
    expect(sheet && sheet.classList.contains('sg-sheet--reading'), 'no reading sheet under the root').toBe(true);
    expect(sheet.querySelector('h1')?.textContent).toBe('Create your account');
  });

  it('the plate carries no band, card, corner, shadow, gradient or inline size', () => {
    const { container } = render(<RegisterPage />);
    // Anchor: the page drew its form (an email field, two password fields and the gold action).
    expect(container.querySelector('input[type="email"]')).toBeTruthy();
    expect(container.querySelectorAll('input[type="password"]').length).toBe(2);
    expect([...container.querySelectorAll('button')].some((b) => b.textContent === 'Create account')).toBe(true);
    expect(plateBreaches(container)).toEqual([]);
  });
});

// /reset-password (SITE-PAGE SIGNIN 5, 2026-12-08): held as /register is, and its two later phases too. The question
// phase and the closing notice need the recovery service to answer, which no browser tool here reaches (the chair's
// ruling (B)): the service's two answers are stubbed on the store, no account and no service is touched, and the plate
// is read on each phase as rendered.
describe('/reset-password stands on the grammar, each phase (red before its rebuild, green after)', () => {
  it("the page's root is the grammar's `.sg`, its sheet the reading sheet, the line under the title the deck", () => {
    const { container } = render(<ResetPasswordPage />);
    const root = container.firstElementChild;
    expect(root, 'the page rendered nothing').toBeTruthy();
    expect(root.classList.contains('sg'), `root is <${root.tagName.toLowerCase()} class="${root.className}">`).toBe(true);
    const sheet = root.querySelector('.sg-sheet');
    expect(sheet && sheet.classList.contains('sg-sheet--reading'), 'no reading sheet under the root').toBe(true);
    expect(sheet.querySelector('h1')?.textContent).toBe('Reset your password');
    expect(sheet.querySelector('.sg-head .sg-deck')?.textContent).toBe('We will email you a reset link to set a new password.');
  });

  it('the plate carries no band, card, corner, shadow, gradient or inline size: the email phase, the question, the close', async () => {
    const saved = useStore.getState();
    useStore.setState({
      authRecoveryLookup: vi.fn(async () => ({ exists: true, slot: 1, questionId: 'first_street' })),
      authRecoveryVerify: vi.fn(async () => ({ ok: true })),
    });
    try {
      const { container } = render(<ResetPasswordPage />);
      // Anchor: the email phase drew its field and its gold action.
      expect(container.querySelector('input[type="email"]')).toBeTruthy();
      const press = (name) => [...container.querySelectorAll('button')].find((b) => b.textContent === name);
      expect(press('Continue')).toBeTruthy();
      expect(plateBreaches(container)).toEqual([]);

      fireEvent.change(container.querySelector('input[type="email"]'), { target: { value: 'nobody@example.invalid' } });
      await act(async () => { fireEvent.click(press('Continue')); });
      // Anchor: the question phase drew the question, the answer field and its action.
      expect(container.textContent).toContain('What was the name of the first street you lived on?');
      const answer = container.querySelector('input[type="text"]');
      expect(answer).toBeTruthy();
      expect(plateBreaches(container)).toEqual([]);

      expect(press('Verify answer')).toBeTruthy();
      fireEvent.change(answer, { target: { value: 'x' } });
      await act(async () => { fireEvent.click(press('Verify answer')); });
      // Anchor: the close drew its notice.
      expect(container.querySelector('[role="status"]')).toBeTruthy();
      expect(plateBreaches(container)).toEqual([]);
    } finally {
      useStore.setState({ authRecoveryLookup: saved.authRecoveryLookup, authRecoveryVerify: saved.authRecoveryVerify });
    }
  });
});

// /set-new-password (SITE-PAGE SIGNIN 5, 2026-12-08). This test's build has no sign-in service, so the page opens on its
// form ('ready'), as it does after a reset link; the success notice is reached by stubbing the store's password update
// (no account, no service). The phase with no reset link ('no-session') is what a configured build shows, and is read in
// the browser by the lane's tools.
describe('/set-new-password stands on the grammar, its form and its notice (red before its rebuild, green after)', () => {
  it("the page's root is the grammar's `.sg`, its sheet the reading sheet, the line under the title the deck", () => {
    const { container } = render(<SetNewPasswordPage />);
    const root = container.firstElementChild;
    expect(root, 'the page rendered nothing').toBeTruthy();
    expect(root.classList.contains('sg'), `root is <${root.tagName.toLowerCase()} class="${root.className}">`).toBe(true);
    const sheet = root.querySelector('.sg-sheet');
    expect(sheet && sheet.classList.contains('sg-sheet--reading'), 'no reading sheet under the root').toBe(true);
    expect(sheet.querySelector('h1')?.textContent).toBe('Set a new password');
    expect(sheet.querySelector('.sg-head .sg-deck')?.textContent)
      .toBe('Choose a new password for your account. You are signed in through your reset link.');
  });

  it('the plate carries no band, card, corner, shadow, gradient or inline size: the form, then the notice', async () => {
    const saved = useStore.getState().authUpdatePassword;
    useStore.setState({ authUpdatePassword: vi.fn(async () => {}) });
    try {
      const { container } = render(<SetNewPasswordPage />);
      // Anchor: the form drew its two password fields and its gold action.
      const fields = container.querySelectorAll('input[type="password"]');
      expect(fields.length).toBe(2);
      const submit = [...container.querySelectorAll('button')].find((b) => b.textContent === 'Set new password');
      expect(submit).toBeTruthy();
      expect(plateBreaches(container)).toEqual([]);

      fireEvent.change(fields[0], { target: { value: 'abcdefgh' } });
      fireEvent.change(fields[1], { target: { value: 'abcdefgh' } });
      await act(async () => { fireEvent.click(submit); });
      // Anchor: the notice of success.
      expect(container.textContent).toContain('Your password is set.');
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
    ['confirmed', { loading: false, tier: 'free', user: { id: 'u1', email: 'gm@example.test' } }, 'Your email is confirmed.'],
    ['expired', { loading: false, tier: 'anon', user: null }, 'This confirmation link is invalid or has expired.'],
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
      expect(sheet.querySelector('h1')?.textContent).toBe('Verify your email');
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
    ['confirming', { loading: true, tier: 'anon', user: null }, 'Verify your email', 'Confirming…'],
    ['confirmed', { loading: false, tier: 'free', user: { id: 'u1', email: 'gm@example.test' } }, 'Email confirmed',
      'If this tab does not close, you can close it yourself.'],
    ['failed', { loading: false, tier: 'anon', user: null }, 'Verify your email', 'We could not confirm this link.'],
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
    expect(title?.textContent).toBe('Welcome back');
    expect(/gradient/.test(title.parentElement.style.background), 'the band is not the dialog\'s').toBe(true);
    expect(title.parentElement.querySelector('button[aria-label="Close"]')).toBeTruthy();
    const { wrapper } = panelOf(dialog);
    expect(wrapper, 'no `.sg` wrapper in the dialog').toBeTruthy();
    expect(wrapper.classList.contains('sg-signin-modal'), `wrapper is class="${wrapper.className}"`).toBe(true);
    expect(wrapper.contains(title), 'the band moved inside the panel').toBe(false);
    // the tabs are still the dialog's own, drawn as today
    expect(wrapper.querySelector('button[aria-pressed="true"]')?.textContent).toBe('Sign In');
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
    const press = (name) => [...dialog.querySelectorAll('button')].find((b) => b.textContent === name);
    expect(dialog.querySelectorAll('input[type="password"]').length, 'create account draws two password fields').toBe(2);
    expect(press('Create account'), 'create account draws its gold action').toBeTruthy();
    expect(dialog.querySelector('#auth-modal-title')?.textContent).toBe('Create your account');
    cleanup();
    dialog = render(<AuthModal onClose={() => {}} initialMode="reset" />).getByRole('dialog');
    expect(press('Continue'), 'forgot password draws its first step').toBeTruthy();
    expect(dialog.querySelector('#auth-modal-title')?.textContent).toBe('Reset your password');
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
      await act(async () => { fireEvent.click([...dialog.querySelectorAll('button')].find((b) => b.textContent === 'Sign in')); });
      expect(authSignIn).toHaveBeenCalledTimes(1);
      expect(onAuthed).toHaveBeenCalledTimes(1);
      expect(onClose).toHaveBeenCalledTimes(0);
    } finally { useStore.setState({ authSignIn: before }); }
  });

  it('the panel carries no band, card, corner, shadow, gradient or inline size: sign in, create account, reset', () => {
    const { getByRole } = render(<AuthModal onClose={() => {}} />);
    const dialog = getByRole('dialog');
    const press = (name) => [...dialog.querySelectorAll('button')].find((b) => b.textContent === name);
    // Anchor: the sign-in form drew its email field and the gold action.
    expect(dialog.querySelector('input[type="email"]')).toBeTruthy();
    expect(press('Sign in')).toBeTruthy();
    expect(panelOf(dialog).plate, 'no `.sg` wrapper in the dialog').toBeTruthy();
    expect(plateBreaches(panelOf(dialog).plate)).toEqual([]);

    fireEvent.click(press('Create Account'));
    // Anchor: the sign-up form drew two password fields and its gold action.
    expect(dialog.querySelectorAll('input[type="password"]').length).toBe(2);
    expect(press('Create account')).toBeTruthy();
    expect(plateBreaches(panelOf(dialog).plate)).toEqual([]);

    fireEvent.click(press('Sign In'));
    fireEvent.click(press('Forgot password?'));
    // Anchor: the reset flow's email step drew its field and its action.
    expect(dialog.querySelector('input[type="email"]')).toBeTruthy();
    expect(press('Continue')).toBeTruthy();
    expect(plateBreaches(panelOf(dialog).plate)).toEqual([]);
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

  it('Sign in, Register, the pop-up: every action at 14 px or more', () => {
    for (const [name, el, anchor] of [['/signin', <SignInPage />, 'Sign in'], ['/register', <RegisterPage />, 'Create account']]) {
      const { container, unmount } = render(el);
      expect(actionsOf(container).some((b) => b.textContent === anchor), name).toBe(true);
      expect(smallActions(container), name).toEqual([]);
      unmount();
    }
    const { getByRole } = render(<AuthModal onClose={() => {}} />);
    const dialog = getByRole('dialog');
    const panel = dialog.querySelector('.sg-signin-modal');
    expect(actionsOf(panel).some((b) => b.textContent === 'Sign in'), 'the pop-up').toBe(true);
    // the tabs row is the dialog's, read apart (ruling (a))
    const plate = panel.cloneNode(true); plate.querySelector('button[aria-pressed]')?.parentElement?.remove();
    expect(smallActions(plate), 'the pop-up').toEqual([]);
  });

  it("Reset's email step, question and sent notice; New password's form and success: every action at 14 px or more", async () => {
    const saved = useStore.getState();
    useStore.setState({
      authRecoveryLookup: vi.fn(async () => ({ exists: true, slot: 1, questionId: 'first_street' })),
      authRecoveryVerify: vi.fn(async () => ({ ok: true })),
      authUpdatePassword: vi.fn(async () => {}),
    });
    try {
      const reset = render(<ResetPasswordPage />);
      const press = (c, name) => [...c.querySelectorAll('button')].find((b) => b.textContent === name);
      expect(press(reset.container, 'Continue'), 'email step').toBeTruthy();
      expect(smallActions(reset.container), 'email step').toEqual([]);
      fireEvent.change(reset.container.querySelector('input[type="email"]'), { target: { value: 'nobody@example.invalid' } });
      await act(async () => { fireEvent.click(press(reset.container, 'Continue')); });
      expect(press(reset.container, 'Verify answer'), 'question').toBeTruthy();
      expect(smallActions(reset.container), 'question').toEqual([]);
      fireEvent.change(reset.container.querySelector('input[type="text"]'), { target: { value: 'x' } });
      await act(async () => { fireEvent.click(press(reset.container, 'Verify answer')); });
      expect(press(reset.container, 'Back to sign in'), 'sent').toBeTruthy();
      expect(smallActions(reset.container), 'sent').toEqual([]);
      reset.unmount();

      const setNew = render(<SetNewPasswordPage />);
      expect(press(setNew.container, 'Set new password'), 'form').toBeTruthy();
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
        ['confirmed', { loading: false, tier: 'free', user: { id: 'u1', email: 'gm@example.test' } }, 'Continue', 'Close this tab'],
        ['not confirmed', { loading: false, tier: 'anon', user: null }, 'Go to sign in', 'Go to sign in'],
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
