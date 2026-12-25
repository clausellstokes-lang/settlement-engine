/** @vitest-environment jsdom */
/**
 * editPageSharing.test.jsx: THE COMMUNITY TAB'S "Sharing" (EDIT PAGE 1, unit U2; SECURITY CLASS BY GUARANTEE).
 *
 * What is guaranteed:
 *   G-P4  the Sharing form and its presses are offered to the maker alone: never on another person's settlement, never to a
 *         signed-out reader, never on a settlement not saved.
 *   G-P5  the status line is the server's answer (the chair's Z-3 point 3; U2f: `shared_page_status`, read as `shared` and
 *         `up_to_date` alone): "Your shared page is up to date." exactly when it answers so, the other line when it answers
 *         not; while it is not known, or the read fails, neither shows; the page computes no answer of its own (no read of
 *         the shared copy, no second cut). Asked when Sharing opens and once after each write, never on a timer, never while
 *         typing; a field typed and not yet kept, or another way chosen, reads as a change whatever it answers. Between presses the form promises nothing the server does
 *         not do: the switch and the fields are kept on the row with no press; only "Share" and "Update shared page"
 *         press; "Stop sharing" stops with no press.
 *   E10   the Gallery's filters read only generated facts that readers can see: never an edited word, never a closed thing.
 *   P1    on Private the form says what the private link withholds, and promises nothing of the secrets switch there.
 *   G-P10 THE PRESS OPENS NOTHING: the press writes no eye, no hide and no switch (its write carries the typed Sharing
 *         fields and the listing's facts); only an eye's own press and the switch's
 *         own press change what is hidden. The switch shows what the row holds; where that is not known, neither choice
 *         is chosen and the press is inert.
 *   U2g   "Preview as reader" is the server's answer for the way chosen (`preview_shared_page`), mapped by that way's own
 *         function and drawn by that way's own page; the page cuts nothing itself; the preview writes nothing.
 *   G-P1  in the preview no eye and no quill shows, and no word, mark, tooltip or spoken name says which parts were edited
 *         or hidden, whatever the answer carries.
 *   G-P9  no browser storage is read or written by the form, its words, its marks, its reads or its rule.
 */
import React, { act } from 'react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render, fireEvent, screen, waitFor } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

/** The calls the page sends: each row write and each server function, in order. */
const sent = [];
/** The row the maker's own read returns (with its copy). */
let ownRow = null;
/** U2f: the status read, asked apart from the writes, and what it answers. */
const asked = [];
const statusRead = vi.hoisted(() => ({ answer: { data: null, error: null }, preview: { data: null, error: null } }));
/** U2g: the preview read, asked apart. */
const previewAsked = [];
/** The Chronicle's line of a press, told apart from what the press itself sends (tests/store/chronicleSharing.test.jsx holds the line). */
const told = [];
vi.mock('../../src/lib/supabase.js', () => {
  const builder = (table) => {
    const b = { table };
    for (const m of ['select', 'eq', 'neq', 'in', 'order', 'range', 'limit', 'single', 'insert', 'delete', 'upsert']) b[m] = () => b;
    b.maybeSingle = () => Promise.resolve({ data: ownRow, error: null });
    b.update = (patch) => { sent.push({ write: table, patch }); return b; };
    b.then = (resolve) => resolve({ data: [], error: null, count: 0 });
    return b;
  };
  return {
    isConfigured: true,
    supabase: {
      from: (t) => builder(t),
      rpc: (name, args) => {
        if (name === 'shared_page_status') { asked.push(args); return Promise.resolve(statusRead.answer); }
        if (name === 'preview_shared_page') { previewAsked.push(args); return Promise.resolve(statusRead.preview); }
        if (name === 'add_settlement_change') { told.push(args); return Promise.resolve({ data: null, error: null }); }
        sent.push({ rpc: name, args }); return Promise.resolve({ data: name === 'update_shared_page' ? '2026-12-18T00:00:00Z' : 'zq-slug', error: null }); },
      auth: { getSession: () => Promise.resolve({ data: { session: null } }), onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) },
    },
  };
});

import MakerSharing from '../../src/components/gallery/MakerSharing.jsx';
import { PreviewHost } from './editPagePreviewHost.jsx';
import { leavePreview, takeForm } from '../../src/components/gallery/readerPreview.js';
import { makerCommunityPages, makerCommunityStands } from '../../src/components/gallery/MakerCommunity.jsx';
import { SHARING } from '../../src/copy/sharing.js';
import { t } from '../../src/copy/index.js';
import { fetchSharedPagePreview } from '../../src/lib/sharedPage.js';
import { fetchPublicDossier, fetchPartyLinkDossier } from '../../src/lib/gallery.js';
import { InRail, pressOf, pressOrNull } from './editTabsInRail.jsx';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';
// RE-AIMED (EDIT TABS 6, unit (a); the chair's word of 11:44 UTC on 2026-12-19): the page's presses are the bookmark's lines
// now; the page is mounted inside the bookmark (InRail) and each press found by its words there first (pressOf); every
// assertion letter for letter but where a line below says otherwise.

const ME = { user: { id: 'zq-maker' } };
const RECORD = { name: 'Zq Town', npcs: [{ id: 'zq-a', name: 'Zq Ada', secret: 'Zq hidden words' }] };
const HIDES = { $veil: { v: 1, deltas: [{ address: 'field:npc:zq-a:secret', hidden: true }] } };

/** A row shared Public whose copy is exactly what the row holds now. */
function sharedRow(over = {}) {
  const row = {
    data: RECORD, ai_data: null, gallery_share_narrated: false, gallery_share_dm: false, gallery_member_overrides: HIDES,
    campaign_state: null, dossier_edits: [], gallery_title: 'Zq title', gallery_summary: 'Zq summary', gallery_description: '<p>Zq</p>',
    gallery_image_url: null, gallery_image_alt: null, gallery_tags: [], is_public: true, public_slug: 'zq-slug', unlisted_slug: null,
  };
  const copy = {
    data: RECORD, ai_data: null, gallery_share_narrated: false, gallery_share_dm: false, gallery_member_overrides: HIDES,
    campaign_state: null, dossier_edits: [], gallery_title: 'Zq title', gallery_summary: 'Zq summary', gallery_description: '<p>Zq</p>',
    gallery_image_url: null, gallery_image_alt: null, gallery_tags: [],
  };
  return { ...row, shared_copy: copy, shared_at: '2026-12-18T00:00:00Z', ...over };
}

beforeEach(() => { sent.length = 0; told.length = 0; ownRow = null; asked.length = 0; statusRead.answer = { data: null, error: null };
  previewAsked.length = 0; statusRead.preview = { data: null, error: null }; });
afterEach(() => { cleanup(); vi.clearAllMocks(); });

const status = () => document.querySelector('.ms-status')?.textContent ?? null;
/** EDIT PAGE 6, unit (V): the form on the settlement's page, which becomes the preview (the page's own switch). */
async function mountHosted(save, row = ownRow) {
  ownRow = row;
  leavePreview(); takeForm('zq-save');
  window.history.replaceState(null, '', '/settlements/zq-save');
  await act(async () => { render(<PreviewHost saveId="zq-save"><InRail><MakerSharing saveId="zq-save" save={save} settlement={RECORD} auth={ME} /></InRail></PreviewHost>); });
}
async function mount(save, row = ownRow) {
  ownRow = row;
  await act(async () => { render(<InRail><MakerSharing saveId="zq-save" save={save} settlement={RECORD} auth={ME} /></InRail>); });
}

describe('G-P4: the form and its presses, to the maker alone', () => {
  test('the Community tab\'s Sharing stands on the maker\'s own saved settlement, from its first save', () => {
    const pages = makerCommunityPages({ save: { id: 'zq-save' }, saveId: 'zq-save', auth: ME });
    expect(pages.map((p) => [p.id, p.label])).toEqual([['community_sharing', 'Sharing'], ['community_comments', 'Comments']]);
  });

  test('never on another person\'s settlement, never signed out, never on a settlement not saved', () => {
    const cases = [
      ['another person\'s', { save: { id: 'zq-save', user_id: 'zq-other' }, saveId: 'zq-save', auth: ME }],
      ['signed out', { save: { id: 'zq-save' }, saveId: 'zq-save', auth: { user: null } }],
      ['no auth at all', { save: { id: 'zq-save' }, saveId: 'zq-save', auth: null }],
      ['no save', { save: null, saveId: 'zq-save', auth: ME }],
      ['no save id', { save: { id: 'zq-save' }, saveId: null, auth: ME }],
    ];
    for (const [why, p] of cases) {
      expect(makerCommunityStands(p), why).toBe(false);
      expect(makerCommunityPages(p), why).toBeNull();
    }
    expect(makerCommunityStands({ save: { id: 'zq-save', user_id: 'zq-maker' }, saveId: 'zq-save', auth: ME }), 'anchored').toBe(true);
  });

  test('the form itself draws nothing for a signed-out reader or with no save id', async () => {
    let c;
    await act(async () => { c = render(<MakerSharing saveId="zq-save" save={{}} auth={{ user: null }} />); });
    expect(c.container.innerHTML).toBe('');
    cleanup();
    await act(async () => { c = render(<MakerSharing saveId={null} save={{}} auth={ME} />); });
    expect(c.container.innerHTML).toBe('');
    cleanup();
    await act(async () => { c = render(<InRail><MakerSharing saveId="zq-save" save={{}} auth={ME} /></InRail>); });
    expect(pressOf(SHARING.share), 'anchored: the maker sees the form').toBeTruthy();
  });
});

describe('G-P5: "up to date" only where the shared page shows what the maker\'s page shows', () => {
  test('the answer not known: neither sentence shows, with a copy that agrees, one that differs, or none', async () => {
    for (const row of [sharedRow(), sharedRow({ dossier_edits: [{ path: ['name'], html: 'Zq edited' }] }), null]) {
      await mount(sharedRow(), row);
      expect(pressOf(SHARING.update), 'anchored: the form is drawn').toBeTruthy();
      expect(status()).toBeNull();
      expectAbsentWithAnchor(document.body.textContent, SHARING.upToDate, SHARING.update);
      expectAbsentWithAnchor(document.body.textContent, SHARING.changes, SHARING.update);
      cleanup();
    }
  });

  test('the page reads no shared copy to make an answer of its own', () => {
    const files = ['src/components/gallery/MakerSharing.jsx', 'src/lib/sharedPage.js', 'src/components/gallery/MakerCommunity.jsx'];
    for (const f of files) {
      const src = readFileSync(join(process.cwd(), f), 'utf8');
      expect(src.length, `${f} is read`).toBeGreaterThan(200);
      expect(src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, ''), f).toMatch(/import /);
      expect(src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, ''), f).not.toMatch(/shared_copy|shared_at/); // anchored: the same stripped source is found to hold an import on the line above
    }
  });

  test('U2f: the server answers up to date: the first line; answers not: the other; the read fails: neither', async () => {
    statusRead.answer = { data: { shared: true, way: 'gallery', up_to_date: true }, error: null };
    await mount(sharedRow(), null);
    expect(status()).toBe(SHARING.upToDate);
    cleanup();
    statusRead.answer = { data: { shared: true, way: 'gallery', up_to_date: false }, error: null };
    await mount(sharedRow(), null);
    expect(status()).toBe(SHARING.changes);
    cleanup();
    statusRead.answer = { data: null, error: { message: 'refused' } };
    await mount(sharedRow(), null);
    expect(pressOf(SHARING.update), 'anchored: the form is drawn').toBeTruthy();
    expect(status()).toBeNull();
    cleanup();
    statusRead.answer = { data: { shared: false, way: null, up_to_date: null }, error: null };
    await mount(sharedRow(), null);
    expect(status(), 'the server says not shared').toBe('This settlement is not shared.'); // RE-AIMED by the chair's word (NEW WORDS 4, row 207)
  });

  test('U2f: asked once when Sharing opens, once after each write, never while typing; a field typed reads as a change', async () => {
    statusRead.answer = { data: { shared: true, way: 'gallery', up_to_date: true }, error: null };
    await mount(sharedRow(), null);
    expect(asked).toEqual([{ target_id: 'zq-save' }]);
    expect(status()).toBe(SHARING.upToDate);
    fireEvent.change(document.getElementById('ms-title'), { target: { value: 'Zq typ' } });
    fireEvent.change(document.getElementById('ms-title'), { target: { value: 'Zq typed' } });
    expect(asked, 'never while typing').toHaveLength(1);
    expect(status(), 'typed and not kept: a change').toBe(SHARING.changes);
    await act(async () => { fireEvent.blur(document.getElementById('ms-title')); });
    expect(asked, 'once after the field is kept').toHaveLength(2);
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: SHARING.no })); });
    expect(asked, 'once after the switch').toHaveLength(3);
    await act(async () => { fireEvent.click(pressOf(SHARING.update)); });
    expect(asked, 'once after the press').toHaveLength(4);
    await act(async () => { await new Promise((r) => setTimeout(r, 1200)); });
    expect(asked, 'never on a timer').toHaveLength(4);
  });

  test('a town never shared: no line, and the press reads "Share"', async () => {
    // RE-AIMED by the chair's word of 00:14 UTC on 2026-12-22 (NEW WORDS 4, row 207)
    await mount({ id: 'zq-save' }, { ...sharedRow(), is_public: false, public_slug: null, shared_copy: null });
    expect(status()).toBe('This settlement is not shared.');
    expect(pressOf(SHARING.share)).toBeTruthy();
    expect(pressOrNull(SHARING.stop)).toBeNull();
  });

  test('between presses: the switch and the fields are kept with no press', async () => {
    await mount(sharedRow(), sharedRow());
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: SHARING.no })); });
    fireEvent.change(document.getElementById('ms-title'), { target: { value: 'Zq typed' } });
    await act(async () => { fireEvent.blur(document.getElementById('ms-title')); });
    expect(sent.filter((c) => c.rpc)).toEqual([]);
    expect(sent.some((c) => c.write === 'settlements' && c.patch.gallery_share_dm === true), 'the switch kept').toBe(true);
    expect(sent.some((c) => c.write === 'settlements' && c.patch.gallery_title === 'Zq typed'), 'the title kept').toBe(true);
  });

  test('"Update shared page" presses; the first "Share" shares, then presses; "Stop sharing" stops with no press', async () => {
    await mount(sharedRow(), sharedRow());
    await act(async () => { fireEvent.click(pressOf(SHARING.update)); });
    expect(sent.filter((c) => c.rpc).map((c) => c.rpc)).toEqual(['update_shared_page']);
    cleanup(); sent.length = 0;
    await mount({ id: 'zq-save', gallery_share_dm: false }, null);
    await act(async () => { fireEvent.click(pressOf(SHARING.share)); });
    expect(sent.filter((c) => c.rpc).map((c) => c.rpc)).toEqual(['publish_settlement', 'update_shared_page']);
    expect(screen.getByRole('button', { name: SHARING.yes }).getAttribute('aria-pressed'), 'a new town\'s row holds the default: Yes').toBe('true');
    cleanup(); sent.length = 0;
    await mount({ id: 'zq-save', gallery_share_dm: false }, null);
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: SHARING.private })); });
    await act(async () => { fireEvent.click(pressOf(SHARING.share)); });
    expect(sent.filter((c) => c.rpc).map((c) => c.rpc)).toEqual(['share_settlement_unlisted', 'update_shared_page']);
    cleanup(); sent.length = 0;
    await mount(sharedRow(), sharedRow());
    await act(async () => { fireEvent.click(pressOf(SHARING.stop)); });
    // RE-AIMED (EDIT PAGE 2, U2i, the chair's ruling): at rest "Stop sharing" asks first; its question's act stops, with no press
    await act(async () => { fireEvent.click(pressOf(SHARING.stop)); });
    expect(sent.filter((c) => c.rpc).map((c) => c.rpc)).toEqual(['stop_sharing_settlement']);
  });

  // RE-AIMED (the chair's ruling of 17:10 UTC, G-P10): was "the press writes the frozen page's mode away and keeps every hide"
  // (the press wrote the hides back with the mode taken out); now the press writes no hide at all: G-P10 (a) below.
});

describe('THE LINE OF WHAT A PUBLIC PAGE SHOWS OF THE MAKER (a line of privacy; the chair\'s ruling of 17:38 UTC)', () => {
  test('shown while Public is chosen, letter for letter; not on Private, whose read sends no chronicle', async () => {
    // RE-AIMED by the chair's word (NEW WORDS 4, row 202): the long line where the record cannot say it holds no event; the short one
    // where it says so
    // RE-AIMED (CHRONICLE 1, D; the owner's word of 2026-12-23): no shared page has a chronicle, so one line stands, whatever the record holds
    for (const [over, line, words] of [
      [{}, SHARING.publicYouLine, 'Your email stays private. The Gallery page shows your public name and picture.'],
      [{ campaignState: { phase: 'canon', eventLog: [{ id: 'e1', narrativeSummary: 'The bridge fell.' }] } }, SHARING.publicYouLine, 'Your email stays private. The Gallery page shows your public name and picture.'],
      [{ campaignState: { eventLog: [] } }, SHARING.publicYouLine, 'Your email stays private. The Gallery page shows your public name and picture.'],
    ]) {
      await mount({ id: 'zq-save', gallery_share_dm: false, ...over }, null);
      expect(line).toBe(words);
      expect(screen.getByText(line)).toBeTruthy();
      await act(async () => { fireEvent.click(screen.getByRole('button', { name: SHARING.private })); });
      expect(screen.getByText(SHARING.privateHint), 'anchored: Private is drawn').toBeTruthy();
      expect(screen.queryByText(line)).toBeNull();
      cleanup();
    }
  });
});

describe('P1: on Private the form says what the private link withholds', () => {
  const swLine = () => document.querySelector('[data-sharing-switch-line]').textContent;
  const pressed = () => [SHARING.yes, SHARING.no].map((w) => screen.getByRole('button', { name: w }).getAttribute('aria-pressed'));

  test('on Private: "Yes" shown chosen, "No" cannot be pressed and no write goes; the sentence stands, the switch\'s line does not', async () => {
    await mount(sharedRow({ gallery_share_dm: true }), null);
    expect(pressed(), 'anchored: the row says No on Public').toEqual(['false', 'true']);
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: SHARING.private })); });
    expect(pressed()).toEqual(['true', 'false']);
    const no = screen.getByRole('button', { name: SHARING.no });
    expect(no.disabled).toBe(true);
    await act(async () => { fireEvent.click(no); fireEvent.click(screen.getByRole('button', { name: SHARING.yes })); });
    expect(sent).toEqual([]);
    expect(swLine()).toBe('A private link never shows what the settlement hides by default, such as secrets and criminal institutions, even where the eye is open.'); // RE-AIMED by the chair's word of 00:14 UTC on 2026-12-22 (NEW WORDS 4, row 227)
    expect(document.body.textContent).not.toContain(SHARING.hideAllLine); // anchored: the same page is found to hold the shown line above
  });

  test('back on Public the row\'s value shows and the switch\'s line returns; the sentence does not show on Public', async () => {
    await mount(sharedRow({ gallery_share_dm: true }), null);
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: SHARING.private })); });
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: SHARING.public })); });
    expect(pressed()).toEqual(['false', 'true']);
    expect(swLine()).toBe('Shows the secrets, the plot hooks, what each person wants and what people say. To hide one secret, close its eye.'); // RE-AIMED by the chair's word of 00:14 UTC on 2026-12-22 (NEW WORDS 4, row 199)
    expect(document.body.textContent).not.toContain(SHARING.privateWithholds); // anchored: the same page is found to hold the shown line above
  });

  test('U4-W: on Private one sentence, once, word for word; not on Public; back on Public the switch\'s line returns and it is gone', async () => {
    // RE-AIMED by the chair's word of 00:14 UTC on 2026-12-22 (NEW WORDS 4, row 227): the two lines are one
    expect(SHARING.privateWithholds).toBe('A private link never shows what the settlement hides by default, such as secrets and criminal institutions, even where the eye is open.');
    const hints = () => [...document.querySelector('[aria-labelledby="ms-hide"]').querySelectorAll('.ms-hint')].map((n) => n.textContent);
    await mount(sharedRow({ gallery_share_dm: false }), null);
    expectAbsentWithAnchor(document.body.textContent, SHARING.privateWithholds, SHARING.hideAllLine, 'not on Public');
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: SHARING.private })); });
    expect(hints()).toEqual([SHARING.privateWithholds, t('gallery.hidingIsNotProtection')]);
    expect(document.body.textContent.split(SHARING.privateWithholds).length - 1, 'once').toBe(1);
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: SHARING.public })); });
    expect(swLine()).toBe(SHARING.hideAllLine);
    expect(hints()).toEqual([SHARING.hideAllLine, t('gallery.hidingIsNotProtection')]);
    expect(document.body.textContent).not.toContain(SHARING.privateWithholds); // anchored: the same page is found to hold the shown line and both hints above
    expect(sent).toEqual([]);
  });

  test('on Private the press does not wait on the switch; on Public it does, while the row\'s value is not known', async () => {
    await mount({ id: 'zq-save' }, null);
    expect(pressOf(SHARING.share).disabled, 'Public, not known').toBe(true);
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: SHARING.private })); });
    expect(pressOf(SHARING.share).disabled).toBe(false);
  });
});

describe('E10: the listing\'s facts, from generated facts readers can see', () => {
  const TOWN = { name: 'Zq Town', tier: 'town', config: { culture: 'east_asian', magicLevel: 'high' }, economicState: { prosperity: 'thriving' } };
  const LISTING = ['gallery_tags', 'gallery_realm_arc_summary', 'gallery_facet_culture', 'gallery_facet_prosperity', 'gallery_facet_deity',
    'gallery_facet_at_war', 'gallery_facet_aliveness'];
  const listed = (patch) => Object.fromEntries(LISTING.filter((k) => k in patch).map((k) => [k, patch[k]]));
  async function pressWith(save) {
    sent.length = 0;
    await act(async () => { render(<InRail><MakerSharing saveId="zq-save" save={save} settlement={TOWN} auth={ME} /></InRail>); });
    await act(async () => { fireEvent.click(pressOf(SHARING.update)); });
    const w = sent.find((c) => c.write === 'settlements');
    cleanup();
    return w.patch;
  }

  test('the press writes the listing\'s facts, equal with and without edits, and with every eye closed', async () => {
    const plain = await pressWith(sharedRow({ gallery_tags: [] }));
    const closedAll = { $veil: { v: 1, deltas: ['card:faction:zq-f', 'field:npc:zq-a:secret', 'tab:economics', 'block:faith'].map((address) => ({ address, hidden: true })) }, 'zq-a': { revealDm: false } };
    const edited = await pressWith(sharedRow({ gallery_tags: [], gallery_share_dm: false, gallery_member_overrides: closedAll,
      dossier_edits: [{ path: ['config', 'culture'], html: 'Zq edited words' }, { path: ['name'], html: 'Zq edited name' }] }));
    expect(listed(plain).gallery_facet_culture, 'anchored: the facts are written').toBe('east_asian');
    expect(listed(plain).gallery_tags.length, 'anchored: the tags are written').toBeGreaterThan(0);
    expect(Object.keys(listed(plain)).sort()).toEqual([...LISTING].sort());
    expect(listed(edited)).toEqual(listed(plain));
    expect(JSON.stringify(listed(edited))).not.toMatch(/zq edited/i); // anchored: the same listing is held equal to the plain one, its facts found written, above
  });
});

describe('G-P10: the press opens nothing', () => {
  const OPENED = { $veil: { v: 1, deltas: [{ address: 'field:npc:zq-a:secret', hidden: false }] } };
  const carriesHides = (c) => c.write === 'settlements' && ('gallery_share_dm' in c.patch || 'gallery_member_overrides' in c.patch);

  test('(a) the switch on No and an open eye in the page\'s memory: "Update shared page" writes neither', async () => {
    await mount(sharedRow({ gallery_share_dm: true, gallery_member_overrides: OPENED }), null);
    expect(screen.getByRole('button', { name: SHARING.no }).getAttribute('aria-pressed'), 'anchored: the page holds No').toBe('true');
    await act(async () => { fireEvent.click(pressOf(SHARING.update)); });
    expect(sent.filter((c) => c.rpc).map((c) => c.rpc), 'anchored: it pressed').toEqual(['update_shared_page']);
    expect(sent.filter((c) => c.write === 'settlements').length, 'anchored: the fields were written').toBeGreaterThan(0);
    expect(sent.filter(carriesHides)).toEqual([]);
  });

  test('(a) the same on the first "Share", either way', async () => {
    for (const way of [SHARING.public, SHARING.private]) {
      await mount({ id: 'zq-save', gallery_share_dm: true, gallery_member_overrides: OPENED }, null);
      await act(async () => { fireEvent.click(screen.getByRole('button', { name: way })); });
      await act(async () => { fireEvent.click(pressOf(SHARING.share)); });
      expect(sent.filter((c) => c.rpc).length, `anchored: ${way} shared and pressed`).toBe(2);
      expect(sent.filter(carriesHides), way).toEqual([]);
      cleanup(); sent.length = 0;
    }
  });

  test('(b) the switch\'s own press writes the switch alone', async () => {
    await mount(sharedRow({ gallery_share_dm: true }), null);
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: SHARING.yes })); });
    const w = sent.filter((c) => c.write === 'settlements');
    expect(w).toHaveLength(1);
    expect(Object.keys(w[0].patch).sort()).toEqual(['gallery_share_dm', 'gallery_updated_at']);
    expect(w[0].patch.gallery_share_dm).toBe(false);
    expect(sent.filter((c) => c.rpc)).toEqual([]);
  });

  test('(c) the switch shows what the row holds; not known, neither is chosen and the press is inert', async () => {
    const { rerender } = render(<InRail><MakerSharing saveId="zq-save" save={sharedRow({ gallery_share_dm: undefined })} settlement={RECORD} auth={ME} /></InRail>);
    await act(async () => {});
    const pressed = () => [SHARING.yes, SHARING.no].map((w) => screen.getByRole('button', { name: w }).getAttribute('aria-pressed'));
    expect(pressed()).toEqual(['false', 'false']);
    const press = pressOf(SHARING.update);
    expect(press.disabled).toBe(true);
    await act(async () => { fireEvent.click(press); });
    expect(sent).toEqual([]);
    await act(async () => { rerender(<InRail><MakerSharing saveId="zq-save" save={sharedRow({ gallery_share_dm: true })} settlement={RECORD} auth={ME} /></InRail>); });
    expect(pressed(), 'the row says No').toEqual(['false', 'true']);
    expect(pressOf(SHARING.update).disabled).toBe(false);
    await act(async () => { rerender(<InRail><MakerSharing saveId="zq-save" save={sharedRow({ gallery_share_dm: false })} settlement={RECORD} auth={ME} /></InRail>); });
    expect(pressed(), 'the row changed elsewhere: Yes').toEqual(['true', 'false']);
  });

  test('(c) the read that gives the form the switch selects it: the library\'s list read (lib/saves.js)', () => {
    const src = readFileSync(join(process.cwd(), 'src/lib/saves.js'), 'utf8');
    const reads = [...src.matchAll(/\.select\('([^']*)'\)/g)].map((m) => m[1]);
    const list = reads.find((r) => /\bdata\b/.test(r) && /\bunlisted_slug\b/.test(r));
    expect(list, 'anchored: the list read is found').toBeTruthy();
    expect(list.split(',').map((x) => x.trim())).toContain('gallery_share_dm');
  });
});

describe('U2g: "Preview as reader" is the server\'s answer, drawn by the way\'s own page', () => {
  const ROW = { id: 'zq-save', name: 'Zq Town', tier: 'town', slug: 'zq-slug', public_slug: 'zq-slug', author_name: 'Zq Maker',
    data: { name: 'Zq Town', tier: 'town', population: 900, npcs: [{ id: 'zq-a', name: 'Zq Ada', role: 'Smith' }] },
    gallery_member_overrides: { $veil: { v: 1, deltas: [{ address: 'card:faction:zq-f', hidden: true }] } },
    dossier_edits: [{ path: ['npcs', 0, 'role'], html: 'Zq edited role' }], gallery_share_dm: false, is_owner: false };

  test('the door asks the way chosen and maps by that way\'s own function; nothing else is read or written', async () => {
    statusRead.preview = { data: ROW, error: null };
    expect(JSON.stringify(await fetchSharedPagePreview('zq-save', 'gallery'))).toBe(JSON.stringify(await fetchPublicDossier(null, { answer: ROW })));
    expect(JSON.stringify(await fetchSharedPagePreview('zq-save', 'link'))).toBe(JSON.stringify(await fetchPartyLinkDossier(null, { answer: ROW })));
    expect(previewAsked).toEqual([{ target_id: 'zq-save', way: 'gallery' }, { target_id: 'zq-save', way: 'link' }]);
    expect(await fetchSharedPagePreview('zq-save', 'other'), 'no other way').toBeNull();
    expect(sent).toEqual([]);
  });

  // RE-AIMED (EDIT PAGE 6, unit (V); the owner's words of 2026-12-19): old, the answer drawn below the form
  // (`[data-sharing-preview="gallery"]`) and a second press hid it; new, the answer becomes the settlement's own page
  // (`[data-reader-preview="gallery"]`, the form not in the document), and "Exit preview" brings the form back. Every other
  // assertion kept: the way asked, the answer drawn, nothing written, the other way asked on Private.
  test('the press asks the way chosen on the form, draws the answer, and writes nothing; "Exit preview" brings the form back', async () => {
    statusRead.preview = { data: ROW, error: null };
    // the readers' own page may read what it reads (a price list); nothing it or the form does may write
    const WRITERS = ['update_shared_page', 'publish_settlement', 'share_settlement_unlisted', 'stop_sharing_settlement', 'rotate_settlement_unlisted_slug', 'bump_public_view'];
    const writes = () => sent.filter((c) => c.write || WRITERS.includes(c.rpc));
    await mountHosted(sharedRow(), null);
    await act(async () => { fireEvent.click(pressOf(SHARING.preview)); });
    expect(previewAsked).toEqual([{ target_id: 'zq-save', way: 'gallery' }]);
    await waitFor(() => expect(document.querySelector('[data-reader-preview="gallery"]')?.textContent || '').toMatch(/Zq Town/), { timeout: 12000 });
    expect(document.querySelector('[data-sharing-form]'), 'the form is not in the document').toBeNull();
    expect(writes(), 'the preview writes nothing').toEqual([]);
    await act(async () => { fireEvent.click(screen.getAllByRole('button', { name: 'Exit preview' })[0]); });
    await waitFor(() => expect(document.querySelector('[data-sharing-form]')).not.toBeNull());
    expect(document.querySelector('[data-reader-preview]')).toBeNull();
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: SHARING.private })); });
    await act(async () => { fireEvent.click(pressOf(SHARING.preview)); });
    expect(previewAsked.at(-1)).toEqual({ target_id: 'zq-save', way: 'link' });
    expect(writes(), 'the preview writes nothing').toEqual([]);
  }, 30000);

  // RE-AIMED (EDIT PAGE 6, unit (V)): old, the region below the form (`[data-sharing-preview]`); new, the settlement's page as
  // the preview (`[data-reader-preview]`). Every assertion kept.
  test('G-P1: in the preview no eye, no quill, no word or spoken name of an edit or a hide', async () => {
    statusRead.preview = { data: ROW, error: null };
    await mountHosted(sharedRow(), null);
    await act(async () => { fireEvent.click(pressOf(SHARING.preview)); });
    await waitFor(() => expect(document.querySelector('[data-reader-preview]')?.textContent || '').toMatch(/Zq Town/), { timeout: 12000 });
    const region = document.querySelector('[data-reader-preview]');
    const said = [region.textContent, ...[region, ...region.querySelectorAll('[aria-label],[title]')].flatMap((n) => [n.getAttribute('aria-label') || '', n.getAttribute('title') || ''])].join(' | ');
    expect(region.textContent.length, 'anchored: the preview is drawn').toBeGreaterThan(20);
    expect(said).not.toMatch(/hidden from readers|edited|readers see your words|put back the original|open its eye|show .* to readers/i); // anchored: the preview's own text, the head of these words, is found over twenty characters above
    expect(region.querySelectorAll('[data-affordance-slot], [data-edit-mark], [data-eye], [data-quill]')).toHaveLength(0);
  }, 20000);
});

describe('G-P9: no browser storage', () => {
  test('the form, its words, its marks, its reads and its rule read and write no browser storage', () => {
    const files = ['src/components/gallery/MakerSharing.jsx', 'src/components/gallery/MakerCommunity.jsx', 'src/copy/sharing.js',
      'src/components/gallery/marks/CopyMark.jsx', 'src/lib/sharedPage.js', 'src/components/gallery/SharingPress.jsx'];
    for (const f of files) {
      const src = readFileSync(join(process.cwd(), f), 'utf8');
      expect(src.length, `${f} is read`).toBeGreaterThan(200);
      expect(src, f).not.toMatch(/localStorage|sessionStorage|indexedDB|document\.cookie|caches\./); // anchored: the same file is found read, over two hundred characters, on the line above
    }
  });
});
