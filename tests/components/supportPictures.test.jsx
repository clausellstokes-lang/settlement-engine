/** @vitest-environment jsdom */
/**
 * supportPictures.test.jsx: the pictures of a message to Support in the page (the owner's order of 2026-12-25): how each is made anew and
 * put up (lib/supportPictures.js), and the one part under the message on the Support page, in a new ticket, in a reply and in a thread.
 * jsdom draws no picture, so the canvas and the reading of a file are stood in for; e2e/support-pictures.spec.js has the real ones.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';

const USER = 'aaaaaaaa-0000-4000-8000-000000000001';
const NAME = new RegExp(`^${USER}/[0-9a-f-]{36}\\.jpg$`);
const mocks = vi.hoisted(() => ({
  state: { auth: { user: null }, generationId: 'gen-1', lastSeed: null, generatedAt: null },
  session: null, uploads: [], uploadError: null, insert: null, rpc: null, invoke: null, decode: null,
}));
vi.mock('../../src/store/index.js', () => {
  const useStore = (selector) => selector(mocks.state);
  useStore.getState = () => mocks.state;
  return { useStore };
});
vi.mock('../../src/lib/supabase.js', () => ({
  isConfigured: true,
  supabase: {
    auth: { getSession: async () => ({ data: { session: mocks.session } }) },
    storage: { from: (bucket) => ({ upload: async (name, blob, options) => { mocks.uploads.push({ bucket, name, blob, options }); return { error: mocks.uploadError }; } }) },
    from: () => ({ insert: (...a) => mocks.insert(...a) }),
    rpc: (...a) => mocks.rpc(...a),
    functions: { invoke: (...a) => mocks.invoke(...a) },
  },
}));
vi.mock('../../src/lib/avatarUpload.js', () => ({ decodeImageSource: (...a) => mocks.decode(...a) }));
vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => false }));

import FeedbackWidget from '../../src/components/FeedbackWidget.jsx';
import AccountTickets from '../../src/components/account/AccountTickets.jsx';
import SupportQueuePanel from '../../src/components/admin/SupportQueuePanel.jsx';
import { fittedSize, nothingWritten, remakePicture, uploadPictures } from '../../src/lib/supportPictures.js';

const file = (name, type = 'image/png') => new File(['x'], name, { type });
let drawn;
let sizeAt;
beforeEach(() => {
  Object.assign(mocks, { session: { user: { id: USER } }, uploads: [], uploadError: null });
  mocks.state.auth = { user: { id: USER, email: 'keeper@example.com' } };
  mocks.insert = vi.fn(async () => ({ error: null }));
  mocks.rpc = vi.fn(async () => ({ data: 'id', error: null }));
  mocks.decode = vi.fn(async () => ({ width: 800, height: 600 }));
  drawn = [];
  sizeAt = () => 1000;
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(function context() {
    const canvas = this;
    return { set fillStyle(v) { drawn.push(['ground', v]); }, fillRect: (...a) => drawn.push(['fill', ...a]), drawImage: (_s, ...a) => drawn.push(['draw', ...a, canvas.width, canvas.height]) };
  });
  vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation((done, type, quality) => {
    const size = sizeAt(quality);
    done(size === null ? null : Object.defineProperty(new Blob(['j'], { type }), 'size', { value: size }));
  });
  let n = 0;
  URL.createObjectURL = vi.fn(() => `blob:${n += 1}`);
  URL.revokeObjectURL = vi.fn();
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

const chooser = () => document.querySelector('input[type=file]');
const choose = async (...files) => { await act(async () => { fireEvent.change(chooser(), { target: { files } }); }); };
const chosen = () => screen.queryAllByRole('img').map((img) => img.getAttribute('alt'));
const write = (value) => fireEvent.change(screen.getByLabelText('Message'), { target: { value } });
const press = async (name) => { await act(async () => { fireEvent.click(screen.getByRole('button', { name })); }); };

describe('a picture is made anew', () => {
  it('fits 2000 px on its long side and is never made larger', () => {
    expect([fittedSize(4000, 1000), fittedSize(1000, 4000), fittedSize(2000, 2000), fittedSize(30, 20), fittedSize(9000, 1)])
      .toEqual([{ width: 2000, height: 500 }, { width: 500, height: 2000 }, { width: 2000, height: 2000 }, { width: 30, height: 20 }, { width: 2000, height: 1 }]);
  });

  it('is drawn on white and written as a JPEG, also where it is small enough already', async () => {
    const own = file('a.jpg', 'image/jpeg');
    const blob = await remakePicture(own);
    expect(blob).not.toBe(own);
    expect(blob.type).toBe('image/jpeg');
    expect(drawn).toEqual([['ground', 'white'], ['fill', 0, 0, 800, 600], ['draw', 0, 0, 800, 600, 800, 600]]);
  });

  it('is written coarser until it is within the 3 MB of the bucket, and refused where it never is', async () => {
    const asked = [];
    sizeAt = (quality) => { asked.push(quality); return quality > 0.6 ? 4 * 1024 * 1024 : 2 * 1024 * 1024; };
    expect((await remakePicture(file('a.png'))).size).toBe(2 * 1024 * 1024);
    expect(asked).toEqual([0.9, 0.75, 0.5]);
    sizeAt = () => 4 * 1024 * 1024;
    await expect(remakePicture(file('a.png'))).rejects.toThrow();
    sizeAt = () => null;
    await expect(remakePicture(file('a.png'))).rejects.toThrow();
  });
});

describe('the pictures go up', () => {
  const two = [{ id: 'one', blob: new Blob(['1']) }, { id: 'two', blob: new Blob(['2']) }];

  it("into the signed-in account's own folder, in their order, over nothing", async () => {
    expect(await uploadPictures(two)).toEqual([`${USER}/one.jpg`, `${USER}/two.jpg`]);
    expect(mocks.uploads.map(({ bucket, name, options }) => [bucket, name, options.contentType, options.upsert, options.cacheControl])).toEqual([
      ['support-pictures', `${USER}/one.jpg`, 'image/jpeg', false, '60'], ['support-pictures', `${USER}/two.jpg`, 'image/jpeg', false, '60']]);
  });

  it('one that is there from an earlier try is there; any other refusal fails the whole', async () => {
    mocks.uploadError = { statusCode: '409', message: 'The resource already exists' };
    expect(await uploadPictures(two)).toHaveLength(2);
    mocks.uploadError = { statusCode: '403', message: 'new row violates row-level security policy' };
    await expect(uploadPictures(two)).rejects.toMatchObject({ dayFull: false, cause: { statusCode: '403' } });
    mocks.session = null;
    await expect(uploadPictures(two)).rejects.toThrow('nobody is signed in');
  });

  it("the rule's refusal of an account that stands is the day's limit; of one that does not, or where that is not known, it is not", async () => {
    mocks.uploadError = { statusCode: '403', message: 'new row violates row-level security policy' };
    for (const [answer, full] of [[{ data: true }, true], [{ data: false }, false], [{ data: null, error: {} }, false]]) {
      mocks.rpc.mockResolvedValue(answer);
      await expect(uploadPictures(two)).rejects.toMatchObject({ dayFull: full });
    }
    expect(mocks.rpc).toHaveBeenLastCalledWith('account_is_active', { p_uid: USER });
    mocks.rpc.mockResolvedValue({ data: true });
    mocks.uploadError = { statusCode: '404', message: 'Bucket not found' };
    await expect(uploadPictures(two)).rejects.toMatchObject({ dayFull: false });
  });

  it('nothing was written where the server answered so, and only there', () => {
    const http = (status) => ({ context: { status } });
    for (const error of [http(429), http(422), http(403), { code: '42501' }, { code: 'P0001' }, { code: 'PGRST202' }]) expect(nothingWritten(error), JSON.stringify(error)).toBe(true);
    for (const error of [http(500), http(504), http(408), { code: '' }, { code: '23505' }, { code: '22023' }, new Error('no answer'), undefined]) expect(nothingWritten(error)).toBe(false);
  });
});

describe('the Support page', () => {
  it('adds one quiet line and nothing else; signed out there is none', () => {
    render(<FeedbackWidget />);
    expect(screen.getByRole('button', { name: 'Add pictures' }).getAttribute('aria-describedby')).toBe(screen.getByText('Optional, up to four.').id);
    expect(screen.queryByRole('list')).toBeNull();
    expect(chooser().accept).toBe('image/png,image/jpeg,image/webp');
    cleanup();
    mocks.state.auth = { user: null };
    render(<FeedbackWidget />);
    expect(screen.getByRole('link', { name: 'Sign in' })).toBeTruthy();
    expect(chooser()).toBeNull();
  });

  it('a chosen picture stands small with its name and its own Remove; taken off, the press goes back to Add pictures', async () => {
    render(<FeedbackWidget />);
    await choose(file('a.png'), file('b.webp', 'image/webp'));
    expect(chosen()).toEqual(['Picture 1, a.png', 'Picture 2, b.webp']);
    await press('Remove Picture 1, a.png');
    expect(chosen()).toEqual(['Picture 1, b.webp']);
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:1');
    expect(document.activeElement.textContent).toBe('Add pictures');
  });

  it('what is no picture, what cannot be read and a fifth are refused in one sentence; the good ones and the message stay', async () => {
    render(<FeedbackWidget />);
    write('It broke.');
    await choose(file('notes.pdf', 'application/pdf'), file('a.png'));
    expect(screen.getByRole('alert').textContent).toBe('“notes.pdf” is not a PNG, JPEG or WebP picture.');
    expect(chosen()).toEqual(['Picture 1, a.png']);
    mocks.decode.mockRejectedValueOnce(new Error('no'));
    await choose(file('broken.png'));
    expect(screen.getByRole('alert').textContent).toBe('“broken.png” could not be read as a picture.');
    await choose(file('b.png'));
    expect(screen.queryByRole('alert')).toBeNull();
    // two choices, the second made while the first is still being read: together they are counted
    await act(async () => {
      fireEvent.change(chooser(), { target: { files: [file('c.png')] } });
      fireEvent.change(chooser(), { target: { files: [file('d.png'), file('e.png')] } });
    });
    expect(chosen()).toEqual(['a', 'b', 'c', 'd'].map((n, i) => `Picture ${i + 1}, ${n}.png`));
    expect(screen.getByRole('alert').textContent).toBe('A message can carry four pictures.');
    expect(screen.getByLabelText('Message').value).toBe('It broke.');
  });

  it('nothing is sent while a picture is still being read', async () => {
    let read;
    mocks.decode.mockImplementationOnce(() => new Promise((done) => { read = () => done({ width: 1, height: 1 }); }));
    render(<FeedbackWidget />);
    write('It broke.');
    await choose(file('a.png'));
    expect(screen.getByRole('button', { name: 'Send' }).disabled).toBe(true);
    await act(async () => read());
    expect(screen.getByRole('button', { name: 'Send' }).disabled).toBe(false);
  });

  it('a dropped file is taken and kept from the browser; pasted words stay the browser\'s', async () => {
    render(<FeedbackWidget />);
    const field = screen.getByLabelText('Message');
    await act(async () => { expect(fireEvent.drop(field, { dataTransfer: { types: ['Files'], files: [file('a.png')] } })).toBe(false); });
    await act(async () => { expect(fireEvent.paste(field, { clipboardData: { types: ['Files'], files: [file('b.png')] } })).toBe(false); });
    await act(async () => { expect(fireEvent.paste(field, { clipboardData: { types: ['text/plain', 'Files'], files: [file('c.png')] } })).toBe(true); });
    await act(async () => { expect(fireEvent.drop(field, { dataTransfer: { types: ['text/plain'], files: [] } })).toBe(true); });
    expect(chosen()).toEqual(['Picture 1, a.png', 'Picture 2, b.png']);
  });

  it('sends the message once with its pictures, by the one call that keeps both', async () => {
    render(<FeedbackWidget />);
    write(' It broke. ');
    await choose(file('a.png'), file('b.png'));
    await press('Send');
    expect(await screen.findByText(/^Message sent\./)).toBeTruthy();
    expect(mocks.insert).not.toHaveBeenCalled();
    expect(mocks.rpc.mock.calls).toEqual([['send_support_message', {
      p_email: 'keeper@example.com', p_subject: 'Message from the Support page', p_message: 'It broke.', p_category: 'other', p_generation_ref: 'gen-1',
      p_pictures: mocks.uploads.map((u) => u.name) }]]);
    for (const { name } of mocks.uploads) expect(name).toMatch(NAME);
    await press('Send another');
    expect(chosen()).toEqual([]);
  });

  it('with no picture nothing goes up and the insert is the one that stood', async () => {
    render(<FeedbackWidget />);
    write('Thank you.');
    await press('Send');
    expect(mocks.insert.mock.calls).toEqual([[{ user_id: USER, email: 'keeper@example.com', subject: 'Message from the Support page', message: 'Thank you.', category: 'other', generation_ref: 'gen-1' }]]);
    expect([mocks.rpc.mock.calls, mocks.uploads]).toEqual([[], []]);
  });

  it('pictures that do not go up: no message is written, all of it stands, and the next try is under the same names', async () => {
    render(<FeedbackWidget />);
    write('It broke.');
    await choose(file('a.png'));
    mocks.uploadError = { statusCode: '403', message: 'no' };
    await press('Send');
    expect(screen.getByRole('alert').textContent).toBe('Nothing was sent, because the pictures did not go through. Try again, or remove them.');
    expect([mocks.rpc.mock.calls.length, chosen(), screen.getByLabelText('Message').value]).toEqual([0, ['Picture 1, a.png'], 'It broke.']);
    mocks.uploadError = null;
    await press('Send');
    expect(mocks.uploads[1].name).toBe(mocks.uploads[0].name);
    expect(mocks.rpc).toHaveBeenCalledTimes(1);
  });

  it('a day that is full is told as one', async () => {
    render(<FeedbackWidget />);
    write('It broke.');
    await choose(file('a.png'));
    mocks.uploadError = { statusCode: '403', message: 'new row violates row-level security policy' };
    mocks.rpc.mockResolvedValue({ data: true });
    await press('Send');
    expect(screen.getByRole('alert').textContent).toBe('Nothing was sent: too many pictures for one day. Remove them, or try again tomorrow.');
    expect(chosen()).toEqual(['Picture 1, a.png']);
  });

  it('a message the server refused: the next try is under the same names', async () => {
    render(<FeedbackWidget />);
    write('It broke.');
    await choose(file('a.png'));
    mocks.rpc.mockResolvedValueOnce({ data: null, error: { code: 'P0001', message: 'Too many support messages just now.' } });
    await press('Send');
    expect(screen.getByRole('alert').textContent).toBe('The message was not sent. Try again.');
    await press('Send');
    expect(mocks.rpc.mock.calls[1][1].p_pictures).toEqual(mocks.rpc.mock.calls[0][1].p_pictures);
  });

  it('a picture pasted while the message is on its way stays in the row; only those that went leave it', async () => {
    let answer;
    mocks.rpc.mockImplementationOnce(() => new Promise((done) => { answer = () => done({ data: 'id', error: null }); }));
    render(<FeedbackWidget />);
    write('It broke.');
    await choose(file('a.png'));
    await press('Send');
    await act(async () => { fireEvent.paste(screen.getByLabelText('Message'), { clipboardData: { types: ['Files'], files: [file('late.png')] } }); });
    await act(async () => answer());
    await press('Send another');
    expect(chosen()).toEqual(['Picture 1, late.png']);
    expect([mocks.uploads.length, URL.revokeObjectURL.mock.calls]).toEqual([1, [['blob:1']]]);
  });

  it('a message no answer came for: all of it stands, and the next try is under new names', async () => {
    render(<FeedbackWidget />);
    write('It broke.');
    await choose(file('a.png'));
    mocks.rpc.mockResolvedValueOnce({ data: null, error: { message: 'down' } });
    await press('Send');
    expect(screen.getByRole('alert').textContent).toBe('The message was not sent. Try again.');
    expect([chosen(), screen.getByLabelText('Message').value]).toEqual([['Picture 1, a.png'], 'It broke.']);
    await press('Send');
    expect(await screen.findByText(/^Message sent\./)).toBeTruthy();
    expect(mocks.uploads[1].name).not.toBe(mocks.uploads[0].name);
    expect(mocks.rpc.mock.calls[1][1].p_pictures).toEqual([mocks.uploads[1].name]);
  });
});

describe('Account and the desk', () => {
  const TICKET = { id: 't1', ticket_number: 'SF-000001', subject: 'Blank map', status: 'new', priority: 'normal' };
  const EVENTS = [{ id: 't1', author_role: 'user', kind: 'user_reply', visibility: 'user', body: 'Look.', pictures: ['https://f/1', 'https://f/2'] },
    { id: 'e1', author_role: 'support', kind: 'user_reply', visibility: 'user', body: 'Thank you.' }];
  let fail;
  beforeEach(() => {
    fail = null;
    mocks.invoke = vi.fn(async (_fn, { body }) => (body.action === fail ? { data: null, error: { message: 'down' } } : { data: { tickets: [TICKET], events: EVENTS }, error: null }));
  });
  const asked = (action) => mocks.invoke.mock.calls.map(([, { body }]) => body).filter((b) => b.action === action);
  const said = (name, value) => fireEvent.change(screen.getByRole('textbox', { name }), { target: { value } });

  it('a new ticket carries its pictures; one that was not created keeps them', async () => {
    render(<AccountTickets />);
    await screen.findByText('Blank map');
    await press('New ticket');
    said('Subject', 'Blank map'); said('Message', 'Look.');
    await choose(file('a.png'));
    fail = 'create_ticket';
    await press('Create ticket');
    expect(screen.getByRole('alert').textContent).toBe('Your ticket was not created. Try again.');
    expect(chosen()).toEqual(['Picture 1, a.png']);
    fail = null;
    await press('Create ticket');
    await waitFor(() => expect(asked('create_ticket')).toHaveLength(2));
    expect(asked('create_ticket')[1].pictures).toEqual([mocks.uploads[1].name]);
  });

  it('a reply carries its pictures; one without them asks what it asked before', async () => {
    render(<AccountTickets />);
    fireEvent.click(await screen.findByText('Blank map'));
    await screen.findByText('Thank you.');
    said('Your reply', 'Here.');
    await choose(file('a.png'));
    await press('Reply');
    said('Your reply', 'And that is all.');
    await press('Reply');
    expect(asked('reply_ticket')).toEqual([
      { action: 'reply_ticket', ticketId: 't1', body: 'Here.', pictures: [mocks.uploads[0].name] },
      { action: 'reply_ticket', ticketId: 't1', body: 'And that is all.' }]);
  });

  it.each([
    ["the person's own thread", <AccountTickets key="a" />, async () => {}],
    ["the staff's desk", <SupportQueuePanel key="b" />, async () => press('Show tickets')],
  ])('%s shows the pictures small, each opening whole in its place, one at a time', async (_name, part, begin) => {
    render(part);
    await begin();
    fireEvent.click(await screen.findByText('Blank map'));
    const [one, two] = [await screen.findByRole('button', { name: 'Picture 1 of 2' }), screen.getByRole('button', { name: 'Picture 2 of 2' })];
    const whole = () => screen.queryAllByRole('img', { name: /, whole$/ }).map((img) => img.getAttribute('src'));
    expect([whole(), one.getAttribute('aria-expanded')]).toEqual([[], 'false']);
    fireEvent.click(one);
    expect([whole(), one.getAttribute('aria-expanded')]).toEqual([['https://f/1'], 'true']);
    fireEvent.click(two);
    expect([whole(), one.getAttribute('aria-expanded')]).toEqual([['https://f/2'], 'false']);
    fireEvent.click(two);
    expect(whole()).toEqual([]);
  });
});
