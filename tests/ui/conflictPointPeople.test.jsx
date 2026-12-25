/** @vitest-environment jsdom */
/**
 * conflictPointPeople.test.jsx: THE LINE THAT NAMES WHO STANDS FOR EACH POWER IN A CONFLICT, wherever a conflict is printed with its two
 * powers: Power, Overview, the dossier's search, the PDF and Foundry, on generated settlements. On the maker's pages every
 * conflict names its people, each name a door by id; a reader's page, drawn from the record the reader is served, names the maker's own
 * pair or nobody.
 */
import React from 'react';
import { afterEach, beforeAll, describe, expect, test } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { forged } from '../helpers/forgedTown.js';
import { playersRecordAtRest } from '../../src/domain/display/playersRecordAtRest.js';
import { oddsOfTie, pairsAtOdds, pointPeopleOf, readerPointPeopleOf } from '../../src/domain/people/pointPeople.js';
import { applyTownChange } from '../../src/domain/townEdit/door.js';
import { quarrelIdOf } from '../../src/domain/townEdit/peaceEnds.js';
import { followsTold } from '../../src/components/townPages/followsTold.js';
import { powerNameWithArticle } from '../../src/domain/display/powerSentenceName.js';
import { pointLineOf, pointLineWords } from '../../src/domain/display/pointPeopleLine.js';
import { buildDossierEntityIndex } from '../../src/domain/dossier/entityLinks.js';
import { mentionScopeFor } from '../../src/domain/dossier/linkMentions.js';
import { searchDossier } from '../../src/domain/dossier/dossierSearch.js';
import { DossierEntityContext } from '../../src/components/dossier/DossierEntityContext.jsx';
import { PowerTab } from '../../src/components/new/tabs/PowerTab.jsx';
import { OverviewTab } from '../../src/components/new/tabs/OverviewTab.jsx';
import { buildViewModel } from '../../src/pdf/lib/viewModel.js';
import { Overview } from '../../src/pdf/sections/Overview.jsx';
import { buildJournalPages } from '../../src/foundry/journalPages.js';

afterEach(cleanup);
/** @type {any[]} */ const TOWNS = [];
beforeAll(async () => {
  for (const [size, seed] of [['village', 'point-1'], ['town', 'point-2'], ['town', 'point-3'], ['city', 'point-4'], ['city', 'point-5'], ['metropolis', 'point-6']]) TOWNS.push(await forged(size, seed));
}, 120_000);

const squeeze = (/** @type {unknown} */ words) => String(words ?? '').replace(/\u2019/g, "'").replace(/\s+/g, ' ').trim(); // a print sets an apostrophe curly
const lines = (/** @type {HTMLElement} */ root) => [...root.querySelectorAll('[data-point-people]')];
/** The maker's page, its names linked by the dossier's own index. */
function makers(/** @type {any} */ s, /** @type {any} */ tab) {
  const entities = { index: buildDossierEntityIndex(s), navigateToEntity: () => {}, scope: mentionScopeFor(s, { playerView: false, publicDossier: false, tabs: [] }) };
  return render(<DossierEntityContext.Provider value={/** @type {any} */ (entities)}>{tab}</DossierEntityContext.Provider>).container;
}
/** The words of a print section's element tree. */
const printed = (/** @type {any} */ node) => {
  if (node == null || typeof node === 'boolean') return '';
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(printed).join('');
  return typeof node.type === 'function' ? printed(node.type(node.props)) : `${printed(node.props?.children)}\n`;
};

describe('the maker\'s pages', () => {
  test('NOT VACUOUS: the settlements have conflicts, and people on both sides', () => {
    const all = TOWNS.flatMap((s) => s.conflicts.map((/** @type {any} */ c) => pointPeopleOf(s, c)));
    expect(all.length).toBeGreaterThan(5);
    expect(all.filter((found) => found.people[0] && found.people[1]).length).toBeGreaterThan(all.length / 2);
  });
  test('Power: every conflict names its people, each name a door to that person by id', () => {
    for (const s of TOWNS) {
      const root = makers(s, <PowerTab powerStructure={s.powerStructure} settlement={s} narrativeNote={null} />);
      const want = s.conflicts.map((/** @type {any} */ c) => pointLineWords(pointLineOf(s, c))).filter(Boolean).sort();
      expect(lines(root).map((p) => squeeze(p.textContent)).sort()).toEqual(want);
      const doors = lines(root).flatMap((p) => [...p.querySelectorAll('[data-entity-type="npc"]')].map((a) => squeeze(a.textContent))).sort();
      const names = s.conflicts.flatMap((/** @type {any} */ c) => pointLineOf(s, c)?.sides.map((side) => side.name) ?? []).sort();
      expect(doors).toEqual(names);
      cleanup();
    }
  });
  test('Overview: the same line under each conflict', () => {
    for (const s of TOWNS) {
      const root = makers(s, <OverviewTab settlement={s} />);
      const want = s.conflicts.map((/** @type {any} */ c) => pointLineWords(pointLineOf(s, c))).filter(Boolean).sort();
      expect(lines(root).map((p) => squeeze(p.textContent)).sort()).toEqual(want);
      cleanup();
    }
  });
  test('a rename follows by itself, and no conflict holds a person', () => {
    const s = structuredClone(TOWNS.find((town) => town.conflicts.some((/** @type {any} */ c) => pointPeopleOf(town, c).people[0])));
    const conflict = s.conflicts.find((/** @type {any} */ c) => pointPeopleOf(s, c).people[0]);
    const [id] = pointPeopleOf(s, conflict).people;
    const before = JSON.stringify(s.conflicts);
    s.npcs.find((/** @type {any} */ n) => n.id === id).name = 'Quillon Renamed';
    const root = makers(s, <PowerTab powerStructure={s.powerStructure} settlement={s} narrativeNote={null} />);
    expect(lines(root).some((p) => squeeze(p.textContent).includes('Quillon Renamed for '))).toBe(true);
    expect(JSON.stringify(s.conflicts)).toBe(before);
    for (const c of [...s.conflicts, ...s.powerStructure.conflicts]) {
      expect(Object.keys(c).sort()).toEqual(['desc', 'intensity', 'issue', 'parties', 'plotHooks', 'stakes']);
      for (const n of s.npcs) expect(JSON.stringify(c)).not.toContain(n.id);
    }
  });
  test('the search finds a conflict by the name of a person who stands in it', () => {
    let found = 0;
    for (const s of TOWNS) {
      for (const c of s.conflicts) {
        for (const side of pointLineOf(s, c)?.sides ?? []) {
          const groups = searchDossier(s, side.name).groups.flatMap((g) => g.objects ?? g.results ?? g.items ?? []);
          expect(groups.some((/** @type {any} */ o) => o.type === 'conflict' && o.raw?.issue === c.issue), `${side.name} finds ${c.parties.join(' against ')}`).toBe(true);
          found += 1;
        }
      }
    }
    expect(found).toBeGreaterThan(5);
  });
  test('the PDF and Foundry print the same words', () => {
    for (const s of TOWNS) {
      const vm = buildViewModel({ settlement: s });
      const want = s.conflicts.map((/** @type {any} */ c) => pointLineWords(pointLineOf(s, c)));
      expect(vm.overview.conflicts.map((/** @type {any} */ c) => c.pointPeople)).toEqual(want);
      expect(vm.power.conflicts.map((/** @type {any} */ c) => c.pointPeople)).toEqual(want);
      const page = printed(Overview({ vm }));
      const power = buildJournalPages(vm, { settlement: s }).find((p) => p.name === 'Power')?.markdown ?? '';
      for (const line of want.filter(Boolean)) {
        expect(squeeze(page)).toContain(line);
        expect(squeeze(power)).toContain(line);
      }
    }
  });
});

describe('"What changes" tells it, people first', () => {
  const part = (/** @type {any} */ told, /** @type {string} */ id) => told.parts.find((/** @type {any} */ p) => p.id === id)?.lines ?? [];
  test('a point person taken away: who stands for the power now', () => {
    let told = 0;
    for (const s of TOWNS) {
      for (const c of s.conflicts) {
        const was = pointPeopleOf(s, c).people;
        if (!was[0]) continue;
        const done = applyTownChange({ id: 'x', settlement: structuredClone(s) }, { kind: 'remove-person', id: was[0] });
        if (!done.ok) continue;
        const after = /** @type {any} */ (done.town.settlement);
        const now = pointPeopleOf(after, c).people;
        const lines = part(followsTold(s, after), 'conflicts-changed');
        const issue = c.issue.charAt(0).toLowerCase() + c.issue.slice(1);
        now.forEach((id, i) => {
          if (!id || id === was[i]) return;
          const name = after.npcs.find((/** @type {any} */ n) => n.id === id).name;
          expect(lines, `${s.name}: ${c.parties.join(' against ')}`).toContain(`${name} now stands for ${powerNameWithArticle(c.parties[i])} in the conflict over ${issue}.`);
          told += 1;
        });
        if (!now[0]) expect(lines.filter((/** @type {string} */ l) => l.includes(` now stands for ${powerNameWithArticle(c.parties[0])} in the conflict over ${issue}.`))).toEqual([]);
      }
    }
    expect(told).toBeGreaterThan(3);
  });
  test('peace made between the last two at odds: the conflict ends, said in one sentence and once', () => {
    let ended = 0;
    for (const s of TOWNS) {
      for (const c of s.conflicts) {
        let row = { id: 'x', settlement: structuredClone(s) };
        for (let step = 0; step < 30; step += 1) {
          const before = row.settlement;
          const [best] = pairsAtOdds(before.npcs, before.relationships, c.parties[0], c.parties[1]);
          if (!best) break;
          const tie = before.relationships.find((/** @type {any} */ t) => oddsOfTie(t) && [String(t.from), String(t.to)].sort().join() === [String(best.a.id), String(best.b.id)].sort().join());
          const done = applyTownChange(row, { kind: 'remove-tie', id: String(tie.id) });
          if (!done.ok) break;
          const after = /** @type {any} */ (done.town.settlement);
          if (after.conflicts.length < before.conflicts.length) {
            const lines = part(followsTold(before, after), 'conflicts-ended');
            expect(lines, `${s.name}: ${c.parties.join(' against ')}`).toEqual([`The conflict between ${powerNameWithArticle(c.parties[0])} and ${powerNameWithArticle(c.parties[1])} ends.`]);
            ended += 1;
            break;
          }
          row = /** @type {any} */ (done.town);
        }
      }
    }
    expect(ended).toBeGreaterThan(3);
  });
  test('a conflict its maker deletes is told as before, by its two powers and what it is about', () => {
    const s = TOWNS.find((town) => town.conflicts.length);
    const [c] = s.conflicts;
    const done = applyTownChange({ id: 'x', settlement: structuredClone(s) }, { kind: 'remove-quarrel', id: quarrelIdOf(c) });
    expect(done.ok).toBe(true);
    expect(part(followsTold(s, /** @type {any} */ (done).town.settlement), 'conflicts-ended')).toEqual([`${c.parties[0]} against ${c.parties[1]}: ${c.issue}`]);
  });
});

describe('a reader\'s page', () => {
  test('names the maker\'s own pair or nobody, from the record the reader is served', () => {
    let named = 0;
    for (const s of TOWNS) {
      const served = JSON.parse(JSON.stringify(playersRecordAtRest(s)));
      const root = render(<PowerTab powerStructure={served.powerStructure} settlement={served} narrativeNote={null} publicDossier />).container;
      const want = served.conflicts.map((/** @type {any} */ c) => pointLineWords(pointLineOf(served, c, { reader: true }))).filter(Boolean).sort();
      expect(lines(root).map((p) => squeeze(p.textContent)).sort()).toEqual(want);
      for (const c of served.conflicts) {
        const theirs = readerPointPeopleOf(served, c);
        if (!theirs.standing) continue;
        named += 1;
        const own = s.conflicts.find((/** @type {any} */ x) => x.issue === c.issue && String(x.parties) === String(c.parties));
        expect(theirs.people).toEqual(pointPeopleOf(s, own).people);
      }
      cleanup();
      const overview = render(<OverviewTab settlement={served} publicDossier />).container;
      expect(lines(overview).map((p) => squeeze(p.textContent)).sort()).toEqual(want);
      cleanup();
    }
    expect(named).toBeGreaterThanOrEqual(0);
  });
});
