/**
 * organicPeopleRollColon.test.jsx: THE ROLL'S OWN LABELS TAKE THE OWNER'S COLON (LOOK PEOPLE 4, 2026-12-12).
 *
 * The owner's word of 2026-12-12 ("after want, temperment, outstanding, etc, please add a ":""), ruled by the eighteenth
 * chair (E-124 point 4, with its correction of 18:36 UTC, E-129 point 4: no word is exempt): a capitals label that its
 * value follows on the same line ends in ONE colon, printed by the kit's one helper (Devices.jsx :: labelWords), never typed
 * by hand and never doubled. The proving People roll (src/components/organic/proving/PeopleRoll.jsx) prints its card's
 * labels itself: a trait's, the allegiance's and whereabouts' badges, a tie's kind ("Tie" when it has none), "Constraint",
 * "Wants", "Standing", "Disposition", "How they deal", "Secret". The look's own walk (organicOneForm unit 5) reads only the
 * pages that carry the look's main mark, which the roll's page does not, so this arm reads the roll's printed labels itself.
 *
 * THE WALK: the roll's four sample pages (the owner's and the players' face of the city and of the thorp), rendered fresh
 * from the registry as the committed pages are minted; on each, every label of a card (`.lk-entry__label` inside a person's
 * section) ends in exactly one colon and is not followed by a run that opens with one. A tie another person holds is a
 * run-in sentence ("<name> holds a tie to them: <kind>"), not a label: it prints no label and its words stand. A label with
 * nothing after it on its line takes none (E-124 point 4 (c)): a hand-built card, an ousted person with no allegiance, holds
 * "Exposed" bare.
 */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { JSDOM } from 'jsdom';
import { LOOK_SAMPLES, HousesAsTheApp, PEOPLE_HOSTS } from '../../src/components/organic/samples/look/registry.jsx';
import { VoicesAudience } from '../../src/components/primitives/CardVoice.jsx';
import PeopleRoll from '../../src/components/new/tabs/NPCsTab.jsx';
import cityPeople from '../../src/components/organic/samples/towns/city.people.json';

const ROOT = resolve(import.meta.dirname, '../..');
const PAGES = ['look-people-roll-city', 'look-people-roll-thorp', 'look-people-roll-players-city', 'look-people-roll-players-thorp'];
const docOfMarkup = (html) => new JSDOM(`<!doctype html><html lang="en"><body>${html}</body></html>`).window.document;
const docOf = (id) => docOfMarkup(renderToStaticMarkup(LOOK_SAMPLES.find((s) => s.id === id).render()));
const labelsOf = (doc) => [...doc.querySelectorAll('section.lk-people-person .lk-entry__label')];

describe('the proving People roll: every label of a card that its value follows ends in the owner\'s one colon', () => {
  it('on both faces of both towns: each label ends in exactly one colon, none followed by a colon run, the ties\' sentences untouched', () => {
    const faults = [];
    const counts = {};
    let byLines = 0;
    for (const id of PAGES) {
      const doc = docOf(id);
      const labels = labelsOf(doc);
      counts[id] = labels.length;
      for (const el of labels) {
        const words = el.textContent.trim();
        if (!/[^:]:$/.test(words)) faults.push(`${id}: "${words}" does not end in one colon`);
        if (/^\s*:/.test(el.nextSibling?.textContent ?? '')) faults.push(`${id}: "${words}" is followed by a colon run`);
      }
      for (const row of doc.querySelectorAll('section.lk-people-person [data-tie-direction="calledBy"]')) {
        byLines += 1;
        if (row.querySelector('.lk-entry__label')) faults.push(`${id}: a tie another holds prints a label`);
        if (!/ holds a tie to them(: [^:].*)?$/.test(row.textContent)) faults.push(`${id}: "${row.textContent}" is not the tie's sentence`);
      }
    }
    expect(faults).toEqual([]);
    // NON-VACUITY: every page prints labels; the owner's city prints the ties' kinds and the sentences of ties others hold.
    for (const id of PAGES) expect(counts[id], id).toBeGreaterThan(0);
    const city = labelsOf(docOf('look-people-roll-city'));
    const tieKinds = city.filter((el) => el.parentElement.dataset.tieDirection === 'own');
    expect(tieKinds.length).toBeGreaterThan(0);
    expect(byLines).toBeGreaterThan(0);
    const seen = new Set(city.map((el) => el.textContent.trim()));
    for (const w of ['Wants:', 'Temperament:', 'Secret:']) expect(seen.has(w), w).toBe(true);
  });

  it('the roll prints a label in one place, through the kit\'s labelWords; no colon is typed into a label\'s words', () => {
    const src = readFileSync(resolve(ROOT, 'src/components/new/tabs/NPCsTab.jsx'), 'utf-8');
    expect((src.match(/lk-entry__label/g) || []).length).toBe(1);
    expect(src).toMatch(/import \{[^}]*\blabelWords\b[^}]*\} from '\.\.\/\.\.\/organic\/Devices\.jsx'/); // TABS SWITCH A 1: the roll's new path
    expect(src).toMatch(/<span className="lk-entry__label">\{[^}]*labelWords\(label\)[^}]*\}<\/span>/);
    // anchored: the three lines above prove src is PeopleRoll.jsx and holds its one label span
    expect(src).not.toMatch(/label=["'{][^>\n]*:["'}]/);
  });

  it('a label with nothing after it on its line takes none: a hand-built ousted person with no allegiance holds "Exposed" bare', () => {
    const rec = cityPeople.states.owner;
    const npc = { ...rec.npcs[0], ousted: true, allegiance: undefined };
    const { voices, ...host } = PEOPLE_HOSTS.owner;
    const doc = docOfMarkup(renderToStaticMarkup(
      <VoicesAudience value={{ audience: voices, settlement: rec, customTraditions: [] }}>
        <HousesAsTheApp settlement={rec} viewer={{ playerView: false, publicDossier: false }}>
          <PeopleRoll npcs={[npc]} settlement={rec} narrativeNote={null} {...host} />
        </HousesAsTheApp>
      </VoicesAudience>,
    ));
    const exposed = labelsOf(doc).filter((el) => /^Exposed/.test(el.textContent));
    expect(exposed.map((el) => [el.textContent, el.nextSibling?.textContent ?? ''])).toEqual([['Exposed', ' ']]);
  });
});
