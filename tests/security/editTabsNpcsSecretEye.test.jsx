/** @vitest-environment jsdom */
/**
 * editTabsNpcsSecretEye.test.jsx: EDIT TABS 1, A SECRET'S OWN EYE ON THE NPCs TAB (the chair's order of 21:16 UTC, point 6; the kit's
 * contract 6a, `SecretEye`).
 *   - one eye at each person's secret in Edit mode on the maker's own page, right after the secret's words; none out of Edit mode,
 *     none with no provider, none for anyone but the maker;
 *   - the address of each is the person's own (`field:npc:<the key the person's card eye uses>:secret`);
 *   - a press goes through the eye's one door with that address; an inert eye asks nothing;
 *   - the census: every place under src/components that reads a person's secret is classed; a new place reds this case.
 */
import React from 'react';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, cleanup, fireEvent } from '@testing-library/react';

vi.mock('../../src/lib/saves.js', () => ({ saves: { update: vi.fn(() => Promise.resolve()), isConfigured: false } }));

import { EditKitContext, INERT_KIT } from '../../src/components/editKit/EditKitContext.jsx';
import { partAt } from '../../src/domain/editKit/partFields.js';
import { galleryMemberKey } from '../../src/domain/display/publicSafe.js';
import { NPCsTab } from '../../src/components/new/tabs/NPCsTab.jsx';
import { editTabsTown } from '../fixtures/editTabsTown.js';

afterEach(() => { cleanup(); vi.restoreAllMocks(); });

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const town = editTabsTown();
const SECRETS = town.npcs.map((n) => `field:npc:${galleryMemberKey(n)}:secret`);
const OPEN = () => ({ closed: false, inert: false, why: null });
const kitOf = (over = {}) => ({ ...INERT_KIT, owner: true, hasPart: (a) => partAt(town, a) !== null, toggleHide: vi.fn(),
  openPart: vi.fn(), secretEye: OPEN, ...over });
const draw = (kit, props = {}) => render(kit
  ? <EditKitContext.Provider value={kit}><NPCsTab npcs={town.npcs} settlement={town} narrativeNote={null} {...props} /></EditKitContext.Provider>
  : <NPCsTab npcs={town.npcs} settlement={town} narrativeNote={null} {...props} />);
const secretEyes = (container) => [...container.querySelectorAll('[data-edit-kit-part^="field:npc:"]')];

describe('a secret\'s own eye on the NPCs tab', () => {
  it('in Edit mode one eye at each person\'s secret, by the person\'s own address, right after the secret\'s words', () => {
    const { container } = draw(kitOf({ editing: true }));
    const eyes = secretEyes(container);
    expect(eyes.map((e) => e.getAttribute('data-edit-kit-part')).sort()).toEqual([...SECRETS].sort());
    for (const e of eyes) {
      const line = e.closest('.lk-entry__line');
      expect(line.querySelector('.lk-entry__label').textContent).toMatch(/^Secret/);
      expect(e.querySelectorAll('[data-mark="open-eye"]').length).toBe(1);
      // the secret's own person: its card holds this eye and its own card address carries the same key
      const person = e.closest('.lk-people-person');
      const key = e.getAttribute('data-edit-kit-part').slice('field:npc:'.length, -':secret'.length);
      expect(person.querySelector('[data-edit-kit-part^="card:npc:"]').getAttribute('data-edit-kit-part')).toBe(`card:npc:${key}`);
    }
    expect(container.querySelector('[aria-label="Hide Alda Reeve\u2019s secret"]')).not.toBeNull();
  });
  it('none out of Edit mode, none with no provider, none on a reader\'s page, none for anyone but the maker', () => {
    for (const r of [draw(kitOf()), draw(null), draw(null, { publicDossier: true }), draw({ ...kitOf({ editing: true }), owner: false })]) {
      expect(secretEyes(r.container)).toEqual([]);
      r.unmount();
    }
  });
  it('a press goes through the eye\'s one door with the secret\'s own address; an inert eye asks nothing', () => {
    const kit = kitOf({ editing: true });
    const { container, unmount } = draw(kit);
    for (const e of secretEyes(container)) fireEvent.click(e.querySelector('.ek-mark'));
    expect(kit.toggleHide.mock.calls.map((c) => c[0]).sort()).toEqual([...SECRETS].sort());
    unmount();
    const inert = kitOf({ editing: true, secretEye: () => ({ closed: true, inert: true, why: 'private' }) });
    const r = draw(inert);
    for (const e of secretEyes(r.container)) fireEvent.click(e.querySelector('.ek-mark'));
    expect(inert.toggleHide).not.toHaveBeenCalled();
  });
});

/** Every source file under a directory. */
function sources(dir) {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) return sources(p);
    return /\.(jsx?|mjs|tsx?)$/.test(name) ? [p] : [];
  });
}

/**
 * THE CENSUS'S CLASSES: each file under src/components that reads a person's secret. `eye`: the secret is printed with its own eye;
 * the others print it on the maker's own page only, where the maker sees every secret whatever its eye says (what a reader is sent
 * is the server's cut), and are named in STATE for the chair.
 */
const PLACES = Object.freeze({
  'src/components/new/tabs/NPCsTab.jsx': 'eye',
  'src/components/new/tabs/peopleView.js': 'the card\'s read (prints nothing of its own)',
  'src/components/new/npcComponents.jsx': 'the dossier search\'s person card, the maker\'s page',
  'src/components/ChroniclePanel.jsx': 'the Chronicle panel\'s line for a person, the maker\'s page',
  'src/components/changeLog/changeFacts.js': 'the maker\'s own Chronicle: what they changed on a person; it reaches nobody else (tests/security/changeLogMakerAlone)',
  'src/components/session/SessionMode.jsx': 'session mode, the maker\'s table',
  'src/components/settlement/eventComposer/editSeed.js': 'the event composer\'s own field (an event\'s, not a person\'s card)',
  'src/components/settlement/eventComposer/buildEvent.js': 'the event composer\'s own field (an event\'s, not a person\'s card)',
  'src/components/editKit/editKitState.js': 'the kit\'s switch as drawn: which people hold a secret, read to draw "Hide all secrets"; prints nothing',
  'src/components/townPages/followsTold.js': '"What changes" on the maker\'s own change pages (WHAT CHANGES, 2026-12-25): whether a secret came, moved or went, told as the word "Secret" by the NPC\'s name; no word of it is printed',
  'src/components/townPages/TownPersonPage.jsx': 'a person\'s editing page: the secret\'s line, the maker\'s own saved page alone (drawn only where the adding pages\' door stands, in Edit mode), THE CHAIR\'s yes of 17:47 UTC on 2026-12-19',
});

describe('the census of the places that read a person\'s secret', () => {
  it('every such place under src/components is classed; the NPCs tab prints it with its own eye', () => {
    const reads = /\.secret\b|secret\?\.what/;
    const found = sources(join(ROOT, 'src', 'components')).filter((p) => !p.includes(`${join('organic', 'samples')}`))
      .filter((p) => readFileSync(p, 'utf8').split('\n').some((l) => reads.test(l)))
      .map((p) => relative(ROOT, p).split('\\').join('/'));
    expect(found.sort()).toEqual(Object.keys(PLACES).sort());
    expect(readFileSync(join(ROOT, 'src/components/new/tabs/NPCsTab.jsx'), 'utf8')).toMatch(/<SecretEye address=\{`field:npc:\$\{galleryMemberKey\(npc\)\}:secret`\}/);
  });
});
