/** @vitest-environment jsdom */
/**
 * privateMessages.test.jsx: THE MESSAGES PAGE (MESSAGES 2; the owner's order of 2026-12-23): the numbers, the list and its acts, a
 * conversation, writing, who can write to one, the lookup's one sentence, keyboard and labels.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';

const storeState = { auth: { user: { id: 'user-a' }, session: { access_token: 'session-a' }, loading: false } };
vi.mock('../../src/store/index.js', () => {
  function useStore(selector) { return selector(storeState); }
  useStore.getState = () => storeState;
  useStore.subscribe = () => () => {};
  return { useStore };
});
const usedTool = vi.hoisted(() => vi.fn());
vi.mock('../../src/lib/usage.js', async (importOriginal) => ({ ...(await importOriginal()), usedTool }));
vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => false }));

import { REPLY_ROW, SITE_MESSAGE, SITE_ROW, THREAD, counts, mailBox, mailRow } from '../helpers/mailBox.js';
import OperatorMessagesProvider from '../../src/components/account/OperatorMessagesProvider.jsx';
import AccountMessagesSection from '../../src/components/account/AccountMessagesSection.jsx';
import { MAIL_EVERY_MS } from '../../src/components/account/mail/useMailList.js';
import { MailError } from '../../src/lib/privateMessages.js';
import { deleteWords, refusalWords } from '../../src/copy/privateMessages.js';

const PERSON = mailRow();
const OTHER = mailRow({ id: 't2', who: 'MarrowQuill', subject: 'Thank you', excerpt: 'Just what we needed.', unread: false, at: '2026-12-20T20:00:00Z' });
const ALL = [PERSON, OTHER, REPLY_ROW, SITE_ROW];
const toTicket = vi.fn();
/** @type {any} */
let log;
beforeEach(() => { usedTool.mockReset(); log = vi.spyOn(console, 'error').mockImplementation(() => {}); });
// a screen closed by its press walks the browser back a moment later: that step ends before the next case begins
afterEach(async () => { cleanup(); vi.useRealTimers(); log.mockRestore(); await new Promise((done) => { setTimeout(done, 20); }); });

const button = (name) => screen.getByRole('button', { name });
const press = (name) => act(async () => { fireEvent.click(typeof name === 'object' && 'nodeType' in name ? name : button(name)); });
const tick = (name) => fireEvent.click(screen.getByRole('checkbox', { name }));
async function open(mail = mailBox(ALL), to = undefined) {
  await act(async () => {
    render(<OperatorMessagesProvider mail={mail} readSiteMessage={vi.fn().mockResolvedValue(SITE_MESSAGE)}><AccountMessagesSection to={to} onTicket={toTicket} /></OperatorMessagesProvider>);
  });
  return mail;
}
const names = () => [...document.querySelectorAll('.mail-row__who')].map((el) => el.textContent);
const lastState = (mail) => mail.setMyMailState.mock.lastCall;
const editor = () => /** @type {HTMLElement} */ (screen.getByRole('textbox', { name: 'Message' }));
const type = (html) => act(async () => { editor().innerHTML = html; fireEvent.input(editor()); });
const refuse = (code) => vi.fn().mockRejectedValue(new MailError(code));

describe('the numbers', () => {
  it.each([[0, ['', '', '', '']], [1, [' (3)', ' (1)', ' (1)', ' (1)']], [9, [' (9+)', ' (9)', ' (9)', ' (9)']], [10, [' (9+)', ' (9+)', ' (9+)', ' (9+)']]])(
    '%i of each source: on Inbox the sum, then split on the three', async (n, words) => {
      await open(mailBox(ALL, { getMyMailCounts: vi.fn().mockResolvedValue(counts(n, n, n)) }));
      const drawn = ['Inbox', 'Other people', 'SettlementForge', 'Replies to your comments'].map((w) => {
        const el = screen.getAllByRole('button').find((b) => b.getAttribute('aria-pressed') && b.textContent.startsWith(w));
        const number = el.querySelector('[data-operator-unread-badge]');
        return number ? ` ${number.textContent}` : '';
      });
      expect(drawn).toEqual(words);
      expect(button(n ? `Inbox, ${3 * n} unread messages` : 'Inbox')).toBeTruthy();
    });

  it('opening a conversation drops its own source\'s number at once', async () => {
    const mail = await open(mailBox(ALL, { setMyMailState: vi.fn(() => new Promise(() => {})) }));
    expect(button('Other people, 1 unread message')).toBeTruthy();
    await press(/^BenOfTheHill: Your crisis, unread$/);
    await press('Back to messages');
    expect(button('Other people')).toBeTruthy();
    expect(button('Inbox, 2 unread messages')).toBeTruthy();
    expect(mail.setMyMailState).toHaveBeenCalledWith('person', ['t1'], 'read');
  });

  it('while Messages stands in sight the list and the counts are asked for every 60 seconds; hidden, they are not', async () => {
    vi.useFakeTimers();
    const mail = await open();
    const sight = vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('visible');
    await act(async () => { vi.advanceTimersByTime(MAIL_EVERY_MS); });
    expect(MAIL_EVERY_MS).toBe(60_000);
    expect([mail.listMyMail.mock.calls.length, mail.getMyMailCounts.mock.calls.length]).toEqual([2, 2]);
    sight.mockReturnValue('hidden');
    await act(async () => { vi.advanceTimersByTime(MAIL_EVERY_MS * 3); });
    expect([mail.listMyMail.mock.calls.length, mail.getMyMailCounts.mock.calls.length]).toEqual([2, 2]);
    sight.mockRestore();
  });
});

describe('the list and its acts', () => {
  it('a row says who, the subject, the first words and the date; an unread one also "Unread"', async () => {
    await open();
    expect(names()).toEqual(['BenOfTheHill', 'MarrowQuill', 'BenOfTheHill', 'SettlementForge']);
    const [first, second] = screen.getAllByRole('listitem');
    expect(first.textContent).toMatch(/^BenOfTheHillYour crisisI ran it last night\.Unread22 Dec 2026, \d\d:\d\d$/);
    expect(first.className).toContain('mail-row--unread');
    expect(second.textContent).toMatch(/^MarrowQuillThank youJust what we needed\.20 Dec 2026, \d\d:\d\d$/); // no "Unread"
  });

  it('nothing ticked, no acts; "Select all" ticks and unticks every row', async () => {
    await open();
    expect(screen.queryByRole('button', { name: 'Mark read' })).toBeNull();
    const all = /** @type {HTMLInputElement} */ (screen.getByRole('checkbox', { name: 'Select all' }));
    tick('MarrowQuill: Thank you');
    expect(all.indeterminate).toBe(true);
    for (const verb of ['Mark read', 'Mark unread', 'Delete']) expect(button(verb)).toBeTruthy();
    fireEvent.click(all);
    expect(screen.getAllByRole('checkbox').every((c) => c.checked)).toBe(true);
    fireEvent.click(all);
    expect(screen.queryByRole('button', { name: 'Mark read' })).toBeNull();
  });

  it('what is ticked is acted on together, one call a source', async () => {
    const mail = await open();
    tick('Select all');
    await press('Mark read');
    expect(mail.setMyMailState.mock.calls).toEqual([['person', ['t1', 't2'], 'read'], ['reply', ['n1'], 'read'], ['site', ['direct-1'], 'read']]);
    expect(screen.queryByRole('button', { name: 'Mark read' })).toBeNull(); // done: the ticks go
  });

  it('"Archive" takes the row out of the inbox at once', async () => {
    const mail = mailBox(ALL, { setMyMailState: vi.fn(() => new Promise(() => {})) });
    await open(mail);
    tick('MarrowQuill: Thank you');
    await press(screen.getAllByRole('button', { name: 'Archive' })[1]);
    expect(lastState(mail)).toEqual(['person', ['t2'], 'archived']);
    expect(names()).toEqual(['BenOfTheHill', 'BenOfTheHill', 'SettlementForge']);
  });

  it('"Delete" asks first: Cancel keeps, Delete sends; one conversation and several read their own words', async () => {
    const mail = await open();
    tick('MarrowQuill: Thank you');
    await press('Delete');
    let question = screen.getByRole('group', { name: 'Delete this conversation?' });
    expect(question.textContent).toContain('Only your copy goes.');
    await press(within(question).getByRole('button', { name: 'Cancel' }));
    expect(mail.setMyMailState).not.toHaveBeenCalled();
    tick('BenOfTheHill: Your crisis');
    tick('SettlementForge: A note about your gallery item');
    await press('Delete');
    question = screen.getByRole('group', { name: 'Delete the 3 you selected?' });
    expect(question.textContent).toContain('Only your copies go.');
    await press(within(question).getByRole('button', { name: 'Delete' }));
    expect(mail.setMyMailState.mock.calls).toEqual([['person', ['t1', 't2'], 'deleted'], ['site', ['direct-1'], 'deleted']]);
  });

  it('Sent offers Delete alone and no sources; Archive offers "Move to inbox"', async () => {
    const mail = await open(mailBox(ALL, { listMyMail: vi.fn(async ({ folder }) => ({ rows: folder === 'inbox' ? ALL : [{ ...OTHER, archived: folder === 'archive' }], next: null })) }));
    await press('Sent');
    expect(mail.listMyMail).toHaveBeenLastCalledWith({ folder: 'sent', source: null });
    expect(screen.queryByRole('button', { name: 'Other people' })).toBeNull();
    tick('MarrowQuill: Thank you');
    expect(button('Delete')).toBeTruthy();
    for (const verb of ['Mark read', 'Mark unread', 'Move to inbox']) expect(screen.queryByRole('button', { name: verb })).toBeNull();
    await press('Archive');
    expect(button('Other people')).toBeTruthy();
    tick('MarrowQuill: Thank you');
    expect(screen.getAllByRole('button', { name: 'Archive' })).toHaveLength(1); // the folder alone
    await press('Move to inbox');
    expect(lastState(mail)).toEqual(['person', ['t2'], 'inbox']);
  });

  it('an act refused says so, and the ticks stay', async () => {
    await open(mailBox(ALL, { setMyMailState: refuse('other') }));
    tick('MarrowQuill: Thank you');
    await press('Mark unread');
    expect(screen.getByRole('alert').textContent).toBe('This was not changed. Try again.');
    expect(screen.getByRole('checkbox', { name: 'MarrowQuill: Thank you' }).checked).toBe(true);
  });

  it('each folder with nothing in it reads its own sentence', async () => {
    await open(mailBox());
    expect(screen.getByText('No messages. What people and SettlementForge write to you, and replies to your comments, appear here.')).toBeTruthy();
    await press('Sent');
    expect(screen.getByText('No sent messages.')).toBeTruthy();
    await press('Archive');
    expect(screen.getByText('Nothing archived.')).toBeTruthy();
  });
});

describe('a conversation', () => {
  const thread = async (over = {}, more = {}) => {
    const mail = await open(mailBox(ALL, { getMyMailThread: vi.fn().mockResolvedValue({ ...THREAD, ...over }), ...more }));
    await press(/^BenOfTheHill: Your crisis/);
    return mail;
  };

  it('stands oldest message first, each with its writer and words, cleaned as they are shown', async () => {
    await thread({ messages: [THREAD.messages[0], { ...THREAD.messages[1], body: '<p onclick="x()">I ran it <a href="https://x.test">last night</a><img src=x></p>' }] });
    const items = screen.getAllByRole('listitem');
    expect(items.map((li) => li.querySelector('strong').textContent)).toEqual(['You', 'BenOfTheHill']);
    expect(items[1].querySelector('.mail-words').innerHTML).toBe('<p>I ran it last night</p>');
    expect(screen.getByRole('heading', { name: 'Your crisis' })).toBe(document.activeElement);
    expect(within(items[0]).queryByRole('button', { name: 'Report' })).toBeNull(); // not on one's own
    expect(within(items[1]).getByRole('button', { name: 'Report' })).toBeTruthy();
  });

  it('"Reply" opens the writing area; an answer sent goes into the conversation and says "Sent."', async () => {
    const mail = await thread();
    await press('Reply');
    expect(screen.queryByLabelText('To')).toBeNull();
    await type('<p>Of course.</p>');
    await press('Send');
    expect(mail.sendPrivateMessage).toHaveBeenCalledWith(expect.objectContaining({ thread: 't1', to: null, subject: null, body: '<p>Of course.</p>', forward: null }));
    expect(screen.getByText('Sent.')).toBeTruthy();
    expect(mail.getMyMailThread).toHaveBeenCalledTimes(2);
    expect(button('Reply')).toBeTruthy();
  });

  it.each([['Mark unread', 'unread'], ['Archive', 'archived']])('"%s" acts on it and goes back to the list, onto its row', async (verb, state) => {
    const mail = await thread();
    await press(verb);
    expect(lastState(mail)).toEqual(['person', ['t1'], state]);
    expect(screen.queryByRole('button', { name: 'Back to messages' })).toBeNull();
    expect(button('Write a message')).toBeTruthy();
  });

  it('"Delete" asks "Delete this conversation?"', async () => {
    const mail = await thread();
    await press('Delete');
    const question = screen.getByRole('group', { name: 'Delete this conversation?' });
    await press(within(question).getByRole('button', { name: 'Delete' }));
    expect(lastState(mail)).toEqual(['person', ['t1'], 'deleted']);
  });

  it('"Block" asks by name, says how to write again, and no more can be written there', async () => {
    const mail = await thread();
    await press('Block');
    const question = screen.getByRole('group', { name: 'Block BenOfTheHill?' });
    expect(question.textContent).toContain("Neither of you can write to the other, and they are not told.");
    await press(within(question).getByRole('button', { name: 'Block' }));
    expect(mail.blockPersonInMail).toHaveBeenCalledWith('t1');
    expect(screen.getByText('You blocked BenOfTheHill. To write again, unblock them at the foot of Messages.')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Reply' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Block' })).toBeNull();
  });

  it('"Report" sends a reason and a note, then "Reported. Staff can read this message."', async () => {
    const mail = await thread();
    await press('Report');
    expect(screen.getByLabelText('Reason')).toBe(document.activeElement);
    fireEvent.change(screen.getByLabelText('Reason'), { target: { value: 'private_information' } });
    fireEvent.change(screen.getByLabelText('Notes'), { target: { value: 'See above.' } });
    await press('Send report');
    expect(mail.reportPrivateMessage).toHaveBeenCalledWith('m2', 'private_information', 'See above.');
    expect(screen.getByText('Reported. Staff can read this message.')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Report' })).toBeNull();
  });

  it('a report refused by the hour\'s limit says the limit\'s sentence and keeps the form', async () => {
    await thread({}, { reportPrivateMessage: refuse('mail_limit_report') });
    await press('Report');
    await press('Send report');
    expect(screen.getByRole('alert').textContent).toBe('The report was not sent: too many this hour. Try again later.');
    expect(button('Send report')).toBeTruthy();
  });

  it('a person who gets nothing any more: one sentence, no Reply', async () => {
    await thread({ canWrite: false });
    expect(screen.getByText("This person cannot receive messages right now.")).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Reply' })).toBeNull();
  });

  it('one who waits for the answer: the line, no Reply; a word on who may write is not said beside it', async () => {
    await thread({ waits: true, canWrite: false });
    expect(screen.getByText('You can write again once BenOfTheHill answers.')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Reply' })).toBeNull();
    expect(screen.queryByText(/cannot receive messages/)).toBeNull();
  });

  it('one written to by their public name: the line above the actions, and Reply; blocked, neither', async () => {
    await thread({ byName: true });
    const line = screen.getByText("BenOfTheHill found you by your public name and cannot write again until you answer.");
    expect(line.compareDocumentPosition(button('Reply')) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    await press('Back to messages');
    cleanup();
    await thread({ byName: true, waits: true, blocked: true, canWrite: false });
    expect(screen.getByRole('heading', { name: 'Your crisis' })).toBeTruthy();
    expect(screen.queryByText(/found you by|once BenOfTheHill/)).toBeNull();
  });

  it('a forwarded message that has no subject draws no line for one', async () => {
    await thread({ messages: [
      { ...THREAD.messages[1], forwarded: { gone: false, from: 'Ann_Writes', at: '2026-12-20T08:00:00Z', subject: null, body: '<p>She is yours.</p>' } }] });
    const copy = screen.getByRole('region', { name: 'Forwarded message' });
    expect(copy.textContent).toMatch(/^Forwarded messageFrom Ann_Writes, 20 Dec 2026, \d\d:\d\dShe is yours\.$/);
    expect(copy.querySelector('.mail-forwarded__subject')).toBeNull();
  });

  it('a message forwarded shows who first wrote it; a copy gone says so', async () => {
    await thread({ messages: [
      { ...THREAD.messages[1], forwarded: { gone: false, from: 'Ann_Writes', at: '2026-12-20T08:00:00Z', subject: 'The reeve', body: '<p>She is yours.</p>' } },
      { ...THREAD.messages[1], id: 'm3', forwarded: { gone: true } }] });
    const copy = screen.getByRole('region', { name: 'Forwarded message' });
    expect(copy.textContent).toMatch(/From Ann_Writes, 20 Dec 2026, \d\d:\d\dThe reeveShe is yours\.$/);
    expect(screen.getByText('The forwarded message is gone: its writer closed their account.')).toBeTruthy();
    // sent on, the first goes as its first writer's; the second, its copy gone, as its own words (the server's own reading)
    await press(screen.getAllByRole('button', { name: 'Forward' })[0]);
    expect(screen.getByRole('region', { name: 'Forwarded message' }).textContent).toMatch(/^Forwarded messageFrom Ann_Writes, .*She is yours\.$/);
    await press('Cancel');
    await press(screen.getAllByRole('button', { name: 'Forward' })[1]);
    expect(screen.getByRole('region', { name: 'Forwarded message' }).textContent).toMatch(/^Forwarded messageFrom BenOfTheHill, .*I ran it last night\.$/);
  });
});

describe('writing', () => {
  const write = async (over = {}) => {
    const mail = await open(mailBox(ALL, { findPersonToWrite: vi.fn().mockResolvedValue('BenOfTheHill'), ...over }));
    await press('Write a message');
    return mail;
  };
  const fill = async ({ subject = 'A question', body = '<p>Who holds the key?</p>' } = {}) => {
    fireEvent.change(screen.getByLabelText('To'), { target: { value: 'sf-1234567' } });
    await press('Find');
    fireEvent.change(screen.getByLabelText('Subject'), { target: { value: subject } });
    await type(body);
  };

  it('begins at "To"; Find names the person; Send sends it by the ID and goes back to the list with "Sent."', async () => {
    const mail = await write();
    const to = /** @type {HTMLInputElement} */ (screen.getByLabelText('To'));
    expect(to).toBe(document.activeElement);
    expect(to.placeholder).toBe('Public name or account ID');
    expect(to.getAttribute('autocapitalize')).toBe('none');
    expect(button('Send').disabled).toBe(true);
    await fill();
    expect(mail.findPersonToWrite).toHaveBeenCalledWith('sf-1234567');
    expect(screen.getByText('BenOfTheHill')).toBeTruthy();
    await press('Send');
    expect(mail.sendPrivateMessage).toHaveBeenCalledWith(expect.objectContaining({ to: 'sf-1234567', thread: null, subject: 'A question', body: '<p>Who holds the key?</p>' }));
    expect(screen.getByRole('status').textContent).toBe('Sent.');
    expect(names()).toHaveLength(4);
  });

  it('the lookup that finds nobody has one sentence, and the ID changed takes the name away', async () => {
    const find = vi.fn().mockResolvedValueOnce(null).mockResolvedValueOnce('BenOfTheHill');
    await write({ findPersonToWrite: find });
    const to = screen.getByLabelText('To');
    fireEvent.change(to, { target: { value: 'SF-0000000' } });
    await act(async () => { fireEvent.submit(to.closest('form')); }); // Enter, as Find
    expect(screen.getByRole('alert').textContent).toBe("No one found. Check the spelling. Some people do not take messages.");
    fireEvent.change(to, { target: { value: 'SF-1234567' } });
    expect(screen.queryByRole('alert')).toBeNull();
    await press('Find');
    expect(screen.getByText('BenOfTheHill')).toBeTruthy();
    fireEvent.change(to, { target: { value: 'SF-1234568' } });
    expect(screen.queryByText('BenOfTheHill')).toBeNull();
    expect(button('Send').disabled).toBe(true);
  });

  it('the send that finds nobody reads the lookup\'s sentence, letter for letter', () => {
    expect(refusalWords('mail_not_found')).toBe("No one found. Check the spelling. Some people do not take messages.");
  });

  it.each([
    ['mail_off', '“Who can write to you” is set to “No one”, so you cannot write either. Change it at the foot of Messages.'],
    ['mail_wait', "You have already written to this person. You can write again once they answer."],
    ['mail_closed', "This person cannot receive messages right now."],
    ['mail_limit_new', "Your message was not sent: 10 new people in 24 hours is the limit. Try again later."],
    ['mail_limit', 'Your message was not sent: too many this hour. Try again later.'],
    ['mail_body', 'Write a message of 5,000 characters or fewer.'],
    ['mail_subject', 'Write a subject of 80 characters or fewer.'],
    ['mail_gone', 'This conversation is gone, so nothing was sent.'],
    ['other', "Your message was not sent. Try again."],
  ])('refused with %s, it says so and keeps every word written', async (code, sentence) => {
    await write({ sendPrivateMessage: refuse(code) });
    await fill();
    await press('Send');
    expect(screen.getByRole('alert').textContent).toBe(sentence);
    expect(editor().textContent).toBe('Who holds the key?');
    expect(button('Send').disabled).toBe(false);
  });

  it('the same words sent again carry the same key; other words a new one', async () => {
    const send = vi.fn().mockRejectedValueOnce(new MailError('other')).mockRejectedValueOnce(new MailError('other')).mockResolvedValue({ thread: 't', message: 'm', at: '' });
    await write({ sendPrivateMessage: send });
    await fill();
    await press('Send');
    await press('Send');
    await type('<p>Another.</p>');
    await press('Send');
    const keys = send.mock.calls.map(([m]) => m.key);
    expect(keys[0]).toBe(keys[1]);
    expect(keys[2]).not.toBe(keys[0]);
  });

  it('no subject, or no words, is stopped here with its own sentence', async () => {
    const mail = await write();
    await fill({ subject: ' ' });
    await press('Send');
    expect(screen.getByRole('alert').textContent).toBe('Write a subject of 80 characters or fewer.');
    fireEvent.change(screen.getByLabelText('Subject'), { target: { value: 'A' } });
    await type('<p> </p>');
    await press('Send');
    expect(screen.getByRole('alert').textContent).toBe('Write a message of 5,000 characters or fewer.');
    expect(mail.sendPrivateMessage).not.toHaveBeenCalled();
  });

  it('the subject holds 80 characters and counts them; at the limit it says so (the owner, 2026-12-23)', async () => {
    await write();
    const line = /** @type {HTMLInputElement} */ (screen.getByLabelText('Subject'));
    const count = () => document.getElementById(/** @type {string} */ (line.getAttribute('aria-describedby'))).textContent;
    expect(line.maxLength).toBe(80);
    expect(count()).toBe('0 / 80');
    fireEvent.change(line, { target: { value: 'A question' } });
    expect(count()).toBe('10 / 80');
    fireEvent.change(line, { target: { value: 'x'.repeat(80) } });
    expect(count()).toBe('The limit is 80 characters. Anything past it is cut. 80 / 80');
  });

  it('a draft half written asks before it is left; nothing written is left at once', async () => {
    await write();
    await press('Cancel');
    expect(screen.queryByLabelText('To')).toBeNull();
    await press('Write a message');
    await type('<p>Half a thought</p>');
    await press('Cancel');
    const question = screen.getByRole('group', { name: 'Leave this page?' });
    await press(within(question).getByRole('button', { name: 'Keep writing' }));
    expect(editor().textContent).toBe('Half a thought');
    await press('Cancel');
    await press('Discard message');
    expect(screen.queryByRole('textbox', { name: 'Message' })).toBeNull();
    expect(names()).toHaveLength(4);
  });

  it('the editor has a quote and no link', async () => {
    await write();
    for (const tool of ['Bold', 'Italic', 'Underline', 'Quote', 'Clear formatting']) expect(button(tool)).toBeTruthy();
    expect(screen.queryByRole('button', { name: /link/i })).toBeNull();
  });

  it('a forward carries the message under it, "From <name>, <date>", and sends which message it is', async () => {
    const mail = await open(mailBox(ALL, { findPersonToWrite: vi.fn().mockResolvedValue('MarrowQuill') }));
    await press(/^BenOfTheHill: Your crisis/);
    await press(screen.getAllByRole('button', { name: 'Forward' })[1]);
    expect(screen.getByRole('region', { name: 'Forwarded message' }).textContent).toMatch(/From BenOfTheHill, 22 Dec 2026, \d\d:\d\dI ran it last night\.$/); // a person's message goes without its subject
    expect(document.querySelector('.mail-forwarded__subject')).toBeNull();
    expect(screen.getByLabelText('Subject').value).toBe('Your crisis');
    fireEvent.change(screen.getByLabelText('To'), { target: { value: 'SF-2' } });
    await press('Find');
    await press('Send'); // the server takes no forward without words of one's own
    expect(screen.getByRole('alert').textContent).toBe('Write a message of 5,000 characters or fewer.');
    expect(mail.sendPrivateMessage).not.toHaveBeenCalled();
    await type('<p>See this.</p>');
    await press('Send');
    expect(mail.sendPrivateMessage).toHaveBeenCalledWith(expect.objectContaining({ to: 'SF-2', forward: { source: 'person', id: 'm2' } }));
  });

  it('a message of the site is forwarded as plain words', async () => {
    const mail = await open(mailBox(ALL, { findPersonToWrite: vi.fn().mockResolvedValue('MarrowQuill') }));
    await press(/^SettlementForge: /);
    await press('Forward');
    expect(screen.getByRole('region', { name: 'Forwarded message' }).textContent).toContain('<img src=x onerror=alert(1)>');
    expect(document.querySelector('img')).toBeNull();
    fireEvent.change(screen.getByLabelText('To'), { target: { value: 'SF-2' } });
    await press('Find');
    await type('<p>See this.</p>');
    await press('Send');
    expect(mail.sendPrivateMessage).toHaveBeenCalledWith(expect.objectContaining({ forward: { source: 'site', id: 'direct-1' } }));
  });
});

describe('the foot', () => {
  it('who can write: three choices, one pressed, each with its line', async () => {
    const mail = await open();
    expect(screen.getByRole('heading', { name: 'Who can write to you' })).toBeTruthy();
    const group = screen.getByRole('group', { name: 'Who can write to you' });
    const [anyone, byId, no] = within(group).getAllByRole('button');
    const pressed = () => within(group).getAllByRole('button').map((b) => [b.textContent, b.getAttribute('aria-pressed')]);
    expect(pressed()).toEqual([['Anyone', 'true'], ['People with my account ID', 'false'], ['No one', 'false']]);
    expect(screen.getByText('People can find you by your public name, Ann_Writes, or by your account ID.')).toBeTruthy();
    await press(anyone);
    expect(mail.setMyMailFrom).not.toHaveBeenCalled(); // already so
    await press(byId);
    expect(mail.setMyMailFrom).toHaveBeenLastCalledWith('id');
    expect(pressed().map(([, on]) => on)).toEqual(['false', 'true', 'false']);
    expect(screen.getByText('Only people who have your account ID can start a conversation with you.')).toBeTruthy();
    await press(no);
    expect(mail.setMyMailFrom).toHaveBeenLastCalledWith('nobody');
    expect(screen.getByText("No one can find you or write to you, and you cannot write to anyone. SettlementForge can still write to you.")).toBeTruthy();
    await press('Write a message');
    expect(screen.getByRole('alert').textContent).toBe('“Who can write to you” is set to “No one”, so you cannot write either. Change it at the foot of Messages.');
    await press(anyone);
    expect(mail.setMyMailFrom).toHaveBeenLastCalledWith('anyone');
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('a choice that does not change stays where it was and says so', async () => {
    await open(mailBox(ALL, { setMyMailFrom: refuse('other') }));
    await press('No one');
    expect(button('Anyone').getAttribute('aria-pressed')).toBe('true');
    expect(screen.getByRole('alert').textContent).toBe('This was not changed. Try again.');
  });

  it('one\'s own account ID, copied on the press', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal('navigator', { ...navigator, clipboard: { writeText } });
    await open();
    expect(screen.getByText('SF-7654321')).toBeTruthy();
    await press('Copy');
    expect(writeText).toHaveBeenCalledWith('SF-7654321');
    expect(button('Copied')).toBeTruthy();
    vi.unstubAllGlobals();
  });

  it('the people blocked, each with Unblock; with none, no such part', async () => {
    const mail = await open(mailBox(ALL, { listMyMailBlocks: vi.fn().mockResolvedValue([{ id: 'b1', name: 'GrimTuesday' }]) }));
    expect(screen.getByText('GrimTuesday')).toBeTruthy();
    await press('Unblock GrimTuesday');
    expect(mail.unblockPersonInMail).toHaveBeenCalledWith('b1');
    expect(screen.queryByText('GrimTuesday')).toBeNull();
    expect(screen.queryByRole('heading', { name: 'Blocked' })).toBeNull();
  });
});

describe('keyboard and labels', () => {
  it('back from a conversation the keyboard stands on the row it opened', async () => {
    await open();
    await press(/^MarrowQuill: Thank you$/);
    await press('Back to messages');
    expect(document.activeElement).toBe(button(/^MarrowQuill: Thank you$/));
  });
  it('every press and every field of the list, a conversation and the writing page has a name', async () => {
    const nameless = () => [...document.querySelectorAll('.mail button, .mail a, .mail input, .mail select, .mail textarea, .mail [contenteditable]')]
      .filter((el) => !(el.getAttribute('aria-label') || el.textContent.trim()));
    await open();
    expect(document.querySelectorAll('.mail button').length).toBeGreaterThan(8);
    expect(nameless()).toEqual([]);
    await press(/^BenOfTheHill: Your crisis/);
    expect(nameless()).toEqual([]);
    await press('Report');
    expect(nameless()).toEqual([]);
    await press('Reply');
    expect(nameless()).toEqual([]);
  });
  it('one thing of the site is a message, not a conversation', () => {
    expect(deleteWords(1, false).title).toBe('Delete this message?');
    expect(deleteWords(1).title).toBe('Delete this conversation?');
  });
});

describe('what is counted', () => {
  const counted = () => usedTool.mock.calls;
  it('an answer, a forward, a new message, a block, a report and the choice of who can write: a code each, never a word, a name or an ID', async () => {
    await open(mailBox(ALL, { findPersonToWrite: vi.fn().mockResolvedValue('MarrowQuill') }));
    await press(/^BenOfTheHill: Your crisis/);
    await press('Report');
    await press('Send report');
    await press('Reply');
    await type('<p>Of course.</p>');
    await press('Send');
    await press('Block');
    await press(within(screen.getByRole('group', { name: 'Block BenOfTheHill?' })).getByRole('button', { name: 'Block' }));
    await press(screen.getAllByRole('button', { name: 'Forward' })[0]);
    fireEvent.change(screen.getByLabelText('To'), { target: { value: 'SF-2' } });
    await press('Find');
    await type('<p>See this.</p>');
    await press('Send');
    await press('Write a message');
    fireEvent.change(screen.getByLabelText('To'), { target: { value: 'SF-2' } });
    await press('Find');
    fireEvent.change(screen.getByLabelText('Subject'), { target: { value: 'A' } });
    await type('<p>B</p>');
    await press('Send');
    await press('People with my account ID'); // between these two nothing is counted
    await press('Anyone');
    await press('No one');
    await press('People with my account ID');
    expect(counted()).toEqual(['reported', 'answered', 'blocked', 'forwarded', 'sent', 'switched_off', 'switched_on'].map((act_) => ['messages', act_]));
  });
  it('a refusal is not counted, nor is reading, marking or deleting', async () => {
    await open(mailBox(ALL, { setMyMailFrom: refuse('other') }));
    await press('No one');
    tick('Select all');
    await press('Mark read');
    await press(/^MarrowQuill: Thank you$/);
    await press('Delete');
    await press('Delete');
    expect(counted()).toEqual([]);
  });
});

describe('the pause', () => {
  const LINE = "You cannot send private messages until your ticket SF-000123 is resolved.";
  const settings = (paused, over = {}) => vi.fn().mockResolvedValue({ messagesFrom: 'anyone', accountId: 'SF-7654321', publicName: 'Ann_Writes', paused, ...over });
  const none = (...words) => { for (const w of words) expect(screen.queryByRole('button', { name: w })).toBeNull(); };
  const lines = () => screen.queryAllByRole('status').filter((el) => el.textContent === LINE);
  /** The line stands once, and its press is Account, Support. */
  const stands = async () => {
    expect(lines()).toHaveLength(1);
    toTicket.mockClear();
    await press('See your tickets');
    expect(toTicket).toHaveBeenCalledTimes(1);
  };

  it('stands in the place of the writing area; the list, the folders and the foot stand as they were', async () => {
    const mail = await open(mailBox(ALL, { getMyMailSettings: settings('SF-000123') }));
    expect(names()).toHaveLength(4);
    expect(lines()).toHaveLength(0);
    expect(button('Anyone')).toBeTruthy();
    await press('Write a message');
    await stands();
    expect(screen.queryByRole('textbox')).toBeNull();
    none('Send', 'Find');
    await press('Back to messages');
    expect(names()).toHaveLength(4);
    expect(mail.findPersonToWrite).not.toHaveBeenCalled();
  });

  it('stands in the place of Reply and Forward in a conversation; the rest can be done as before', async () => {
    const mail = await open(mailBox(ALL, { getMyMailSettings: settings('SF-000123') }));
    await press(/^BenOfTheHill: Your crisis/);
    await stands();
    none('Reply', 'Forward');
    for (const w of ['Report', 'Mark unread', 'Delete', 'Block']) expect(button(w)).toBeTruthy();
    await press('Archive');
    expect(lastState(mail)).toEqual(['person', ['t1'], 'archived']);
  });

  it('stands in the place of Forward under a message of the site; "Reply in Support" stands', async () => {
    await open(mailBox(ALL, { getMyMailSettings: settings('SF-000123') }));
    await press(/^SettlementForge: A note about your gallery item/);
    await stands();
    none('Forward');
    expect(button('Reply in Support')).toBeTruthy();
  });

  it('says one thing where the other person has not answered either', async () => {
    await open(mailBox(ALL, { getMyMailSettings: settings('SF-000123'), getMyMailThread: vi.fn().mockResolvedValue({ ...THREAD, waits: true }) }));
    await press(/^BenOfTheHill: Your crisis/);
    await stands();
    expect(screen.queryByText('You can write again once BenOfTheHill answers.')).toBeNull();
  });

  it('begins with the answer of the send that started it: that message is sent, and no other can be written', async () => {
    await open(mailBox(ALL, { sendPrivateMessage: vi.fn().mockResolvedValue({ thread: 't1', message: 'm9', at: 'x', paused: 'SF-000123' }) }));
    await press(/^BenOfTheHill: Your crisis/);
    await press('Reply');
    await type('<p>Come and play on Friday.</p>');
    await press('Send');
    expect(screen.getByText('Sent.')).toBeTruthy();
    await stands();
    none('Reply', 'Forward');
    await press('Back to messages');
    await press('Write a message');
    await stands();
  });

  it('a send refused by it asks for the ticket\'s number, and the line takes the place of the writing area', async () => {
    const asked = settings(null);
    const mail = await open(mailBox(ALL, { getMyMailSettings: asked, sendPrivateMessage: refuse('mail_paused') }));
    await press(/^BenOfTheHill: Your crisis/);
    await press('Reply');
    await type('<p>Come and play on Friday.</p>');
    asked.mockResolvedValue({ messagesFrom: 'anyone', accountId: 'SF-7654321', publicName: 'Ann_Writes', paused: 'SF-000123' });
    await press('Send');
    await stands();
    expect(screen.queryByRole('textbox')).toBeNull();
    expect(mail.sendPrivateMessage).toHaveBeenCalledTimes(1);
    await press('Back to messages'); // nothing is left to ask about
    expect(names()).toHaveLength(4);
  });

  it('over, everything is there again', async () => {
    await open();
    await press('Write a message');
    expect(button('Find')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'See your tickets' })).toBeNull();
  });
});

describe('opened by an address that carries a public name', () => {
  const find = () => vi.fn().mockResolvedValue('MarrowQuill');
  const here = () => window.history.state?.screens?.messages;
  beforeEach(() => { window.history.replaceState(null, '', '/account?section=messages&to=marrowquill'); });
  afterEach(() => { window.history.replaceState(null, '', '/'); });

  it('the writing page with the name filled in, looked up once, shown in its true spelling; nothing is sent', async () => {
    const mail = await open(mailBox(ALL, { findPersonToWrite: find() }), 'marrowquill');
    expect(/** @type {HTMLInputElement} */ (screen.getByLabelText('To')).value).toBe('marrowquill');
    expect(screen.getByText('MarrowQuill')).toBeTruthy();
    expect(mail.findPersonToWrite.mock.calls).toEqual([['marrowquill']]);
    expect(mail.sendPrivateMessage).not.toHaveBeenCalled();
    await press('Cancel'); // nothing was written: nothing is asked
    expect(names()).toHaveLength(4);
  });

  it('loaded again it stands where it stood: the writing page, or the list once it was left', async () => {
    await open(mailBox(ALL, { findPersonToWrite: find() }), 'marrowquill');
    expect(here()).toMatchObject({ at: 'inbox|||write@marrowquill', n: 0 });
    cleanup();
    await open(mailBox(ALL, { findPersonToWrite: find() }), 'marrowquill');
    expect(screen.getByText('MarrowQuill')).toBeTruthy();
    await press('Cancel');
    cleanup();
    await open(mailBox(ALL, { findPersonToWrite: find() }), 'marrowquill');
    expect(names()).toHaveLength(4);
  });

  it('nobody found says so; with "No one" chosen it says what to choose; a thing that is no public name opens the list', async () => {
    await open(mailBox(ALL), 'marrowquill');
    expect(screen.getByRole('alert').textContent).toBe("No one found. Check the spelling. Some people do not take messages.");
    cleanup();
    window.history.replaceState(null, '', '/account?section=messages&to=marrowquill');
    await open(mailBox(ALL, { getMyMailSettings: vi.fn().mockResolvedValue({ messagesFrom: 'nobody', accountId: 'SF-7654321', publicName: 'Ann_Writes' }) }), 'marrowquill');
    expect(screen.getByRole('alert').textContent).toBe('“Who can write to you” is set to “No one”, so you cannot write either. Change it at the foot of Messages.');
    cleanup();
    window.history.replaceState(null, '', '/');
    await open(mailBox(ALL), 'SF-1234567');
    expect(names()).toHaveLength(4);
  });
});

describe('the browser\'s Back', () => {
  /** One press of the browser's Back (or Forward), waited for. */
  const walk = (n = -1) => act(async () => {
    const came = new Promise((done) => { window.addEventListener('popstate', done, { once: true }); });
    window.history.go(n);
    await came;
    await new Promise((done) => { setTimeout(done, 30); });
  });
  const settled = () => act(async () => { await new Promise((done) => { setTimeout(done, 30); }); });
  const folderOn = () => screen.getAllByRole('button').filter((b) => b.getAttribute('aria-pressed') === 'true' && !['Anyone', 'People with my account ID', 'No one'].includes(b.textContent)).map((b) => b.textContent.replace(/ ?\(.*/, ''));
  const here = () => window.history.state?.screens?.messages;

  it('a folder, a source, a conversation and the writing page: Back goes back one of them, Forward goes on', async () => {
    await open();
    await press('Archive');
    await press('Other people');
    expect(folderOn()).toEqual(['Archive', 'Other people']);
    await walk(); expect(folderOn()).toEqual(['Archive', 'All']);
    await walk(); expect(folderOn()).toEqual(['Inbox', 'All']);
    await press(/^BenOfTheHill: Your crisis/);
    expect(document.querySelector('.mail-thread')).toBeTruthy();
    await walk(); expect(names()).toHaveLength(4);
    await walk(1); expect(document.querySelector('.mail-thread')).toBeTruthy();
    await press(screen.getAllByRole('button', { name: 'Forward' })[0]);
    expect(screen.getByLabelText('To')).toBeTruthy();
    await walk(); expect(document.querySelector('.mail-thread')).toBeTruthy();
    await walk(1); expect(screen.getByRole('region', { name: 'Forwarded message' })).toBeTruthy();
    await walk(-2); expect(names()).toHaveLength(4);
    await press('Write a message');
    await walk(); expect(names()).toHaveLength(4);
  });

  it('a screen closed by its own press leaves no entry behind it', async () => {
    await open();
    await press('Sent');
    await press('Write a message');
    expect(here().n).toBe(2);
    await press('Cancel');
    await settled();
    expect(here()).toMatchObject({ n: 1, at: 'sent|||' });
    await walk(); expect(folderOn()).toEqual(['Inbox', 'All']);
    await press(/^BenOfTheHill: Your crisis/);
    await press('Back to messages');
    await settled();
    expect(here().n).toBe(0);
    expect(names()).toHaveLength(4);
  });

  it('a draft half written asks before Back leaves it', async () => {
    await open();
    await press('Write a message');
    await type('<p>Half a thought</p>');
    await walk();
    const question = () => screen.getByRole('group', { name: 'Leave this page?' });
    await press(within(question()).getByRole('button', { name: 'Keep writing' }));
    expect(editor().textContent).toBe('Half a thought');
    await walk();
    await press(within(question()).getByRole('button', { name: 'Discard message' }));
    await settled();
    expect(names()).toHaveLength(4);
    expect(here().n).toBe(0);
  });

  it('an answer half written asks too, and what is discarded ends on the list', async () => {
    await open();
    await press(/^BenOfTheHill: Your crisis/);
    await press('Reply');
    await type('<p>Half an answer</p>');
    await walk();
    await press(within(screen.getByRole('group', { name: 'Leave this page?' })).getByRole('button', { name: 'Discard message' }));
    await settled();
    expect(names()).toHaveLength(4);
  });

  it('a forward sent ends on the list and says so; Back from there is its conversation', async () => {
    await open(mailBox(ALL, { findPersonToWrite: vi.fn().mockResolvedValue('MarrowQuill') }));
    await press(/^BenOfTheHill: Your crisis/);
    await press(screen.getAllByRole('button', { name: 'Forward' })[1]);
    fireEvent.change(screen.getByLabelText('To'), { target: { value: 'SF-2' } });
    await press('Find');
    await type('<p>See this.</p>');
    await press('Send');
    await settled();
    expect(screen.getByText('Sent.')).toBeTruthy();
    expect(names()).toHaveLength(4);
    await walk(); expect(document.querySelector('.mail-thread')).toBeTruthy();
  });

  it('the page loaded again opens where it stood; a forward opens its conversation; the entry holds no word of a message', async () => {
    await open();
    await press(/^BenOfTheHill: Your crisis/);
    await press(screen.getAllByRole('button', { name: 'Forward' })[1]);
    expect(window.history.state).toEqual({ screens: { messages: { of: 'user-a', at: 'inbox||person:t1|write:m2', n: 2 } } });
    cleanup();
    await open();
    expect(document.querySelector('.mail-thread')).toBeTruthy();
    expect(screen.queryByLabelText('To')).toBeNull();
    expect(here().at).toBe('inbox||person:t1|');
  });

  it('another person signed in finds the list, not the screens of the one before', async () => {
    await open();
    await press(/^BenOfTheHill: Your crisis/);
    cleanup();
    storeState.auth.user.id = 'user-b';
    try { await open(); expect(names()).toHaveLength(4); } finally { storeState.auth.user.id = 'user-a'; }
  });
});
