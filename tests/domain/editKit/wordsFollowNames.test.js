/**
 * R119 (the owner, 17:01 UTC on 2026-12-22: "if we change the name of something, all of its links' names change as well?"): A NEW NAME IS TAKEN BY
 * EVERY SENTENCE THAT LINKS TO THE THING, the maker's own, a rumour's and the history's, in the record and beside it; nothing else moves.
 */
import { describe, expect, it } from 'vitest';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { ITEM_LINE, PART_KINDS } from '../../../src/domain/editKit/partFields.js';
import { SENTENCE_HOMES, sayInRecord } from '../../../src/domain/editKit/sentenceHomes.js';
import { namesMoved, renamedBetween, wordsFollowBeside, wordsFollowInRecord } from '../../../src/domain/editKit/wordsFollowNames.js';
import { withOwnWords } from '../../../src/domain/editKit/ownWords.js';
import { renameTownInRecord } from '../../../src/domain/townRename.js';

const power = (faction, more = {}) => ({ faction, power: 20, desc: 'They hold their own.', ...more });
const town = () => ({
  id: 'town-1', name: 'Ashford', tier: 'town', institutions: [{ name: 'Granary', desc: 'Kept by Mara Vell.' }], conflicts: [], relationships: [],
  npcs: [
    { id: 'npc_1', name: 'Mara Vell', role: 'Reeve', plotHooks: ['Tomas Reed owes Mara Vell money.'], presentation: { behaviour: 'Counts twice.' } },
    { id: 'npc_2', name: 'Tomas Reed', role: 'Miller', activeConstraint: 'Cannot cross the Merchants or Mara Vell.', goal: { short: 'Outlive Vell.' } },
  ],
  history: { founding: { reason: 'Mara Vell’s grandmother built the ford.' }, historicalEvents: [{ id: 'event_1', name: 'The Dry Year', description: 'Mara Vell opened the Granary.' }], currentTensions: [] },
  powerStructure: { factions: [power('Merchants', { isGoverning: true }), power('The Dawn Choir')], conflicts: [], recentConflict: 'The Merchants and the Dawn Choir fell out over the mill.' },
  dmNotes: { rumours: { edits: {}, added: [{ id: 'rumour.own.1', words: 'They say Tomas Reed lit the fire in the Dry Year.', truth: 'Mara Vell did.' }] } },
});
const change = (s, edit) => { const next = JSON.parse(JSON.stringify(s)); edit(next); return next; };
const own = (part, field, html) => ({ part, field, html, font: 'lora', size: 'body', ink: 'ink' });

describe('every sentence that links to a renamed thing', () => {
  it('takes an NPC\'s new name wherever it stands, in the possessive too; a surname alone stays, and so does the title of a past event', () => {
    const before = town();
    const { settlement, where } = wordsFollowInRecord(before, change(before, (s) => { s.npcs[0].name = 'Isolde Marsh'; }));
    expect(settlement.npcs[0].plotHooks).toEqual(['Tomas Reed owes Isolde Marsh money.']);
    expect(settlement.npcs[1].activeConstraint).toBe('Cannot cross the Merchants or Isolde Marsh.');
    expect(settlement.npcs[1].goal.short).toBe('Outlive Vell.');
    expect(settlement.history.founding.reason).toBe('Isolde Marsh’s grandmother built the ford.');
    expect(settlement.dmNotes.rumours.added[0].truth).toBe('Isolde Marsh did.');
    expect(where).toContain('npcs[1].activeConstraint');
    expect(before.npcs[0].plotHooks).toEqual(['Tomas Reed owes Mara Vell money.']);
  });

  it('two powers that exchange their names exchange them in every sentence', () => {
    const before = town();
    const after = change(before, (s) => {
      s.powerStructure.factions[0] = power('The Dawn Choir', { isGoverning: true, formerNames: ['Merchants'] });
      s.powerStructure.factions[1] = power('Merchants', { formerNames: ['The Dawn Choir'] });
    });
    expect(wordsFollowInRecord(before, after).settlement.powerStructure.recentConflict).toBe('The Dawn Choir and the Merchants fell out over the mill.');
    expect(renamedBetween(before, after).map((one) => [one.oldName, one.newName])).toEqual([['Merchants', 'The Dawn Choir'], ['The Dawn Choir', 'Merchants']]);
  });

  it('a sentence the change itself wrote is left as it wrote it, and no name moved is nothing to do', () => {
    const before = town();
    const after = change(before, (s) => { s.npcs[0].name = 'Mara Vell the Younger'; s.history.founding.reason = 'Mara Vell the Younger’s grandmother built the ford.'; });
    const { settlement } = wordsFollowInRecord(before, after);
    expect(settlement.history.founding.reason).toBe('Mara Vell the Younger’s grandmother built the ford.');
    expect(settlement.dmNotes.rumours.added[0].truth).toBe('Mara Vell the Younger did.');
    expect(namesMoved(before, change(before, (s) => { s.npcs[0].role = 'Judge'; }))).toBeNull();
    expect(wordsFollowInRecord(before, after, null)).toEqual({ settlement: after, where: [] });
  });

  it('an item its list knows by its words keeps the words it is found by', () => {
    const before = { ...town(), economicState: { safetyProfile: { plotHooks: ['Mara Vell pays the guard.'] } } };
    const { settlement } = wordsFollowInRecord(before, change(before, (s) => { s.npcs[0].name = 'Isolde Marsh'; }));
    expect(settlement.economicState.safetyProfile.plotHooks).toEqual(['Mara Vell pays the guard.']);
  });

  it('the maker\'s words beside the record follow a run of changes, a past event\'s new name among them', () => {
    const before = town();
    const once = change(before, (s) => { s.npcs[0].name = 'Isolde Marsh'; });
    const twice = change(once, (s) => { s.npcs[0].name = 'Isolde Fen'; });
    const edits = [own('part:history.founding', ['overcoming'], '<b>Mara Vell</b> dug the well.')];
    expect(wordsFollowBeside(edits, [before, once, twice])[0].html).toBe('<b>Isolde Fen</b> dug the well.');
    const named = [own('card:event:event_1', ['name'], 'The Long Drought'), ...edits];
    const follow = namesMoved(before, withOwnWords(before, named));
    expect(follow.inText('They say Tomas Reed lit the fire in the Dry Year.')).toBe('They say Tomas Reed lit the fire in the Long Drought.');
  });
});

describe('the door and the settlement\'s own name', () => {
  it('a rename at the one door carries the maker\'s typed lines, names the page that changed, and leaves no line about the old name behind', () => {
    const done = applyTownChange({ settlement: town() }, { kind: 'set-person-attribute', id: 'npc_1', attribute: 'name', value: 'Isolde Marsh' });
    expect(done.ok).toBe(true);
    expect(done.town.settlement.npcs[1].activeConstraint).toBe('Cannot cross the Merchants or Isolde Marsh.');
    expect(done.delta).toContainEqual({ op: 'change', thing: { kind: 'person', id: 'npc_2' }, field: 'activeConstraint', cause: 'name_followed' });
    expect(done.left.filter((line) => /names?_old/.test(line.cause) && /^npcs|^history|^dmNotes/.test(line.where || ''))).toEqual([]);
  });

  it('a settlement\'s new name reaches the same sentences, once each, even where it holds the old one', () => {
    const before = change(town(), (s) => { s.npcs[1].plotHooks = ['Leaves Ashford at dawn.']; s.arrivalScene = 'Ashford sleeps.'; });
    const after = renameTownInRecord(before, 'Ashford', 'New Ashford');
    expect(after.npcs[1].plotHooks).toEqual(['Leaves New Ashford at dawn.']);
    expect(after.arrivalScene).toBe('New Ashford sleeps.');
  });

  it('every sentence the editing page can open stands in the one list, and a record none of them holds comes back as it is', () => {
    const missing = Object.values(PART_KINDS).flatMap((kind) => {
      const homes = kind.address ? [kind.home] : [...(kind.item ? [kind.item] : kind.lists || []), ...(kind.also || [])].map((list) => [...list, '*']);
      return homes.flatMap((home) => kind.fields.filter(([key]) => key !== 'name' && key !== 'issue').map(([key]) => (key === ITEM_LINE ? home.slice(0, -1) : [...home, key]).join('.')));
    }).filter((place) => !SENTENCE_HOMES.some((home) => home === place || (home.endsWith('.*') && place.startsWith(home.slice(0, -1)) && !place.slice(home.length - 1).includes('.'))));
    expect(missing).toEqual([]);
    const bare = { name: 'Ashford' };
    expect(sayInRecord(bare, bare, (words) => `${words}!`)).toBe(bare);
  });
});
