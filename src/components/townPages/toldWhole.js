import { followsTold, saidOnce } from './followsTold.js';
import { toldOf } from './WhatChanges.jsx';
import { FIELDS_APART } from '../../copy/townPages.js';
import { pagesSaying } from './heldNames.js';
import { withPeopleShown } from '../../domain/people/linesThatFit.js';

/**
 * townPages/toldWhole.js: THE WHOLE OF "WHAT CHANGES", FOR EVERY PAGE THAT HAS IT (WHAT CHANGES, 2026-12-25): what comes and goes, by the door's own lines (WhatChanges.jsx ::
 * toldOf), and what follows among the people and the powers, by the two settlements (followsTold.js), each thing said once.
 *
 * WHERE A PAGE ADDS A THING (`things`: an institution, a crisis, a good, a size, a resource) whoever comes with it stands under "Also added" already, so the column has no "Added"
 * of its own beside it. ANOTHER NAME (R119): the pages whose words took it along are told; put back, nothing of it is.
 *
 * @param {{ delta: any[], left: any[] }} steps the door's lines, laid together @param {(line: any) => boolean} isPressed is this line the press itself?
 * @param {any} before @param {any} after @param {Parameters<typeof toldOf>[4]} summarize
 * @param {{ altogether?: boolean, things?: boolean, stood?: any } & NonNullable<Parameters<typeof followsTold>[2]>} [how] `stood`: the settlement as its cards print it, where that is not `before`
 * @returns {import('./WhatChanges.jsx').Told}
 */
export function toldWhole(steps, isPressed, before, after, summarize, { altogether = false, things = false, stood = before, ...how } = {}) {
  // the people as their cards print them: a hook, a secret or a way of dealing the settlement bears no more is said otherwise there (people/linesThatFit.js)
  const follows = followsTold(withPeopleShown(stood), withPeopleShown(after), how);
  const names = (/** @type {any} */ town) => new Map((Array.isArray(town?.npcs) ? town.npcs : []).map((/** @type {any} */ p) => [String(p?.id), p?.name]));
  const [was, now] = [names(before), names(after)];
  const renamed = [...now].some(([id, name]) => was.has(id) && was.get(id) !== name);
  const once = saidOnce({ delta: steps.delta, left: steps.left.filter((l) => renamed || !NAME_LEFT.has(l.cause)) }, follows);
  const told = toldOf(once, isPressed, before, after, summarize, { altogether });
  if (things) {
    const comes = new Set(follows.came.filter(({ name }) => told.added.some((w) => w === name || w.startsWith(`${name}, `))).map(({ line }) => line));
    follows.cards.added = follows.cards.added.filter((line) => !comes.has(line));
  }
  // the ruling power that another size calls otherwise is told by "Who rules"
  const byRule = new Set(told.rulers.map(([, line]) => line));
  follows.parts = follows.parts.map((part) => (part.id === 'powers' ? { ...part, lines: part.lines.filter((line) => !byRule.has(line)) } : part)).filter((part) => part.lines.length);
  return { ...told, follows, things, renamedOn: renamed ? pagesNamed(steps.delta.filter((l) => l.cause === 'name_followed')) : [] };
}

/** What an NPC's new name leaves of the old one, by its causes (townEdit/personAttribute.js); said of the words that hold it, so told while anybody has another name. */
const NAME_LEFT = new Set(['still_names_old', 'history_names_old', 'neighbour_contacts_name_old']);

/** The part or the field a sentence stands in, the longest the pages tell apart. @param {string} part @param {unknown} field */
function placeSaid(part, field) {
  const keys = [part, ...String(field ?? '').split('.')].filter(Boolean);
  for (let n = keys.length; n > 1; n -= 1) if (FIELDS_APART.includes(keys.slice(0, n).join('.'))) return keys.slice(0, n).join('.');
  return part;
}

/** The pages whose words took a new name along, A to Z. @param {any[]} followed the door's lines of it @returns {string[]} */
export const pagesNamed = (followed) => pagesSaying(followed.map((l) => (l.thing.kind === 'tie' ? 'relationships' : placeSaid(l.thing.kind === 'person' ? 'npcs' : String(l.thing.name), l.field))));
