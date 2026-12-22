/** @vitest-environment jsdom */
/**
 * makerSharingBookmark.test.jsx: THE SHARING PAGE'S SECTION LINKS IN THE BOOKMARK (EDIT PAGE 4, unit U4-B; the owner's word of
 * about 03:00 UTC on 2026-12-19).
 *
 * The bookmark's "Jump to" list over the Community tab's Sharing page reads the parts the page prints, each under a label of its
 * own, in page order, each entry its label's own words and a real link to the part's address. On Private it lists the three parts
 * Private draws; a part not drawn has no entry and no address. A pick makes no write. Mounted here as the dossier mounts a
 * Community tab's page: inside the list, with the list's own allowance for a short page (`few`).
 */
import React, { act } from 'react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render, fireEvent, screen } from '@testing-library/react';

const sent = [];
vi.mock('../../src/lib/supabase.js', () => {
  const builder = (table) => {
    const b = { table };
    for (const m of ['select', 'eq', 'neq', 'in', 'order', 'range', 'limit', 'single', 'insert', 'delete', 'upsert']) b[m] = () => b;
    b.maybeSingle = () => Promise.resolve({ data: null, error: null });
    b.update = (patch) => { sent.push({ write: table, patch }); return b; };
    b.then = (resolve) => resolve({ data: [], error: null, count: 0 });
    return b;
  };
  return {
    isConfigured: true,
    supabase: {
      from: (t) => builder(t),
      rpc: (name, args) => { if (name !== 'shared_page_status') sent.push({ rpc: name, args }); return Promise.resolve({ data: null, error: null }); },
      auth: { getSession: () => Promise.resolve({ data: { session: null } }), onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) },
    },
  };
});

import MakerSharing from '../../src/components/gallery/MakerSharing.jsx';
import SectionList, { TOP_LABEL } from '../../src/components/organic/SectionList.jsx';
import { SHARING } from '../../src/copy/sharing.js';
import { useStore } from '../../src/store/index.js';

const ME = { user: { id: 'zq-maker' } };
const RECORD = { name: 'Zq Town', npcs: [] };
const ROW = { id: 'zq-save', is_public: true, public_slug: 'zq-slug', unlisted_slug: null, gallery_share_dm: false, gallery_member_overrides: null, gallery_share_narrated: false };

beforeEach(() => { sent.length = 0; useStore.setState({ savedSettlements: [{ ...ROW, aiData: null }] }); window.scrollTo = () => {}; });
afterEach(() => { cleanup(); vi.clearAllMocks(); });

async function mount(row = ROW) {
  await act(async () => {
    render(<SectionList name="Community" few><MakerSharing saveId="zq-save" save={row} settlement={RECORD} auth={ME} /></SectionList>);
  });
}
/** The list's entries after its first ("Top", the list's own): their words and their addresses. */
const entries = () => [...document.querySelectorAll('nav.lk-sl-list a')].filter((a) => a.textContent !== TOP_LABEL)
  .map((a) => ({ words: a.textContent, href: a.getAttribute('href') }));
/** The labels the form draws, in page order: every label not folded away. */
const drawn = () => [...document.querySelectorAll('[data-sharing-form] .ms-label')].filter((l) => !l.closest('[hidden]')).map((l) => l.textContent);
const pick = async (words) => { await act(async () => { fireEvent.click(screen.getByRole('button', { name: words })); }); };

describe('U4-B: the list reads the parts the Sharing page prints', () => {
  test('on Public: the entries are the labels drawn, in order, each a link to its own part', async () => {
    await mount();
    const e = entries();
    expect(e.map((x) => x.words)).toEqual([SHARING.whoCanSee, SHARING.hideAll, SHARING.allowImport /* RE-AIMED (MEND 2 (I)): one label more */, SHARING.galleryTitle, SHARING.summary, SHARING.description, SHARING.cover]);
    expect(e.map((x) => x.words)).toEqual(drawn());
    for (const { words, href } of e) {
      const part = document.getElementById(href.slice(1));
      expect(part, `${words}: an address on the page`).not.toBeNull();
      expect(part.closest('.ms-group, .ms-field').querySelector('.ms-label'), `${words}: its own part's label`).toBe(part);
      expect(part.textContent, `${words}: its own words`).toBe(words);
    }
  });

  test('on Private: the three parts Private draws; the parts folded away carry no address', async () => {
    await mount();
    await pick(SHARING.private);
    expect(entries().map((x) => x.words)).toEqual([SHARING.whoCanSee, SHARING.hideAll, SHARING.title]);
    expect(entries().map((x) => x.words)).toEqual(drawn());
    expect(document.querySelectorAll('[hidden] [id^="ms-part-"], [hidden][id^="ms-part-"]')).toHaveLength(0);
  });

  test('choosing Private and back changes the list with the page', async () => {
    await mount();
    const pub = entries();
    await pick(SHARING.private);
    expect(entries()).not.toEqual(pub);
    await pick(SHARING.public);
    expect(entries()).toEqual(pub);
  });

  test('a part taken off the page takes its entry with it (the narrated switch, drawn only with a narration)', async () => {
    useStore.setState({ savedSettlements: [{ ...ROW, aiData: { narrativeMode: 'narrated' } }] });
    await mount();
    expect(entries().map((x) => x.words)).toContain(SHARING.narrated);
    expect(entries().map((x) => x.words)).toEqual(drawn());
    cleanup();
    useStore.setState({ savedSettlements: [{ ...ROW, aiData: null }] });
    await mount();
    expect(entries().map((x) => x.words)).not.toContain(SHARING.narrated); // anchored: the same entries are held equal to the drawn parts on the line below
    expect(entries().map((x) => x.words)).toEqual(drawn());
  });

  test('a pick takes the focus as a tab\'s head takes it: to the part\'s label alone, never round the whole part', async () => {
    await mount();
    for (const { words, href } of entries()) {
      const link = [...document.querySelectorAll('nav.lk-sl-list a')].find((a) => a.getAttribute('href') === href);
      await act(async () => { fireEvent.click(link); });
      await act(async () => { await new Promise((r) => setTimeout(r, 0)); });
      const at = document.activeElement;
      expect(at.classList.contains('ms-label'), `${words}: the focus on the label`).toBe(true);
      expect(at.textContent, `${words}: the label's own words`).toBe(words);
      expect(at.querySelector('input, textarea, button, select, [contenteditable]'), `${words}: no control inside what holds the focus`).toBeNull();
    }
    expect(sent).toEqual([]);
  });

  test('a pick makes no write and moves the focus to its part', async () => {
    await mount();
    const link = [...document.querySelectorAll('nav.lk-sl-list a')].find((a) => a.textContent === SHARING.description);
    await act(async () => { fireEvent.click(link); });
    expect(document.activeElement).toBe(document.getElementById(link.getAttribute('href').slice(1)));
    expect(sent).toEqual([]);
  });
});
