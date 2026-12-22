/** @vitest-environment jsdom */
/**
 * makerSharingLive.test.jsx: THE OLD PANEL'S GUARANTEES, ON THE LIVE FORM (EDIT PAGE 1, unit U2d; the chair's ruling of
 * 18:03 UTC). The old share panel (ShareToGallery.jsx) is no longer mounted; each guarantee its tests held that still applies
 * is proved here on the live path (gallery/MakerSharing.jsx), each with a plant.
 *
 *   THE PUBLISH GATE (was publishGateWiring): a town whose facts contradict is never listed: before the press lists it, the
 *     consistency check runs, and with a blocking issue nothing is written, shared or pressed, and the page says why.
 *   POSTING IS FREE (was galleryPostingFree, exportGalleryException): Share and Update are offered enabled, with no launch
 *     mark, to a free account in a closed build exactly as to a paid one.
 *   THE FIELDS FOLD AWAY ON PRIVATE, NOTHING LOST (was shareSettingsPanel 2): the Summary, Description and cover are not
 *     drawn on Private; what was typed is there again on Public; the title reads "Title" on Private.
 *   THE SUMMARY HOLDS 160 CHARACTERS (was shareSettingsPanel 4).
 *   A PRIVATE LINK IS NOT MADE AGAIN BY AN UPDATE (was shareToGalleryReloadSeed 2): on a town shared by link, Update presses
 *     alone; and Stop sharing writes no row and clears no other choice (was shareSettingsPanel 6).
 *   U2e (the chair's ruling of 19:09 UTC): the hiding line once on both ways (was shareHidingSaidPlainly); "New link" and the
 *     link's caption (was partyLinkShareDialog, shareSettingsPanel); the two notes where the way changes; the narrated switch
 *     and its lines (was shareSettingsPanel 9); a first public share with no record fails closed; every mount of the form
 *     hands it the town's id and its row (was shareToGalleryReloadSeed's mount census).
 */
import React, { act } from 'react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render, fireEvent, screen, within } from '@testing-library/react';

const sent = [];
// U2i: an answer held for the next call (a promise the case settles), or null for the plain answer
const held = vi.hoisted(() => ({ next: null }));
vi.mock('../../src/lib/supabase.js', () => {
  const builder = (table) => {
    const b = { table };
    for (const m of ['select', 'eq', 'neq', 'in', 'order', 'range', 'limit', 'single', 'insert', 'delete', 'upsert', 'maybeSingle']) b[m] = () => b;
    b.update = (patch) => { sent.push({ write: table, patch }); return b; };
    b.then = (resolve) => resolve({ data: [], error: null, count: 0 });
    return b;
  };
  return {
    isConfigured: true,
    supabase: {
      from: (t) => builder(t),
      // the status read is a read, asked apart (U2f; its own cases stand in editPageSharing): it answers nothing here
      rpc: (name) => { if (name === 'shared_page_status') return Promise.resolve({ data: null, error: null }); sent.push({ rpc: name }); if (held.next) { const p = held.next; held.next = null; return p; } return Promise.resolve({ data: 'zq-slug', error: null }); },
      auth: { getSession: () => Promise.resolve({ data: { session: null } }), onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) },
    },
  };
});
const gate = vi.hoisted(() => ({ blocking: [] }));
vi.mock('../../src/domain/validation/consistency.js', async (orig) => {
  const real = await orig();
  return { ...real, validateDossier: vi.fn((s) => (gate.blocking.length ? { blocking: gate.blocking, warnings: [] } : real.validateDossier(s))) };
});

import MakerSharing from '../../src/components/gallery/MakerSharing.jsx';
import { useStore } from '../../src/store/index.js';
import { t } from '../../src/copy/index.js';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { SHARING } from '../../src/copy/sharing.js';
import { SHARE_SETTINGS, SUMMARY_LIMIT } from '../../src/copy/shareSettings.js';
import * as consistency from '../../src/domain/validation/consistency.js';
import { InRail, pressOf, boxPresses } from '../security/editTabsInRail.jsx';
// RE-AIMED (EDIT TABS 6, unit (a); the chair's word of 11:44 UTC on 2026-12-19): the page's presses are the bookmark's lines
// now; the page is mounted inside the bookmark (InRail) and each press found by its words there first (pressOf); every
// assertion letter for letter but where a line below says otherwise.

const TOWN = { name: 'Zq Town', tier: 'town', config: { culture: 'east_asian' } };
const NEW = { id: 'zq-save', gallery_share_dm: false };
const LINKED = { id: 'zq-save', gallery_share_dm: false, is_public: false, unlisted_slug: 'zq-link' };
const PUBLIC = { id: 'zq-save', gallery_share_dm: false, is_public: true, public_slug: 'zq-slug' };

beforeEach(() => { sent.length = 0; gate.blocking = []; held.next = null; });
afterEach(() => { cleanup(); vi.unstubAllEnvs(); vi.clearAllMocks(); });

async function mount(save, auth = { user: { id: 'zq-maker' }, tier: 'premium' }) {
  await act(async () => { render(<InRail><MakerSharing saveId="zq-save" save={save} settlement={TOWN} auth={auth} /></InRail>); });
}
const press = async (name) => { await act(async () => { fireEvent.click(pressOf(name)); }); };

describe('the publish gate, before the press lists a town', () => {
  test('a blocking issue: nothing written, shared or pressed, and the page says why; either road to Public', async () => {
    gate.blocking = [{ description: 'Zq contradiction' }];
    for (const save of [NEW, LINKED]) {
      await mount(save);
      await press(SHARING.public);
      await press(save === NEW ? SHARING.share : SHARING.update);
      expect(consistency.validateDossier, 'anchored: the check ran').toHaveBeenCalled();
      expect(sent).toEqual([]);
      expect(screen.getByRole('alert').textContent).toBe(save === NEW ? 'It was not shared: its food figures contradict each other. Write to Support.'
        : 'It was not made public: its food figures contradict each other. Write to Support.');
      cleanup(); sent.length = 0; vi.clearAllMocks();
    }
  });

  test('no blocking issue: the town is listed and pressed (the control)', async () => {
    await mount(NEW);
    await press(SHARING.share);
    expect(sent.filter((c) => c.rpc).map((c) => c.rpc)).toEqual(['publish_settlement', 'update_shared_page']);
  });

  test('a private link is not held by the gate (it lists nothing)', async () => {
    gate.blocking = [{ description: 'Zq contradiction' }];
    await mount(NEW);
    await press(SHARING.private);
    await press(SHARING.share);
    expect(sent.filter((c) => c.rpc).map((c) => c.rpc)).toEqual(['share_settlement_unlisted', 'update_shared_page']);
  });
});

describe('posting is free', () => {
  test('a free account in a closed build: Share enabled, no launch mark, and it shares, as a paid account', async () => {
    vi.stubEnv('VITE_PURCHASES_OPEN', 'false');
    for (const tier of ['free', 'premium']) {
      await mount(NEW, { user: { id: 'zq-maker' }, tier });
      const share = pressOf(SHARING.share);
      expect(share.disabled, tier).toBe(false);
      expect(share.getAttribute('data-skin'), tier).not.toBe('launch');
      // RE-AIMED (MEND 2 (I)): the import's one line names the plan a copy needs, by the chair's words; taken out once, no other word of a plan stands.
      expect(document.body.textContent, tier).toContain(SHARING.allowImportLine);
      expect((document.body.textContent || '').replace(SHARING.allowImportLine, ''), tier).not.toMatch(/at launch|available at launch|cartographer/i); // anchored: the same body is found to hold the import line on the line above
      await press(SHARING.share);
      expect(sent.filter((c) => c.rpc).map((c) => c.rpc), tier).toEqual(['publish_settlement', 'update_shared_page']);
      cleanup(); sent.length = 0;
    }
  });
});

describe('the fields', () => {
  test('on Private the Summary, Description and cover fold away, nothing typed lost; the title reads "Title"', async () => {
    await mount(NEW);
    fireEvent.change(document.getElementById('ms-summary'), { target: { value: 'Zq summary typed' } });
    // RE-AIMED (the chair's word of 11:44 UTC): the label read on the form; the bookmark's list beside it names it too
    expect(within(document.querySelector('[data-sharing-form]')).getByText(SHARING.galleryTitle)).toBeTruthy();
    await press(SHARING.private);
    expect(document.querySelector('.ms-public').hidden).toBe(true);
    // RE-AIMED (the chair's word of 11:44 UTC): the label read on the form; the bookmark's list beside it names it too
    expect(within(document.querySelector('[data-sharing-form]')).getByText(SHARING.title)).toBeTruthy();
    expect(screen.queryByText(SHARING.galleryTitle)).toBeNull();
    await press(SHARING.public);
    expect(document.querySelector('.ms-public').hidden).toBe(false);
    expect(document.getElementById('ms-summary').value).toBe('Zq summary typed');
  });

  test('the Summary holds 160 characters', async () => {
    await mount(NEW);
    fireEvent.change(document.getElementById('ms-summary'), { target: { value: 'z'.repeat(200) } });
    expect(Array.from(document.getElementById('ms-summary').value)).toHaveLength(160);
  });
});

describe('the private link and Stop sharing', () => {
  test('on a town shared by link, Update presses alone: the link is not made again', async () => {
    await mount(LINKED);
    await press(SHARING.private);
    await press(SHARING.update);
    expect(sent.filter((c) => c.rpc).map((c) => c.rpc)).toEqual(['update_shared_page']);
  });

  test('Stop sharing writes no row and clears no other choice', async () => {
    for (const save of [PUBLIC, LINKED]) {
      await mount(save);
      await press(SHARING.stop);
      await press(SHARING.stop); // RE-AIMED (U2i): the question's act; at rest the press asks first
      expect(sent).toEqual([{ rpc: 'stop_sharing_settlement' }]);
      cleanup(); sent.length = 0;
    }
  });
});

describe('U2e: the lines and controls returned', () => {
  test('the hiding line, read from its one copy entry, stands exactly once on Public and on Private', async () => {
    await mount(NEW);
    const line = t('gallery.hidingIsNotProtection');
    const count = () => document.body.textContent.split(line).length - 1;
    expect(line.length, 'anchored: the entry is read').toBeGreaterThan(40);
    expect(count()).toBe(1);
    await press(SHARING.private);
    expect(count()).toBe(1);
  });

  test('"New link" on Private once shared by link: it makes a new address alone, shown at once; the caption under the address', async () => {
    await mount(LINKED);
    expect(document.querySelector('.ms-address__text').textContent).toContain('zq-link');
    expect(screen.getByText(SHARING.linkCaption)).toBeTruthy();
    await press(SHARING.newLink);
    await press(SHARING.newLink); // RE-AIMED (U2i): the question's act; at rest the press asks first
    expect(sent).toEqual([{ rpc: 'rotate_settlement_unlisted_slug' }]);
    expect(document.querySelector('.ms-address__text').textContent).toContain('zq-slug');
    await press(SHARING.public);
    expect(screen.queryByRole('button', { name: SHARING.newLink }), 'not on Public').toBeNull();
    expect(screen.queryByText(SHARING.linkCaption)).toBeNull();
  });

  test('no "New link" and no caption before the first share by link', async () => {
    await mount(NEW);
    await press(SHARING.private);
    expect(screen.queryByRole('button', { name: SHARING.newLink })).toBeNull();
    expect(screen.queryByText(SHARING.linkCaption)).toBeNull();
  });

  test('the notes where the way changes: each only while the chosen way is not the way it is shared', async () => {
    await mount(LINKED);
    expect(document.querySelector('[data-sharing-way-note]'), 'its own way: no note').toBeNull();
    await press(SHARING.public);
    expect(screen.getByText(SHARING.toPublicNote)).toBeTruthy();
    cleanup();
    await mount(PUBLIC);
    expect(document.querySelector('[data-sharing-way-note]')).toBeNull();
    await press(SHARING.private);
    expect(screen.getByText(SHARING.toLinkNote)).toBeTruthy();
    cleanup();
    await mount(NEW);
    await press(SHARING.private);
    expect(document.querySelector('[data-sharing-way-note]'), 'never shared: no note').toBeNull();
  });

  test('the narrated switch: only on a town with a narration; its own press writes it alone; its lines where true; the press never writes it', async () => {
    await mount(NEW);
    expect(screen.queryByText(SHARING.narrated), 'no narration: nothing drawn').toBeNull();
    cleanup();
    useStore.setState({ savedSettlements: [{ id: 'zq-save', aiData: { aiSettlement: { name: 'Zq' } } }] });
    try {
      await mount({ ...NEW, gallery_share_narrated: false });
      // RE-AIMED (the chair's word of 11:44 UTC): the label read on the form; the bookmark's list beside it names it too
      expect(within(document.querySelector('[data-sharing-form]')).getByText(SHARING.narrated)).toBeTruthy();
      expect(screen.getByText(SHARING.narratedOff('narrative'))).toBeTruthy();
      const yesNarrated = screen.getAllByRole('button', { name: SHARING.yes })[1];
      await act(async () => { fireEvent.click(yesNarrated); });
      const w = sent.filter((c) => c.write === 'settlements');
      expect(w).toHaveLength(1);
      expect(Object.keys(w[0].patch).sort()).toEqual(['gallery_share_narrated', 'gallery_updated_at']);
      expect(screen.getByText(SHARING.narratedOnWithheld), 'Public, the switch at Yes').toBeTruthy();
      cleanup(); sent.length = 0;
      await mount({ ...NEW, gallery_share_dm: true, gallery_share_narrated: true });
      expect(screen.getByText(SHARING.narratedOnOpen), 'Public, the switch at No').toBeTruthy();
      await press(SHARING.private);
      expect(screen.getByText(SHARING.narratedOnWithheld), 'Private').toBeTruthy();
      await press(SHARING.share);
      expect(sent.filter((c) => c.write === 'settlements' && 'gallery_share_narrated' in c.patch)).toEqual([]);
    } finally { useStore.setState({ savedSettlements: [] }); }
  });

  test('a first public share with no record fails closed: nothing written, shared or pressed; the share\'s own error', async () => {
    await act(async () => { render(<InRail><MakerSharing saveId="zq-save" save={NEW} settlement={null} auth={{ user: { id: 'zq-maker' } }} /></InRail>); });
    await press(SHARING.share);
    expect(sent).toEqual([]);
    expect(screen.getByRole('alert').textContent).toBe('It was not shared. Try again.');
  });

  test('every JSX mount of the form under src/ hands it the town\'s id and its row (at least one found)', () => {
    const walk = (d) => readdirSync(d).flatMap((n) => { const f = join(d, n); return statSync(f).isDirectory() ? walk(f) : [f]; });
    const mounts = walk(join(process.cwd(), 'src')).filter((f) => /\.jsx$/.test(f))
      .flatMap((f) => [...readFileSync(f, 'utf8').matchAll(/<MakerSharing\b([^>]*)\/?>/g)].map((m) => [f, m[1]]));
    expect(mounts.length, 'anchored: a mount is found').toBeGreaterThanOrEqual(1);
    for (const [f, props] of mounts) {
      expect(props, f).toMatch(/\bsaveId=\{/);
      expect(props, f).toMatch(/\bsave=\{/);
    }
  });
});

describe('U2h: the lines the form dropped, put back as drawn (the field notes and the Summary\'s count)', () => {
  /** The label of a field, by its words; and the element drawn straight under it. */
  const under = (words) => {
    const label = [...document.querySelectorAll('[data-sharing-form] .ms-label')].find((n) => n.textContent === words);
    expect(label, `anchored: the label "${words}" stands`).toBeTruthy();
    return label.nextElementSibling;
  };

  test('under "Gallery title" on Public, and under "Title" on Private: the note, letter for letter', async () => {
    await mount(NEW);
    // RE-AIMED to the ruled line (row 49 of the apple pass, ruled by the chair at 12:18 UTC on 2026-12-19)
    expect(under(SHARE_SETTINGS.galleryTitle).textContent).toBe('Left blank, it takes the settlement’s name.');
    expect(SHARE_SETTINGS.galleryTitleNote).toBe('Left blank, it takes the settlement’s name.');
    await press(SHARING.private);
    expect(under(SHARING.title).textContent).toBe(SHARE_SETTINGS.galleryTitleNote);
  });

  test('under "Summary": its note, letter for letter', async () => {
    await mount(NEW);
    expect(under(SHARE_SETTINGS.summary).textContent).toBe('Shown whole on its Gallery card.');
    expect(SHARE_SETTINGS.summaryNote).toBe('Shown whole on its Gallery card.');
  });

  test('the Summary\'s count at the field\'s right end: the figures typed, a slash, the limit; it follows the typing', async () => {
    await mount({ ...NEW, gallery_summary: 'Zq' });
    const area = document.getElementById('ms-summary');
    const count = () => document.querySelector('[data-sharing-summary-count]');
    expect(count(), 'anchored: the count stands').toBeTruthy();
    expect(area.closest('.ms-field').contains(count()), 'in the Summary\'s own field').toBe(true);
    expect(area.compareDocumentPosition(count()) & Node.DOCUMENT_POSITION_FOLLOWING, 'after the field').toBeTruthy();
    expect(count().textContent).toBe(`2 / ${SUMMARY_LIMIT}`);
    fireEvent.change(area, { target: { value: 'Zq town 🏰' } });
    expect(count().textContent).toBe('9 / 160');
    fireEvent.change(area, { target: { value: 'z'.repeat(200) } });
    expect(count().textContent).toBe('160 / 160');
    fireEvent.change(area, { target: { value: '' } });
    expect(count().textContent).toBe('0 / 160');
  });

  // RE-AIMED (WORDS 2, group D, held): the note under "Description" is cut; the editor follows the label at once
  test('under "Description": no note', async () => {
    await mount(NEW);
    expect(under(SHARE_SETTINGS.description).classList.contains('ms-hint')).toBe(false);
    expect(document.querySelector('[data-sharing-note="description"]')).toBeNull();
    expect(SHARE_SETTINGS.descriptionNote).toBeUndefined();
  });

  test('no other line of the old panel returns with them', async () => {
    await mount(PUBLIC);
    const text = document.querySelector('[data-sharing-form]').textContent;
    for (const line of [SHARE_SETTINGS.imageDescriptionNote, SHARE_SETTINGS.choiceStopNote, SHARE_SETTINGS.editShareHint, SHARE_SETTINGS.saveFirst]) {
      expect(text.length).toBeGreaterThan(100);
      expect(text).not.toContain(line); // anchored: the same form text is found drawn on the line above
    }
  });
});

describe('U2i: "Stop sharing" and "New link" each ask their own question, in place (the chair\'s ruling in EDIT PAGE 2\'s seating)', () => {
  const ask = () => document.querySelectorAll('[data-sharing-ask]');
  const button = (name) => pressOf(name);
  const rpcs = () => sent.filter((c) => c.rpc).map((c) => c.rpc);
  const QUESTIONS = [
    { at: SHARING.stop, kind: 'stop', call: 'stop_sharing_settlement', question: 'Stop sharing this settlement?',
      note: 'Its private link ends for good. Only you can open it until you share it again.', act: 'Stop sharing', failed: 'Sharing was not stopped. Try again.' },
    { at: SHARING.newLink, kind: 'newLink', call: 'rotate_settlement_unlisted_slug', question: 'Make a new link?',
      note: 'The old link stops working for everyone who has it.', act: 'Make new link', failed: 'The new link was not made. Try again.' },
  ];

  test('the words, built exactly and read from the share settings\' words', () => {
    expect([SHARE_SETTINGS.stopQuestion, SHARE_SETTINGS.choiceStopNote, SHARE_SETTINGS.applyStop])
      .toEqual(['Stop sharing this settlement?', 'Only you can open it until you share it again.', 'Stop sharing']);
    expect([SHARE_SETTINGS.newLinkQuestion, SHARE_SETTINGS.newLinkNote, SHARE_SETTINGS.newLink])
      .toEqual(['Make a new link?', 'The old link stops working for everyone who has it.', 'Make new link']);
    expect(SHARE_SETTINGS.cancel).toBe('Cancel');
  });

  for (const q of QUESTIONS) {
    test(`${q.kind}: one press at rest makes no call; the question stands where the press stood, its words, said when it opens, the focus on Cancel`, async () => {
      await mount(LINKED);
      const atRest = button(q.at);
      const place = atRest.parentElement;
      await act(async () => { fireEvent.click(atRest); });
      expect(sent, 'no call before the act\'s press').toEqual([]);
      expect(ask()).toHaveLength(1);
      const box = ask()[0];
      expect(box.getAttribute('data-sharing-ask')).toBe(q.kind);
      // RE-AIMED (the chair's word of 11:44 UTC, (vi)): "Stop sharing" is the bookmark's line; its question stands at the form's
      // head, before the form's first choice; "New link" keeps its own row, so its question still stands where its press stood
      if (q.kind === 'stop') expect(box.compareDocumentPosition(document.querySelector('[data-sharing-form] .ms-group')) & Node.DOCUMENT_POSITION_FOLLOWING, 'at the form\'s head').toBeTruthy();
      else expect(place.contains(box), 'in place: where the at-rest press stood').toBe(true);
      expect(box.querySelector('[data-sharing-ask-question]').textContent).toBe(q.question);
      expect(box.querySelector('[data-sharing-ask-note]').textContent).toBe(q.note);
      expect(box.querySelector('[data-sharing-ask-more]'), 'the locked card\'s line is not the form\'s').toBeNull();
      const presses = [...box.querySelectorAll('button')].map((b) => b.textContent);
      expect(presses).toEqual([q.act, SHARE_SETTINGS.cancel]);
      // the act's press is the shared Button's danger kind; Cancel a ghost (no blot)
      const [actPress, cancelPress] = box.querySelectorAll('button');
      expect(actPress.style.getPropertyValue('--blot-ink')).toBe('var(--oc-btn-blotred)');
      expect(cancelPress.className).not.toContain('sf-blot'); // anchored: the cancel press is found by its own words above; no class at all is a pass
      // said to a screen reader: the focus enters a group named by the question and described by its line
      expect(document.activeElement).toBe(cancelPress);
      const group = cancelPress.closest('[role="group"]');
      expect(group).toBe(box);
      expect(document.getElementById(group.getAttribute('aria-labelledby')).textContent).toBe(q.question);
      expect(document.getElementById(group.getAttribute('aria-describedby')).textContent).toBe(q.note);
      // the at-rest press is not drawn while its question stands
      expect(screen.queryAllByRole('button', { name: q.at })).toHaveLength(1);
    });

    test(`${q.kind}: the act's press makes exactly one call`, async () => {
      await mount(LINKED);
      await press(q.at);
      await press(q.act);
      expect(rpcs()).toEqual([q.call]);
      expect(sent.filter((c) => c.write)).toEqual([]);
    });

    test(`${q.kind}: Cancel and Escape make none, put the at-rest press back and return the focus to it`, async () => {
      await mount(LINKED);
      await press(q.at);
      await press(SHARE_SETTINGS.cancel);
      expect(sent).toEqual([]);
      expect(ask()).toHaveLength(0);
      expect(document.activeElement).toBe(button(q.at));
      await press(q.at);
      await act(async () => { fireEvent.keyDown(ask()[0].querySelector('button'), { key: 'Escape' }); });
      expect(sent).toEqual([]);
      expect(ask()).toHaveLength(0);
      expect(document.activeElement).toBe(button(q.at));
    });

    test(`${q.kind}: while the call runs both presses of the question are inert; a failure keeps the question open with the act's own line`, async () => {
      await mount(LINKED);
      await press(q.at);
      let settle;
      held.next = new Promise((r) => { settle = r; });
      await act(async () => { fireEvent.click(button(q.act)); });
      const [actPress, cancelPress] = ask()[0].querySelectorAll('button');
      expect(actPress.disabled && cancelPress.disabled, 'both inert').toBe(true);
      await act(async () => { fireEvent.keyDown(cancelPress, { key: 'Escape' }); });
      expect(ask(), 'Escape inert while the call runs').toHaveLength(1);
      await act(async () => { settle({ data: null, error: { message: 'zq refused' } }); });
      expect(ask(), 'the question stays open').toHaveLength(1);
      expect(ask()[0].querySelector('[role="alert"]').textContent).toBe(q.failed);
      expect(rpcs()).toEqual([q.call]);
    });
  }

  test('one question stands at a time: opening one closes the other', async () => {
    await mount(LINKED);
    await press(SHARING.stop);
    expect([...ask()].map((n) => n.getAttribute('data-sharing-ask'))).toEqual(['stop']);
    await press(SHARING.newLink);
    expect([...ask()].map((n) => n.getAttribute('data-sharing-ask'))).toEqual(['newLink']);
    // RE-AIMED (the chair's word of 11:44 UTC): back at rest in the bookmark's box (the bookmark draws its row's copy too)
    expect(boxPresses(SHARING.stop), 'Stop sharing back at rest').toHaveLength(1);
    await press(SHARING.stop);
    expect([...ask()].map((n) => n.getAttribute('data-sharing-ask'))).toEqual(['stop']);
    expect(sent).toEqual([]);
  });
});
