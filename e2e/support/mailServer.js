/**
 * e2e/support/mailServer.js: THE SERVER'S SIDE OF THE MESSAGES PAGE, answered from memory, and a person signed in on the configured client
 * (:5174). Moved whole out of e2e/private-messages.spec.js, so that e2e/wide-forms.spec.js opens the same page.
 * Not a spec file: Playwright's default testMatch does not collect it.
 */
import { MOCK_HOST } from './pageProof.js';

const USER = { id: '11111111-1111-4111-8111-111111111111', aud: 'authenticated', role: 'authenticated', email: 'gm@example.test', user_metadata: {}, app_metadata: {} };

/** The server's side of the contract, as far as the road goes. */
export function mailServer() {
  const state = { from: 'anyone', blocks: [], sent: [], calls: [] };
  const row = (source, id, who, subject, excerpt, at, unread, more = {}) => ({ key: `${source}:${id}`, source, id, who, subject, excerpt, at, unread, archived: false,
    kind: null, message_class: null, settlement_slug: null, settlement_name: null, folder: 'inbox', ...more });
  const rows = [
    row('person', 't1', 'BenOfTheHill', 'Your crisis in Harrowmere', 'I ran it last night and the granary fire took them all by surprise.', '2026-12-22T18:20:00Z', true),
    row('reply', 'r1', 'Ann_Writes', '', 'Agreed, the ferryman is the best of them.', '2026-12-22T09:10:00Z', true, { kind: 'reply', settlement_slug: 'harrowmere-x1', settlement_name: 'Harrowmere' }),
    row('site', 's1', 'SettlementForge', 'About your Gallery item', 'Please reply with context.', '2026-12-21T12:00:00Z', true, { kind: 'direct', message_class: 'service' }),
    row('person', 't2', 'MarrowQuill', 'Thank you', 'The map of the lower town was just what we needed.', '2026-12-20T20:00:00Z', false),
  ];
  const message = (id, mine, body, at) => ({ id, mine, body, at, reported: false, forwarded: null });
  const threads = {
    t1: { id: 't1', subject: 'Your crisis in Harrowmere', name: 'BenOfTheHill', can_write: true, blocked: false, archived: false, messages: [
      message('m1', true, '<p>Do tell me how it went.</p>', '2026-12-21T10:00:00Z'),
      message('m2', false, '<p>I ran it <b>last night</b>.</p><blockquote>Who holds the key?</blockquote>', '2026-12-22T18:20:00Z')] },
    t2: { id: 't2', subject: 'Thank you', name: 'MarrowQuill', can_write: true, blocked: false, archived: false, messages: [
      message('m3', false, '<p>The map of the lower town was just what we needed.</p>', '2026-12-20T20:00:00Z')] },
  };
  const unread = (source) => rows.filter((r) => r.source === source && r.unread && r.folder === 'inbox').length;
  const answers = {
    get_my_mail_counts: () => [{ people: unread('person'), site: unread('site'), replies: unread('reply') }],
    list_my_mail: (a) => rows.filter((r) => r.folder === a.p_folder && (!a.p_source || r.source === a.p_source)),
    get_my_mail_thread: (a) => threads[a.p_thread] ?? null,
    get_my_operator_message: () => [{ id: 's1', kind: 'direct', message_class: 'service', sender_role: 'admin', subject: 'About your Gallery item', body: 'Please reply with context.', created_at: '2026-12-21T12:00:00Z', read_at: null }],
    find_person_to_write: (a) => (['SF-1234567', 'MARROWQUILL'].includes(a.p_to.toUpperCase()) ? [{ name: 'MarrowQuill' }] : []),
    list_gallery_by_maker_name: (a) => (a.maker_name.toUpperCase() === 'MARROWQUILL' ? { maker_name: 'MarrowQuill', settlement_count: 0, settlements: [], takes_messages: true } : null),
    send_private_message: (a) => {
      state.sent.push(a);
      if (a.p_thread) threads[a.p_thread].messages.push(message(`n${state.sent.length}`, true, a.p_body, '2026-12-23T08:00:00Z'));
      return [{ thread: a.p_thread || 't9', message: `n${state.sent.length}`, at: '2026-12-23T08:00:00Z' }];
    },
    set_my_mail_state: (a) => {
      const hit = rows.filter((r) => r.source === a.p_source && a.p_ids.includes(r.id));
      for (const r of hit) {
        if (a.p_state === 'read' || a.p_state === 'unread') r.unread = a.p_state === 'unread';
        else r.folder = { archived: 'archive', inbox: 'inbox', deleted: 'gone' }[a.p_state];
      }
      return hit.length;
    },
    block_person_in_mail: (a) => { state.blocks.push({ id: 'b1', name: threads[a.p_thread].name, at: '2026-12-23T08:00:00Z' }); return null; },
    unblock_person_in_mail: () => { state.blocks = []; return null; },
    list_my_mail_blocks: () => state.blocks,
    get_my_mail_settings: () => [{ messages_from: state.from, account_id: 'SF-7654321', public_name: 'Wanderer' }],
    set_my_mail_from: (a) => { state.from = a.p_from; return state.from; },
  };
  return { state, answers };
}

/** Signed in on the configured client, every request to the backend answered here. */
export async function signIn(page, { state, answers }) {
  const now = Math.floor(Date.now() / 1000);
  await page.addInitScript((session) => {
    try { localStorage.setItem('sb-mock-auth-token', JSON.stringify(session)); } catch { /* no storage: the page stays signed out and the road fails */ }
  }, { access_token: 'mock', token_type: 'bearer', expires_in: 86400, expires_at: now + 86400, refresh_token: 'mock', user: USER });
  await page.route(`https://${MOCK_HOST}/**`, async (route) => {
    const url = route.request().url();
    const name = /rpc\/([a-z_]+)/.exec(url)?.[1];
    let body = [];
    if (name) {
      state.calls.push(name);
      let args = {};
      try { args = route.request().postDataJSON() || {}; } catch { args = {}; }
      body = answers[name] ? answers[name](args) : null;
    } else if (url.includes('/auth/v1/user')) body = USER;
    else if (url.includes('/profiles')) body = { id: USER.id, tier: 'free', role: 'user', display_name: 'Wanderer', is_founder: false, email: USER.email, avatar_url: null, email_notifications: true, model_preference: null, external_name: 'Wanderer' };
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
  });
}
