/**
 * forge-sample/changes.mjs: what a DM may do to a settlement once it is made, drawn from what the pages would offer for this settlement as it
 * stands, and carried through the site's own road (store/townEditSession.js over domain/townEdit/door.js).
 * Additions, edits and removals come up in equal parts; within each, every kind that has something to offer comes up as often as the others.
 */
import { takeEvents } from './collector.mjs';
import { stream } from './rng.mjs';
import { get, set, site } from './site.mjs';
import { TYPED_LINES, TYPED_NAMES } from './weights.mjs';

const list = (/** @type {any} */ v) => (Array.isArray(v) ? v : []);
const flat = (/** @type {any} */ groups) => list(groups).flatMap((g) => list(g?.rows ?? g?.entries));
/** @type {string[] | null} */
let houses = null;
/** Every institution the adding page lists: the whole catalogue, each name once. */
const housesListed = () => { houses ??= [...new Set(Object.values(site.lookups.getFullCatalogWithTierMeta()).flatMap((rows) => Object.keys(/** @type {any} */ (rows))))]; return houses; };

/** The stored rumours as the page's Save leaves them (TownRumoursPage.jsx `laid`): one about a rumour the town no longer makes goes. @param {any} t */
const rumoursLeft = (t) => { const now = site.rumourEdits.rumourEditsOf(t); const made = new Set(site.townRumours.townRumorsOf(t).map((/** @type {any} */ r) => r.id)); const removed = list(now.removed).filter((id) => made.has(id)); return { edits: Object.fromEntries(Object.entries(now.edits ?? {}).filter(([id]) => made.has(id))), added: list(now.added), ...(removed.length ? { removed } : {}) }; };

/**
 * One of the names a page lists: half the time any of them, red or not, half the time one the page says would fit.
 * @param {string[]} names @param {any} s @param {(name: string) => { fits: boolean, reasons?: any[] }} fitOf
 */
function oneListed(names, s, fitOf) {
  if (!names.length) return null;
  const any = s.chance(0.5);
  let name = s.pick(names); let fit = fitOf(name);
  for (let tries = 0; !any && !fit.fits && tries < 4; tries += 1) { name = s.pick(names); fit = fitOf(name); }
  return { name, fit };
}
const people = (/** @type {any} */ t) => list(t.npcs).filter((p) => p?.id != null);
const cardId = (/** @type {string} */ kind, /** @type {any} */ card) => String(site.parts.cardPartAddress(kind, card) ?? '').replace(/^card:[a-z]+:/, '');

/**
 * What each kind offers: a town and a chance in, `{ change, red, page }` or null out. `page` is the page's key, as the usage totals name it.
 * @type {Record<'add'|'edit'|'remove', Record<string, (t: any, s: any) => any>>}
 */
export const OFFERS = {
  add: {
    'add-institution': (t, s) => {
      const held = new Set(list(t.institutions).map((i) => i?.name));
      const got = oneListed(housesListed().filter((n) => !held.has(n)), s, (n) => site.institutionFit.institutionFit(t, n));
      return got && { change: { kind: 'add-institution', name: got.name, ...(list(got.fit.reasons).some((r) => r.code === 'absorbed-by') ? { keepApart: true } : {}) }, red: !got.fit.fits, page: 'institution' };
    },
    'add-export': (t, s) => {
      const held = site.goodsListed.heldGoods(t).exports;
      const own = new Set(held.map((/** @type {string} */ e) => e.toLowerCase())); // "Healing waters (bottled)" is a name whole (goodFit.js `goodChoices`)
      const bare = new Set([...own].map((e) => e.replace(/\s*\([^)]*\)$/, '')));
      const labels = site.goodFit.goodsUniverse().map((/** @type {any} */ g) => g.label).filter((/** @type {string} */ l) => !bare.has(l.toLowerCase()) && !own.has(l.toLowerCase()) && site.goodsListed.goodListed(l, 'export', held));
      const got = oneListed(labels, s, (l) => site.goodFit.goodFit(t, l));
      return got && { change: { kind: 'add-export', label: got.name }, red: !got.fit.fits, page: 'trade' };
    },
    'add-import': (t, s) => {
      const held = site.goodsListed.heldGoods(t).imports;
      const labels = site.houseGoods.importChoices().filter((/** @type {string} */ l) => site.goodsListed.goodListed(l, 'import', held));
      const got = oneListed(labels, s, (l) => site.importFit.importFit(t, l));
      return got && !list(got.fit.reasons).some((r) => r.code === 'already-held') ? { change: { kind: 'add-import', label: got.name }, red: !got.fit.fits, page: 'trade' } : null;
    },
    'add-crisis': (t, s) => {
      const rows = list(site.crisisChoices.crisisChoices(t).rows ?? flat(site.crisisChoices.crisisChoices(t).groups));
      if (!rows.length) return null;
      const fitting = rows.filter((r) => r.fit?.fits); const row = s.pick(s.chance(0.5) && fitting.length ? fitting : rows);
      return { change: { kind: 'add-crisis', type: row.type }, red: !row.fit?.fits, page: 'crisis' };
    },
    'add-person': (t, s) => {
      // the page asks for the house first; a house with a face of its own offers that role alone, or a typed one (TownPersonPage.jsx `roles`)
      const live = site.roster.liveInstitutions(t); const house = live.length && s.chance(0.6) ? s.pick(live) : null;
      const own = house ? site.catalog.faceOfInstitution(house) : null; const face = own && own !== site.catalog.FACE_SEAT ? own : null;
      const typed = s.chance(0.25); const role = typed ? s.pick(TYPED_LINES.role) : face ?? s.pick(site.addPerson.addablePersonRoles());
      return { change: { kind: 'add-person', role: typeof role === 'string' ? role : role.role ?? role.name, ...(typed ? { roleTyped: true } : {}), institution: house?.name ?? null, ...(s.chance(0.3) ? { name: s.pick(TYPED_NAMES) } : {}) }, red: false, page: 'person' };
    },
    'add-rumour': (t, s) => {
      const now = rumoursLeft(t); const id = `${site.rumourEdits.OWN_RUMOUR_PREFIX}${s.int(1e9).toString(36)}`;
      const ready = s.chance(0.5) ? site.rumourWords.readyRumoursOf(t) : [];
      const live = site.roster.liveInstitutions(t);
      const one = ready.length ? s.pick(ready) : { words: s.pick(TYPED_LINES.rumour), truth: s.pick(TYPED_LINES.truth) };
      return { change: { kind: 'edit-rumours', rumours: { ...now, added: [...list(now.added), { id, words: one.words, truth: one.truth, place: live.length && s.chance(0.7) ? s.pick(live).name : '' }] } }, red: false, page: 'rumours:add', ready: !!ready.length };
    },
  },
  edit: {
    'set-person-attribute': (t, s) => {
      const who = people(t); if (!who.length) return null;
      const id = s.pick(who).id; const attribute = s.pick(site.attribute.PERSON_ATTRIBUTES);
      const part = attribute === 'goal' ? s.pick(['short', 'long']) : attribute === 'temperament' ? s.pick(['temperament', 'flaw']) : undefined;
      const change = /** @type {any} */ ({ kind: 'set-person-attribute', id, attribute, ...(part ? { part } : {}) });
      const field = attribute;
      if (attribute === 'name') { if (s.chance(0.5)) change.ask = s.int(5); else change.value = s.pick(TYPED_NAMES); return { change, red: false, page: `person:${id}`, field }; }
      const told = site.attribute.personAttributeOptions(t, id, attribute, { part });
      const options = list(told.options);
      if (attribute === 'tie') { const all = [...options, ...(told.none && told.current !== null ? [site.attribute.NO_TIE] : [])]; if (!all.length) return null; change.value = s.pick(all); return { change, red: false, page: `person:${id}`, field }; }
      if (options.length && s.chance(0.6)) { change.value = s.pick(options); return { change, red: false, page: `person:${id}`, field, ready: true, shown: options.slice(0, 5), was: told.current }; }
      change.typed = s.pick(TYPED_LINES[part === 'flaw' ? 'flaw' : attribute] ?? TYPED_LINES.any);
      return { change, red: false, page: `person:${id}`, field, shown: options.slice(0, 5), was: told.current };
    },
    'set-backs': (t, s) => {
      const live = site.roster.liveInstitutions(t).filter((/** @type {any} */ i) => !site.catalog.isFabricInstitution(i)); if (!live.length) return null; // no quill stands on the fabric of the place (InstitutionsTab.jsx `mayEditBacks`)
      const house = s.pick(live).name; const at = site.pushed.offeredPointsOf(t, house);
      if (!at?.listed?.length) return null;
      const n = s.int(at.listed.length); const split = site.sliders.moveShare(at.split, n, s.int(21) * 5);
      if (split === at.split || split.every((/** @type {number} */ v, /** @type {number} */ i) => v === at.split[i])) return null;
      return { change: { kind: 'set-backs', house, split: at.listed.map((/** @type {string} */ name, /** @type {number} */ i) => [name, split[i]]), at: n }, red: false, page: `backs:${house}` };
    },
    'choose-ruler': (t, s) => { const rows = list(site.rulers.rulerChoicesOf(t)).filter((r) => !r.on); return rows.length ? { change: { kind: 'choose-ruler', power: s.pick(rows).id }, red: false, page: 'powers' } : null; },
    'choose-government': (t, s) => { const rows = list(site.governments.governmentChoicesOf(t)).filter((r) => !r.on); return rows.length ? { change: { kind: 'choose-government', name: s.pick(rows).id }, red: false, page: 'powers' } : null; },
    'rename-powers': (t, s) => { const rows = list(t.powerStructure?.factions).filter((f) => f?.faction && f.hidden !== true); return rows.length ? { change: { kind: 'rename-powers', renames: [[s.pick(rows).faction, s.pick(TYPED_LINES.power)]] }, red: false, page: 'powers' } : null; },
    'rename-government': (t, s) => (t.powerStructure?.seat && site.record.governmentNameOf(t) ? { change: { kind: 'rename-government', to: s.pick(TYPED_LINES.government.filter((/** @type {string} */ n) => n !== site.record.governmentNameOf(t))) }, red: false, page: 'powers' } : null),
    'set-tie': (t, s) => {
      const rows = s.some(list(t.relationships), 6);
      for (const row of rows) {
        const id = cardId('relationship', row); let now = site.ties.tieChoices(t, id); if (!now) continue;
        const one = s.pick(['from', 'to', 'tie', 'tie']);
        if (one === 'from' && now.first.length > 1) now = site.ties.tieChoices(t, id, { from: s.pick(now.first) });
        if (one === 'to' && now.second.length > 1) now = site.ties.tieChoices(t, id, { to: s.pick(now.second) });
        const fits = now.kinds.filter((/** @type {any} */ k) => k.fits); if (!fits.length) continue;
        const tie = one === 'tie' || !fits.some((/** @type {any} */ k) => k.key === now.tie) ? s.pick(fits).key : now.tie;
        if (now.from === now.to || (now.from === String(row.from) && now.to === String(row.to) && tie === row.archetypeKey)) continue;
        return { change: { kind: 'set-tie', id, from: now.from, to: now.to, tie }, red: false, page: 'part:relationship' };
      }
      return null;
    },
    'set-quarrel': (t, s) => {
      for (const row of s.some(list(t.conflicts), 6)) {
        const id = cardId('conflict', row); let now = site.quarrels.quarrelChoices(t, id); if (!now) continue;
        if (s.chance(0.5)) now = site.quarrels.quarrelChoices(t, id, s.chance(0.5) && now.first.length ? { from: s.pick(now.first) } : { to: s.pick(now.second.length ? now.second : [now.to]) });
        const fits = now.kinds.filter((/** @type {any} */ k) => k.fits); if (!fits.length) continue;
        const about = s.pick(fits).key;
        if (now.from === now.to || (now.from === row.parties[0] && now.to === row.parties[1] && about === now.about)) continue;
        return { change: { kind: 'set-quarrel', id, from: now.from, to: now.to, about }, red: false, page: 'part:conflict' };
      }
      return null;
    },
    'edit-rumour': (t, s) => {
      const made = site.townRumours.townRumorsOf(t); if (!made.length) return null;
      const now = rumoursLeft(t); const id = s.pick(made).id;
      const ready = s.chance(0.6) ? site.rumourWords.readyRumoursOf(t, id) : [];
      const one = ready.length ? s.pick(ready) : { words: s.pick(TYPED_LINES.rumour), truth: s.pick(TYPED_LINES.truth) };
      return { change: { kind: 'edit-rumours', rumours: { ...now, edits: { ...now.edits, [id]: one.line !== undefined ? { line: one.line } : { words: one.words, truth: one.truth } } } }, red: false, page: `rumours:${id}`, ready: !!ready.length };
    },
  },
  remove: {
    'remove-institution': (t, s) => held('institution', t, s), 'remove-export': (t, s) => held('trade', t, s, 'export'), 'remove-import': (t, s) => held('trade', t, s, 'import'), 'remove-crisis': (t, s) => held('crisis', t, s),
    'remove-person': (t, s) => gone('npc', people(t), s), 'remove-event': (t, s) => gone('event', list(t.history?.historicalEvents), s), 'remove-tension': (t, s) => gone('tension', list(t.history?.currentTensions), s),
    'remove-tie': (t, s) => gone('relationship', list(t.relationships), s), 'remove-quarrel': (t, s) => gone('conflict', list(t.conflicts), s),
    'remove-rumour': (t, s) => { const made = site.townRumours.townRumorsOf(t); if (!made.length) return null; const now = rumoursLeft(t); const id = s.pick(made).id; const edits = Object.fromEntries(Object.entries(now.edits).filter(([k]) => k !== id)); return { change: { kind: 'edit-rumours', rumours: { ...now, edits, removed: [...new Set([...list(now.removed), id])] } }, red: false, page: `rumours:${id}` }; },
  },
};
/** @param {string} of @param {any} t @param {any} s @param {string} [side] */
function held(of, t, s, side) {
  const rows = site.held.heldEntries(of, t).filter((/** @type {any} */ e) => !side || e.side === side);
  return rows.length ? { change: s.pick(rows).change, red: false, page: of } : null;
}
/** @param {string} card @param {any[]} rows @param {any} s */
function gone(card, rows, s) {
  if (!rows.length) return null;
  const row = s.pick(rows); const address = card === 'npc' ? `card:npc:${row.id}` : site.parts.cardPartAddress(card, row);
  const change = site.removal.removalStepOf(address);
  return change ? { change, red: false, page: card === 'npc' ? `person:${row.id}` : `part:${card}` } : null;
}

/** The next change of a row: what is offered of one of the three sorts, each kind as often as the others. @param {any} town @param {any} s @param {'add'|'edit'|'remove'} sort */
export function nextChange(town, s, sort) {
  for (const name of s.some(Object.keys(OFFERS[sort]), 99)) { const got = OFFERS[sort][name](town, s); if (got) return { ...got, name, sort }; }
  return null;
}
/** The three sorts in equal parts over any three changes, in an order of the row's own. @param {number} row @param {number} n */
export function sortsOf(row, n) {
  const s = stream(`sorts:${row}`); const out = [];
  while (out.length < n) out.push(...s.some(/** @type {const} */ (['add', 'edit', 'remove']), 3));
  return out.slice(0, n);
}

/** The site's own open road of a change: the working copy, the change, "Save". */
export function openRow(/** @type {any} */ row) { set((/** @type {any} */ d) => { d.savedSettlements = [row]; d.activeSaveId = row.id; d.settlement = row.settlement; d.townEdit = null; }); }

/**
 * One change made and saved as its page does it.
 * @param {any} row the saved row @param {any} offer what nextChange drew
 * @returns {Promise<{ ok: boolean, code?: string, detail?: any, before: any, after: any, delta: any[], left: any[], cpu: number, saved: any, events: any[] }>}
 */
export async function makeChange(row, offer) {
  const { session, usage, reasons, picked, tally } = site;
  const before = row.settlement; const town = row.id;
  const key = offer.page; const part = key.startsWith('part:') ? null : reasons.townPageCode(key);
  const began = session.beginTownEdit(get, set, town);
  if (!began.ok) return { ok: false, code: `begin:${began.code}`, before, after: before, delta: [], left: [], cpu: 0, saved: null, events: takeEvents() };
  const at = process.cpuUsage();
  const done = await session.applyTownEditChange(get, set, offer.change);
  const used = process.cpuUsage(at); const cpu = (used.user + used.system) / 1000;
  if (!done.ok) {
    session.cancelTownEdit(get, set);
    if (part) usage.usedTool('town_page', 'cancel', { part });
    return { ok: false, code: done.code, detail: done.detail, before, after: session.selectTownEdit(get())?.town?.settlement ?? get().savedSettlements[0]?.settlement, delta: [], left: [], cpu, saved: null, events: takeEvents() };
  }
  if (part === 'backs') usage.usedTool('backing', 'moved');
  const after = get().townEdit.steps.at(-1).town.settlement;
  const saved = await session.saveTownEdit(get, set);
  if (saved.ok) {
    if (part) usage.usedTool('town_page', 'save', { part }); else usage.usedTool('editing_page', offer.sort === 'remove' ? 'delete' : 'save', { part: reasons.partCode(key.slice(5)) });
    if (part === 'backs') usage.usedTool('backing', 'saved');
    if (part === 'powers') usage.usedTool('powers', { 'choose-ruler': 'ruler_chosen', 'choose-government': 'government_chosen', 'rename-powers': 'names_changed', 'rename-government': 'government_renamed' }[/** @type {string} */ (offer.change.kind)]);
    if (['institution', 'trade', 'crisis', 'powers'].includes(String(part))) picked.countPicked(before, [offer.change]);
    if (offer.shown?.length) {
      const keeper = tally.suggestionTally(part); const field = `npc_${tally.asCode(offer.change.attribute === 'goal' ? `goal_${offer.change.part}` : offer.change.part === 'flaw' ? 'flaw' : offer.change.attribute)}`;
      const words = offer.shown.includes(offer.change.value) || offer.change.value === undefined ? offer.shown : [offer.change.value, ...offer.shown.slice(0, 4)];
      keeper.show('f', field, words.map((/** @type {string} */ w) => ({ words: w })), offer.was ?? '', before);
      if (offer.change.value !== undefined) keeper.press('f', offer.change.value);
      keeper.end(true, () => ({ was: offer.was ?? '', now: offer.change.value ?? offer.change.typed ?? '' }), before);
    }
  }
  return { ok: true, before, after, delta: done.delta, left: done.left, cpu, saved, events: takeEvents() };
}
