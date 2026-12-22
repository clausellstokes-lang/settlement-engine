/** @vitest-environment jsdom */
/**
 * readersOwnWords.test.jsx: row 1223, the readers' page. A shared page draws the maker's words where the part stands, in their
 * markup and their look, as the maker's own page does; a part whose words were taken out is left out; the words pass the site's
 * cleaner and the same mask as every other word a share prints; and nothing of the kit is drawn.
 */
import React from 'react';
import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, cleanup } from '@testing-library/react';

const row = vi.hoisted(() => ({ value: null }));
vi.mock('../../src/lib/supabase.js', () => ({ supabase: { rpc: async (name) => ({ data: name === 'import_gallery_dossier' ? [row.value] : null, error: null }) }, isConfigured: true, setSessionPersistence: () => {} }));

import { fetchPublicDossier, fetchPartyLinkDossier, fetchDossierForImport } from '../../src/lib/gallery.js';
import { OwnWordsContext } from '../../src/components/editKit/OwnWordsContext.jsx';
import { HistoryTab } from '../../src/components/new/tabs/HistoryTab.jsx';
import { openOwnWords } from '../../src/domain/editKit/ownWords.js';
import { TERMS } from '../../src/data/civilityLists.js';
import { editKitTown } from '../fixtures/editKitTown.js';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';

afterEach(() => cleanup());

const mark = (font, size, ink) => String.fromCharCode(0xe000 + (font === 'nunito' ? 12 : 0) + ['small', 'body', 'large'].indexOf(size) * 4 + ['ink', 'sepia', 'red', 'slate'].indexOf(ink));
const BODY = mark('lora', 'body', 'ink');
/** A served settlement: the forged record with the maker's words laid as 248 lays them. */
const town = (lay) => { const t = structuredClone(editKitTown()); lay(t); return t; };
const served = (data) => ({ id: 'r1', name: 'Town', tier: 'town', public_slug: 's', data, gallery_share_dm: false, pressed: true });
const draw = (d) => render(<OwnWordsContext.Provider value={d.ownWords}><HistoryTab settlement={d.settlement} narrativeNote={null} publicDossier /></OwnWordsContext.Provider>).container;
const FORGED = editKitTown().history;

describe('the readers\' page', () => {
  it('draws the maker\'s words in place, in their markup and their look, and no mark, eye or quill', async () => {
    const d = await fetchPublicDossier(null, { answer: served(town((t) => {
      t.history.historicalEvents[0].description = `${mark('nunito', 'large', 'red')}<p>WRITTEN <b>words</b> <script>x</script></p>`;
      t.history.historicalEvents[0].name = `${BODY}The High Water`;
      t.history.historicalEvents[0].id = 'event.the-long-flood';
    })) });
    expect(JSON.stringify(d.settlement)).toContain('The High Water');
    expect(JSON.stringify(d.settlement)).not.toMatch(/[\ue000-\ue0ff]/); // anchored: the same record is found to hold the renamed event on the line above
    const c = draw(d);
    const drawn = [...c.querySelectorAll('.ek-words')].find((e) => e.textContent.includes('WRITTEN'));
    expect(drawn.className).toBe('ek-words ek-font-nunito ek-size-large ek-ink-red');
    expect(drawn.innerHTML).toContain('<b>words</b>');
    expect(c.innerHTML).not.toContain('script'); // anchored: the same markup is found to hold the maker's <b>words</b> above
    expect(c.textContent).toContain('The High Water');
    expect(c.textContent).not.toContain(FORGED.historicalEvents[0].description); // anchored: the same text is found to hold the event's name on the line above
    expect(c.querySelector('[data-mark], .ek-marks')).toBeNull();
    expect(c.textContent).not.toMatch(/[\ue000-\ue0ff]/); // anchored: the same text is found to hold the event's name above
  });

  it('a part whose words were taken out is left out, its lead with it', async () => {
    const d = await fetchPublicDossier(null, { answer: served(town((t) => { t.history.founding.reason = BODY; })) });
    const c = draw(d);
    expect(c.textContent).toContain(FORGED.historicalEvents[0].name);
    expect(c.textContent).not.toContain(FORGED.founding.reason); // anchored: the same page is found to hold an event's name on the line above
    expect(c.textContent).not.toMatch(/Origin(?! )/); // anchored: the same page is found to hold an event's name above
  });

  it('the words pass the mask every shared word passes, and the private link and the import are opened too', async () => {
    const word = [...(Array.isArray(TERMS) ? TERMS : TERMS.keys?.() ?? Object.keys(TERMS))].find((x) => typeof x === 'string' && x.length > 3);
    const data = town((t) => { t.history.historicalEvents[0].description = `${BODY}<p>a ${word} thing</p>`; });
    const gallery = await fetchPublicDossier(null, { answer: served(data) });
    expect(gallery.ownWords).toHaveLength(1);
    expectAbsentWithAnchor(JSON.stringify(gallery), word, '"ownWords"');
    const link = await fetchPartyLinkDossier(null, { answer: { id: 'r1', name: 'Town', tier: 'town', slug: 's', dossier: town((t) => { t.history.founding.reason = `${BODY}WRITTEN`; }), pressed: true } });
    expect(link.ownWords.map((e) => [e.part, e.field, e.html])).toEqual([['part:history.founding', ['reason'], 'WRITTEN']]);
    row.value = { id: 'r1', name: 'Town', tier: 'town', data: town((t) => { t.history.founding.reason = `${BODY}<b>WRITTEN</b>`; }) };
    expect((await fetchDossierForImport('s')).settlement.history.founding.reason).toBe('WRITTEN');
  });

  it('a record with no words of the maker\'s passes the door untouched', () => {
    const t = editKitTown();
    expect(openOwnWords(t)).toEqual({ settlement: t, ownWords: [] });
    expect(openOwnWords(t).settlement).toBe(t);
  });
});
