// @vitest-environment jsdom
/**
 * pressesCountedAccount.test.jsx - one press on Account or Support, one count, and the right code: a press that did its work under its
 * own code, one the page refused as `refused`, one that failed as `failed`. No count carries a word that was typed.
 */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';

const h = vi.hoisted(() => ({ used: vi.fn(), update: vi.fn(), upload: vi.fn(), insert: vi.fn(), invoke: vi.fn(), publicName: vi.fn(), pref: vi.fn(), deletion: vi.fn(), answers: vi.fn(),
  auth: /** @type {any} */ ({}), state: /** @type {any} */ ({}) }));
vi.mock('../../src/lib/usage.js', async (orig) => ({ ...(await orig()), usedTool: h.used }));
vi.mock('../../src/lib/analytics.js', () => ({ track: vi.fn(), Funnel: { track: vi.fn() }, EVENTS: new Proxy({}, { get: (_t, k) => String(k) }) }));
vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => false }));
vi.mock('../../src/lib/supabase.js', () => ({ isConfigured: true, supabase: {
  auth: { getUser: async () => ({ data: { user: { id: 'u1' } } }) },
  from: () => ({ update: () => ({ eq: () => h.update() }), insert: () => h.insert() }),
  functions: { invoke: (_fn, { body }) => h.invoke(body.action) },
} }));
vi.mock('../../src/lib/auth.js', async (orig) => { const real = await orig(); return { ...real, auth: Object.assign(h.auth, { ...real.auth }) }; });
vi.mock('../../src/lib/publicName.js', () => ({ readOwnPublicName: async () => 'QuietQuill418', changePublicName: h.publicName }));
vi.mock('../../src/lib/avatarUpload.js', async (orig) => ({ ...(await orig()), decodeImageSource: async () => ({ width: 512, height: 512 }), buildAvatarLadder: async () => ({ master: { size: 1 } }),
  uploadAvatarLadder: h.upload, sweepAvatarLadder: async () => {} }));
vi.mock('../../src/components/gallery/ImageCropper.jsx', () => ({ default: ({ onCommit }) => <button type="button" onClick={() => onCommit(new Blob(['x']))}>Use this image</button> }));
vi.mock('../../src/lib/emailPreferences.js', () => ({ EMAIL_CATEGORIES: [{ id: 'referral', label: 'Referral rewards', description: 'Notices.' }],
  getMyEmailPreferences: async () => ({ referral: true }), setMyEmailPreference: h.pref }));
vi.mock('../../src/lib/accountData.js', async (orig) => ({ ...(await orig()), requestAccountDeletion: h.deletion }));
vi.mock('../../src/store/index.js', () => { const useStore = (sel) => sel(h.state); useStore.getState = () => h.state; useStore.subscribe = () => () => {}; return { useStore }; });

const AUTH = { user: { id: 'u1', email: 'me@example.test' }, session: { session_id: 's1', access_token: 't' }, loading: false, tier: 'free', role: 'user', displayName: 'Tester', avatarUrl: '' };
const { default: AccountIdentitySection } = await import('../../src/components/account/AccountIdentitySection.jsx');
const { default: AccountSecuritySection } = await import('../../src/components/account/AccountSecuritySection.jsx');
const { default: AccountRecoveryQuestionsSection } = await import('../../src/components/account/AccountRecoveryQuestionsSection.jsx');
const { default: AccountEmailPreferencesSection } = await import('../../src/components/account/AccountEmailPreferencesSection.jsx');
const { default: AccountBookmarksSideSection } = await import('../../src/components/account/AccountBookmarksSideSection.jsx');
const { default: AccountDeleteAccount } = await import('../../src/components/account/AccountDeleteAccount.jsx');
const { default: AccountSupportSection } = await import('../../src/components/account/AccountSupportSection.jsx');
const { default: AccountPage } = await import('../../src/components/AccountPage.jsx');
const { default: FeedbackWidget } = await import('../../src/components/FeedbackWidget.jsx');
const { default: MailSettings } = await import('../../src/components/account/mail/MailSettings.jsx');

const no = () => Promise.reject(new Error('Failed to fetch'));
const settle = () => act(async () => { await new Promise((r) => setTimeout(r, 0)); });
const mount = async (el) => { const v = render(el); await settle(); return v; };
const button = (name) => screen.getByRole('button', { name });
const press = async (el) => { fireEvent.click(typeof el === 'string' || el instanceof RegExp ? button(el) : el); await settle(); };
const type = (label, value) => fireEvent.change(screen.getByLabelText(label), { target: { value } });
/** Exactly these counts, in this order, and nothing beside the two codes. */
const counted = (...codes) => expect(h.used.mock.calls).toEqual(codes.map((c) => c.split('.')));

beforeEach(() => {
  vi.clearAllMocks(); vi.spyOn(console, 'error').mockImplementation(() => {});
  URL.createObjectURL = () => 'blob:x'; URL.revokeObjectURL = () => {};
  Object.assign(navigator, { clipboard: { writeText: vi.fn(async () => {}) } });
  h.update.mockResolvedValue({ error: null }); h.upload.mockResolvedValue({ url: 'a.webp' }); h.insert.mockResolvedValue({ error: null }); h.pref.mockResolvedValue(undefined);
  h.deletion.mockResolvedValue(undefined); h.answers.mockResolvedValue(undefined); h.publicName.mockResolvedValue({ ok: true, name: 'New_Name' });
  h.invoke.mockImplementation(async (action) => ({ error: null, data: action === 'list_my_tickets'
    ? { tickets: [{ id: 't-1', ticket_number: 'SF-000001', subject: 'My town vanished', status: 'assigned', category: 'bug', priority: 'high' }] } : { events: [] } }));
  Object.assign(h.auth, { changePassword: vi.fn(async () => {}), resetPassword: vi.fn(async () => {}), linkIdentity: vi.fn(async () => ({})), unlinkIdentity: vi.fn(async () => {}),
    signOutEverywhere: vi.fn(async () => {}), updateDisplayName: vi.fn(async () => {}), getSession: vi.fn(async () => null), getIdentities: vi.fn(async () => [{ id: 'g', provider: 'google' }, { id: 'e', provider: 'email' }]) });
  h.state = { auth: { ...AUTH }, creditBalance: 0, isElevated: () => false, isDeveloper: () => false, isFounder: () => false, savedSettlements: [], campaigns: [], maxSaves: () => 3, canSave: () => true,
    authSignOut: vi.fn(), setAuth: vi.fn(), setAvatarUrl: vi.fn(), productPrefs: {}, setProductPref: vi.fn(), bookmarksSide: 'right', setBookmarksSide: vi.fn(),
    authSetSecurityAnswers: h.answers, authGetSecurityQuestionIds: async () => [] };
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

describe('the profile', () => {
  const pick = async () => {
    await mount(<AccountIdentitySection />);
    fireEvent.change(screen.getByLabelText('Choose profile image'), { target: { files: [new File(['x'], 'a.png', { type: 'image/png' })] } });
    await settle(); await press('Use this image');
  };
  test('an image chosen, and one that did not go through', async () => {
    await pick(); counted('account.picture_saved');
    cleanup(); h.used.mockClear(); h.upload.mockImplementation(no);
    await pick(); counted('account.failed');
  });
  test('an image removed, and one that was not', async () => {
    h.state.auth.avatarUrl = 'old.webp';
    await mount(<AccountIdentitySection />); await press('Remove'); counted('account.picture_removed');
    cleanup(); h.used.mockClear(); h.update.mockResolvedValue({ error: new Error('no') });
    await mount(<AccountIdentitySection />); await press('Remove'); counted('account.failed');
  });
  test('the public name saved, and one the server refused', async () => {
    const save = async () => { await mount(<AccountIdentitySection />); await press(/^Change/); fireEvent.change(screen.getByRole('textbox', { name: 'Public name' }), { target: { value: 'New_Name' } }); await press(/^Save/); };
    await save(); counted('account.public_name_saved');
    cleanup(); h.used.mockClear(); h.publicName.mockResolvedValue({ ok: false, why: 'taken' });
    await save(); counted('account.failed');
  });
  test('the display name saved, one not saved, and one the page refused', async () => {
    const save = async (name) => { await mount(<AccountPage routeSection="profile" onNavigateAdmin={() => {}} />); await press('Change display name'); type('Display name', name); await press('Save name'); };
    await save('Aldo'); counted('account.name_saved');
    cleanup(); h.used.mockClear(); h.auth.updateDisplayName.mockImplementation(no);
    await save('Aldo'); counted('account.failed');
    cleanup(); h.used.mockClear();
    await save('fuck'); counted('account.refused');
  });
});

describe('security', () => {
  const open = () => mount(<AccountSecuritySection auth={AUTH} onSignOut={vi.fn()} />);
  const change = async (again) => { await open(); await press('Change password'); type('Current password', 'old-pass'); type('New password', 'brand-new-pass'); type('Confirm new password', again); await press('Save password'); };
  test('the password changed, not changed, and refused by the page', async () => {
    await change('brand-new-pass'); counted('account.password_changed');
    cleanup(); h.used.mockClear(); await change('another-pass'); counted('account.refused');
    cleanup(); h.used.mockClear(); h.auth.changePassword.mockImplementation(no); await change('brand-new-pass'); counted('account.failed');
  });
  test('the reset link', async () => {
    await open(); await press('Email me a reset link'); counted('account.reset_link_sent');
    cleanup(); h.used.mockClear(); h.auth.resetPassword.mockImplementation(no);
    await open(); await press('Email me a reset link'); counted('account.failed');
  });
  test('a sign-in method linked and unlinked', async () => {
    await open(); await press('Link Discord'); counted('account.way_link_begun');
    h.used.mockClear(); await press(screen.getAllByRole('button', { name: /^Unlink/ })[0]); counted('account.way_unlinked');
    h.used.mockClear(); h.auth.linkIdentity.mockImplementation(no); await press('Link Discord'); counted('account.failed');
  });
  test('signed out everywhere, and not', async () => {
    await open(); await press(/^Sign out (of )?every/i); counted('account.signed_out_everywhere');
    cleanup(); h.used.mockClear(); h.auth.signOutEverywhere.mockImplementation(no);
    await open(); await press(/^Sign out (of )?every/i); counted('account.failed');
  });
  test('the recovery questions: neither the questions nor the answers are in the count', async () => {
    const save = async () => { await mount(<AccountRecoveryQuestionsSection />); await press('Set questions'); type('First question', 'first_pet'); type('Second question', 'birth_city'); type('First answer', 'Rex'); type('Second answer', 'Leeds'); await press('Save questions'); };
    await save(); counted('account.questions_saved');
    cleanup(); h.used.mockClear(); h.answers.mockImplementation(no); await save(); counted('account.failed');
  });
});

describe('what a person prefers, and the end of an account', () => {
  test('a kind of email turned off, on again, and not turned', async () => {
    await mount(<AccountEmailPreferencesSection />); const word = (which) => screen.getByRole('button', { name: `Referral rewards: ${which}` });
    await press(word('off')); await press(word('on')); counted('account.email_off', 'account.email_on');
    h.used.mockClear(); h.pref.mockImplementation(no); await press(word('off')); counted('account.failed');
  });
  test('the side of the bookmarks', async () => {
    await mount(<AccountBookmarksSideSection />); await press(screen.getByRole('button', { name: 'Right side' })); counted('account.bookmarks_side');
  });
  test('the deletion asked for, and not sent', async () => {
    const ask = async (word) => {
      await mount(<AccountDeleteAccount auth={AUTH} onSignOut={vi.fn()} />); await press('Delete account'); fireEvent.change(screen.getByRole('textbox'), { target: { value: word } });
      await press(screen.getAllByRole('button').find((b) => b.textContent !== 'Cancel'));
    };
    await ask('DELETE'); counted('account.deletion_asked');
    cleanup(); h.used.mockClear(); h.deletion.mockImplementation(no); await ask('DELETE'); counted('account.failed');
  });
});

describe('messages and support', () => {
  const settings = { messagesFrom: 'anyone', accountId: 'SF-1234567', publicName: 'Ann_Writes' };
  test('a person unblocked, and the account ID copied', async () => {
    const unblock = vi.fn(async () => {});
    await mount(<MailSettings settings={settings} failed={false} retry={() => {}} onChoose={async () => {}} blocks={[{ id: 'b1', name: 'Loud_One' }]} onUnblock={unblock} />);
    await press('Unblock Loud_One'); await press('Copy'); counted('messages.unblocked', 'account.id_copied');
    h.used.mockClear(); unblock.mockImplementation(no); await press('Unblock Loud_One'); counted();
  });
  test('a ticket opened, answered, and not sent', async () => {
    const write = async () => {
      await mount(<AccountSupportSection auth={AUTH} />); await press('New ticket'); const [subject, message] = screen.getAllByRole('textbox');
      fireEvent.change(subject, { target: { value: 'My town' } }); fireEvent.change(message, { target: { value: 'It is gone.' } }); await press(screen.getAllByRole('button').filter((b) => !b.disabled).at(-1));
    };
    await write(); counted('support.ticket_opened');
    h.used.mockClear(); await press(/My town vanished/); fireEvent.change(screen.getAllByRole('textbox').at(-1), { target: { value: 'Still gone.' } }); await press(/^(Send|Reply)/); counted('support.ticket_answered');
    cleanup(); h.used.mockClear(); h.invoke.mockImplementation(async (action) => (action === 'create_ticket' ? { data: null, error: new Error('no') } : { data: { tickets: [] }, error: null }));
    await write(); counted('support.failed');
  });
  test('a message from the Support page', async () => {
    const send = async () => { await mount(<FeedbackWidget />); type('Message', 'Hello'); await press('Send'); };
    await send(); counted('support.message_sent');
    cleanup(); h.used.mockClear(); h.insert.mockResolvedValue({ error: new Error('no') }); await send(); counted('support.failed');
  });
});
