/** forge-sample/row.mjs: one row from its number to its counts: forged, judged, saved, opened, changed and judged after every change. */
import { makeChange, nextChange, openRow, sortsOf } from './changes.mjs';
import { countMoved, countSettlement, headline } from './figures.mjs';
import { clearPage, constraintsShown, forgeRow, layPage, press } from './forge.mjs';
import { asRuled, askedFor, beyondTheDelta, didAsAsked, plainPath, printedOf, printedWords, recordWords, sameRecord, sense, stillKept, whereApart } from './judges.mjs';
import { takeEvents } from './collector.mjs';
import { planOf } from './plan.mjs';
import { freeTheMachine, seedTheMachine, stream } from './rng.mjs';
import { countChange, countForged, FIELD_OF, laidByCharacter, pickedByHand } from './truth.mjs';
import { emptyShelf, get, set, site } from './site.mjs';

/** @typedef {[string, string]} Fault */
const SLOW = 2000;
const settled = async () => { for (let i = 0; i < 4; i += 1) await new Promise((done) => { setTimeout(done, 0); }); };
/** What stands in `now` and did not in `was`: a fault is told at the step that brought it. @param {Fault[]} now @param {Fault[]} was */
const fresh = (now, was) => { const had = new Map(); for (const [k] of was) had.set(k, (had.get(k) || 0) + 1); return now.filter(([k]) => { const n = had.get(k) || 0; if (n) { had.set(k, n - 1); return false; } return true; }); };

/** @param {any} t the settlement forged @returns {Promise<{ row: any, faults: Fault[], bytes: number, events: any[] }>} saved as the page's button saves it, and read back */
async function saveAndOpen(t) {
  /** @type {Fault[]} */ const faults = [];
  const minted = t.mapEdits ? t : { ...t, mapEdits: site.mapEdits.newSettlementMapEdits() };
  const id = await site.saves.save({ name: minted.name || 'Untitled Settlement', tier: minted.tier || 'unknown', settlement: minted, config: minted._config || null });
  site.usage.endedAction('save', 'done', { ms: 0 }); site.usage.tookTime('save', 0);
  get().setActiveSaveId(id);
  await site.moments.recordSaveMomentForActiveSave({ saveId: id, settlement: t, store: site.store.useStore });
  await settled();
  const row = await site.saves.read(id);
  if (!row?.settlement) return { row: null, faults: [['saved: nothing came back', String(id)]], bytes: 0, events: takeEvents() };
  if (!sameRecord(row.settlement, minted)) for (const at of whereApart(minted, row.settlement)) faults.push([`saved: opened it is another record, ${plainPath(at)}`, at]);
  const again = site.open.openSettlement(structuredClone(row.settlement));
  if (!sameRecord(again, row.settlement)) for (const at of whereApart(row.settlement, again)) faults.push([`saved: a second opening moves it, ${plainPath(at)}`, at]);
  return { row, faults, bytes: Buffer.byteLength(JSON.stringify(row)), events: takeEvents() };
}

/** A sentence is a line of six words or more; the settlement's own name in it is taken out. @param {ReturnType<typeof printedOf>} lines @param {any} t */
function sentencesOf(lines, t) {
  const seen = new Map(); const name = String(t.name ?? '');
  for (const { from, text } of lines) for (const s of text.split(/(?<=[.!?])\s+/)) if (s.split(' ').length >= 6) seen.set(name ? s.split(name).join('~') : s, from);
  return seen;
}

/** The settings a person moves afterwards, on the page as it was left. @type {Record<string, (s: any, page: any) => string | null>} */
const MOVES = {
  slider: (s) => { const key = s.pick(['priorityEconomy', 'priorityMilitary', 'priorityMagic', 'priorityReligion', 'priorityCriminal']); const c = get().config; if (key === 'priorityMagic' && c.magicExists === false) return null; const was = Number(c[key] ?? 50); const to = was < 50 ? 95 : was > 50 ? 5 : s.pick([5, 95]); get().setRandomSliderMode(false); get().updateConfig({ [key]: to }); return `${key} ${to > was ? 'up' : 'down'}`; },
  route: (s) => other(s, 'tradeRouteAccess', site.panel.ROUTE_CHOICES), terrain: (s) => other(s, 'terrainOverride', site.panel.TERRAIN_CHOICES), culture: (s) => other(s, 'culture', site.panel.TRADITION_CHOICES), threat: (s) => other(s, 'monsterThreat', site.panel.THREAT_CHOICES),
  magic: () => { const off = get().config.magicExists === false; get().updateConfig(off ? { magicExists: true, priorityMagic: 50 } : { magicExists: false, priorityMagic: 0 }); return `magic ${off ? 'on' : 'off'}`; },
  crisis: (s) => { const all = Object.keys(site.stress.STRESS_TYPE_MAP); get().updateConfig({ selectedStressesRandom: false, selectedStresses: [s.pick(all)] }); return 'one crisis chosen'; },
  age: (s) => { get().updateConfig({ settlementAgeMode: 'custom' }); get().updateConfig({ settlementAgeYears: 5 + s.int(900) }); return 'the age typed'; },
  institution: (s) => toggled(s, 'institutions', 'force'), 'institution out': (s) => toggled(s, 'institutions', 'exclude'), good: (s) => toggled(s, 'goods', 'force'), 'good out': (s) => toggled(s, 'goods', 'exclude'), service: (s) => toggled(s, 'services', 'force'), 'service out': (s) => toggled(s, 'services', 'exclude'),
};
const other = (/** @type {any} */ s, /** @type {string} */ key, /** @type {any[]} */ choices) => { const was = get().config[key]; get().updateConfig({ [key]: s.pick(choices.map((c) => c.value).filter((v) => v !== was && !/^random|^auto$/.test(v))) }); return key; };
function toggled(/** @type {any} */ s, /** @type {'institutions'|'goods'|'services'} */ kind, /** @type {string} */ how) {
  const shown = constraintsShown(); const force = how === 'force';
  const rows = shown[kind].filter((/** @type {any} */ o) => !(kind === 'institutions' && (o.foreign || o.required))); if (!rows.length) return null;
  const o = /** @type {any} */ (s.pick(rows)); const value = force ? { allow: true, force: true, forceExclude: false } : { allow: false, force: false, forceExclude: true };
  if (kind === 'institutions') get().toggleInstitution(shown.tier, o.category, o.name, force ? 'require' : 'exclude'); else if (kind === 'goods') get().toggleGood(o.key, value); else get().toggleService(o.key, value);
  return `one of the ${kind} ${force ? 'forced' : 'excluded'}`;
}

/**
 * @param {number} number @param {any} count the counter @param {{ print?: number, again?: boolean, changesEvery?: number, tell?: (line: string) => void, events?: (step: string, rows: any[]) => void }} [how]
 * @returns {Promise<{ forged: any, final: any, plan: any }>}
 */
export async function runRow(number, count, how = {}) {
  // what the row did, and once beside it that this row did it: a report folds what fewer than three people did
  const once = new Set(); const mine = { add: (/** @type {string} */ k, n = 1) => { count.add(k, n); if (!once.has(k)) { once.add(k); count.add(k.replace(/^did/, 'who')); } } };
  const plan = planOf(number); const { sample } = plan; const print = !how.print || Math.floor(number / 2) % how.print === 0;
  const tell = how.tell ?? (() => {}); const sendOn = how.events ?? (() => {});
  emptyShelf();
  const made = await forgeRow(plan);
  sendOn('forge', made.events);
  const t = made.settlement; const size = t?.tier ?? 'none'; const at = { row: number, size, sample };
  const say = (/** @type {string} */ step, /** @type {Fault[]} */ told_) => { const found = told_.map(([k, w]) => /** @type {Fault} */ ([asRuled(k, String(w ?? ''), step), w])); if (found.length) { count.faults(found, { ...at, step }); for (const [k, w] of found) tell(`  ${step}: ${k}${w ? `  (${w})` : ''}`); } };
  tell(`row ${number}: ${JSON.stringify(plan)}`);
  if (made.fault) say('forged', [[`throws at the forge: ${made.fault.message?.slice(0, 100)}`, String(made.fault.stack).slice(0, 300)]]);
  if (!t) { count.add(`not forged|${sample}|${made.refusal?.reason ?? made.refusal?.code ?? 'no code'}`); if (!made.fault) say('forged', [[made.refusal ? `refused at the forge: ${made.refusal.reason ?? made.refusal.code}` : 'refuses at the forge without a code', JSON.stringify(made.refusal)]]); return { forged: null, final: null, plan }; }
  count.mean(`cpu|forge|${size}`, made.cpu);
  if (made.cpu > SLOW) { count.slow({ row: number, size, ms: Math.round(made.cpu), step: 'forged' }); count.add(`over two seconds|forged|${size}`); }
  tell(`forged ${t.name}, ${size}, ${t.population} people, ${Math.round(made.cpu)} ms`);
  countSettlement(t, plan, made.asked, count); countForged(t, made.page?.config, pickedByHand(plan), mine); { const laid = laidByCharacter(plan, made.page?.config); if (laid) mine.add(`did|laid by a character|monsters|${laid}`); }
  const forged = structuredClone(t); const born = JSON.stringify(forged);
  let words = recordWords(t); let stands = sense(t, true); say('forged', [...words, ...stands, ...askedFor(t, plan, made.asked)]);
  let told = /** @type {Fault[]} */ ([]);
  if (print) { try { const lines = printedOf(t); count.sentences(sentencesOf(lines, t)); count.add('printed'); told = printedWords(lines); say('forged', told); } catch (e) { say('forged', [[`throws at the print: ${/** @type {Error} */ (e).message.slice(0, 100)}`, String(/** @type {Error} */ (e).stack).slice(0, 300)]]); } }

  seedTheMachine(`after:${number}`);
  let final = t;
  try {
    const kept = await saveAndOpen(t); sendOn('save', kept.events); say('saved', kept.faults); count.mean(`bytes|${size}`, kept.bytes); count.add(`bytes over|${band(kept.bytes)}`); count.add('saves'); if (kept.row) count.add('did|saved');
    if (JSON.stringify(t) !== born) say('saved', [['saved: the save itself moves the settlement', '']]);
    if (kept.row && !(how.changesEvery && Math.floor(number / 2) % how.changesEvery)) {
      openRow(kept.row); const s = stream(`changes:${number}`); const byMaker = new Map();
      stands = sense(kept.row.settlement);
      for (const [n, sort] of sortsOf(number, plan.changes).entries()) {
        const row = get().savedSettlements[0]; const before = row.settlement; const held = JSON.stringify(before);
        /** @type {any} */ let offer = null;
        try { offer = nextChange(before, s, sort); } catch (e) { say(`change ${n + 1}`, [[`throws where a page asks what it may offer (${sort}): ${/** @type {Error} */ (e).message.slice(0, 80)}`, String(/** @type {Error} */ (e).stack).slice(0, 300)]]); continue; }
        if (!offer) { count.add(`change|nothing to ${sort}`); continue; }
        const { change, name, red } = offer; const step = `change ${n + 1}: ${name}`;
        const done = await makeChange(row, offer); await settled(); sendOn('change', [...done.events, ...takeEvents()]);
        count.add(`change|${name}|asked`); if (red) count.add(`change|${name}|asked in red`); if (offer.ready) count.add(`change|${name}|a ready line`); if (offer.field) count.add(`change|${name}|asked|${offer.field}`); count.mean(`cpu|change|${name}`, done.cpu);
        if (done.cpu > SLOW) { count.slow({ row: number, size, ms: Math.round(done.cpu), step }); count.add(`over two seconds|${name}|${size}`); }
        tell(`${step}${red ? ' (red)' : ''} ${JSON.stringify(change).slice(0, 220)} -> ${done.ok ? `done, ${done.delta.length} lines` : `refused: ${done.code}`}, ${Math.round(done.cpu)} ms`);
        if (!done.ok) {
          count.add(`did|refused a change|${done.code ?? 'no code'}`);
          count.add(`change|${name}|refused|${done.code ?? 'no code'}${offer.field ? `|${offer.field}` : ''}`);
          if (!done.code) say(step, [[`change: ${name} is refused without a code`, '']]);
          if (['kind_failed', 'bad_delta', 'bad_left', 'bad_good'].includes(done.code)) say(step, [[`change: ${name} fails inside (${done.code})`, String(typeof done.detail === 'string' ? done.detail : JSON.stringify(done.detail))]]);
          if (change.kind === 'edit-rumours') say(step, [[`change: the rumours cannot be saved for what an earlier one names (${done.code})`, String(JSON.stringify(done.detail ?? ''))]]);
          if (JSON.stringify(get().savedSettlements[0].settlement) !== held) say(step, [[`change: ${name} was refused and yet moved something`, '']]);
          continue;
        }
        count.add(`change|${name}|done`); count.mean(`change|${name}|lines of the delta`, done.delta.length); count.mean(`change|${name}|left unsaid`, done.left.length);
        if (!done.saved?.ok) say(step, [[`change: ${name} is made and not saved (${done.saved?.code})`, '']]);
        const after = get().savedSettlements[0].settlement; if (done.saved?.ok) { countChange(change, before, after, mine); if (offer.shown?.length) count.add('did|ready lines'); }
        if (JSON.stringify(before) !== held) say(step, [[`change: ${name} moves the settlement it was handed`, '']]);
        const w = headline(before); const h = headline(after); let moved = 0; for (const k of Object.keys(h)) if (h[k] !== w[k]) { moved += 1; count.add(`change|${name}|moves|${k}`); } count.mean(`change|${name}|figures moved`, moved);
        const nowWords = recordWords(after); const nowStands = sense(after);
        say(step, [...beyondTheDelta(before, done.after, done.delta, change), ...didAsAsked(change, before, done.after, done.left), ...stillKept(byMaker, change, after), ...fresh(nowWords, words).map(([k, x]) => /** @type {Fault} */ ([k, x])), ...fresh(nowStands, stands)]);
        words = nowWords; stands = nowStands; final = after;
      }
      const last = await site.saves.read(kept.row.id);
      if (last?.settlement && !sameRecord(last.settlement, final)) for (const p of whereApart(final, last.settlement)) say('saved again', [[`saved: after the changes it opens as another record, ${plainPath(p)}`, p]]);
      if (print && final !== t) { try { say('changed', fresh(printedWords(printedOf(final)), told)); } catch (e) { say('changed', [[`throws at the print: ${/** @type {Error} */ (e).message.slice(0, 100)}`, String(/** @type {Error} */ (e).stack).slice(0, 300)]]); } }
      if (number % 8 < 2) await inAndOut(final, stream(`pair:${number}`), say, count);
    }
    if (number % 10 < 2) await movedAfterwards(mine, plan, made.page, forged, say, count, sendOn);
    else if (number % 10 < 4) await reRolled(plan, made.page, forged, say, count, sendOn);
  } finally { freeTheMachine(); }
  if (how.again && number % 100 < 2) {
    count.add('forged twice');
    const twice = await forgeRow(plan); if (JSON.stringify(twice.settlement) !== born) say('twice', whereApart(forged, twice.settlement).map((p) => [`twice: the same row gives another record, ${plainPath(p)}`, p]));
  }
  return { forged, final, plan };
}
const band = (/** @type {number} */ bytes) => `${Math.floor(bytes / 262144) * 256} KB`;

/** What was added and then removed is gone everywhere. @param {any} t @param {any} s @param {any} say @param {any} count */
async function inAndOut(t, s, say, count) {
  const row = { ...get().savedSettlements[0], settlement: t };
  const { OFFERS } = await import('./changes.mjs');
  const kind = s.pick(['add-institution', 'add-export', 'add-import', 'add-crisis']); const offer = OFFERS.add[kind](t, s); if (!offer) return;
  const name = offer.change.name ?? offer.change.label ?? offer.change.type; const thing = kind.slice(4);
  const put = site.door.applyTownChange(row, offer.change); if (!put.ok) return;
  const took = site.door.applyTownChange(put.town, { kind: `remove-${thing}`, ...(thing === 'institution' ? { name } : thing === 'crisis' ? { type: name } : { label: name }) });
  count.add(`in and out|${thing}|asked`);
  if (!took.ok) { if (!(put.left ?? []).some((/** @type {any} */ l) => ['beyond_cap', 'folded_under'].includes(l.cause))) say('in and out', [[`gone: ${thing} added and then not removable (${took.code})`, name]]); return; } // one the change itself told would not stand is not looked for
  const word = thing === 'crisis' ? site.stress.STRESS_TYPE_MAP[name]?.label ?? name : name; const any = { anyCase: thing !== 'institution' };
  const had = new Set(site.live.namesStanding(t, word, any).parts); const has = site.live.namesStanding(took.town.settlement, word, any).parts.filter((/** @type {string} */ p) => !had.has(p));
  for (const p of has) say('in and out', [[`gone: ${thing} added and then removed is still named in ${p}`, name]]);
  if (sameRecord(took.town.settlement, t)) count.add(`in and out|${thing}|as it was`); const a = headline(t); const b = headline(took.town.settlement); for (const k of Object.keys(a)) if (a[k] !== b[k]) count.add(`in and out|${thing}|moved|${k}`);
}

/** The same seed forged again with one setting moved. */
async function movedAfterwards(/** @type {any} */ mine, /** @type {any} */ plan, /** @type {any} */ page, /** @type {any} */ was, /** @type {any} */ say, /** @type {any} */ count, /** @type {any} */ sendOn) {
  const s = stream(`moved:${plan.row}`);
  clearPage(); takeEvents(); layPage(page); site.reasons.choicesForged();
  let what = null; for (let i = 0; i < 6 && !what; i += 1) what = MOVES[s.pick(Object.keys(MOVES))](s, page);
  if (!what) return;
  const made = await press(plan, { seed: was._seed, label: `moved:${plan.row}` }); sendOn('forge', made.events);
  if (made.fault || !made.settlement) { say('moved', [[`throws at a second forging with ${what}: ${made.fault?.message?.slice(0, 80) ?? made.refusal?.reason}`, String(made.fault?.stack ?? '').slice(0, 200)]]); return; }
  const field = FIELD_OF[what] ?? (what.startsWith('priority') ? 'priorities' : ''); const picked = pickedByHand(plan).filter((f) => !(what === 'magic on' && f === 'magic')); countForged(made.settlement, get().config, [...new Set([...picked, ...(field ? [field] : [])])], mine);
  countMoved(what, was, made.settlement, count); say(`forged again, ${what}`, [...recordWords(made.settlement), ...sense(made.settlement, true)]);
  if (made.settlement._seed !== was._seed) say('moved', [['moved: the second forging has another seed', '']]);
}

/** One section dealt again on the settlement as forged. */
async function reRolled(/** @type {any} */ plan, /** @type {any} */ page, /** @type {any} */ was, /** @type {any} */ say, /** @type {any} */ count, /** @type {any} */ sendOn) {
  const section = stream(`section:${plan.row}`).pick(['npcs', 'history']);
  clearPage(); takeEvents(); layPage(page); set((/** @type {any} */ d) => { d.settlement = structuredClone(was); d.activeSaveId = null; });
  seedTheMachine(`section:${plan.row}`);
  try { await get().regenSection(section); await settled(); } catch (e) { say('re-rolled', [[`throws at the re-roll of ${section}: ${/** @type {Error} */ (e).message.slice(0, 80)}`, String(/** @type {Error} */ (e).stack).slice(0, 200)]]); return; }
  sendOn('re-roll', takeEvents());
  const now = get().settlement; count.add(`re-roll|${section}|asked`); count.add('did|re-rolled a section');
  if (!now) { say('re-rolled', [[`re-roll: ${section} leaves no settlement`, '']]); return; }
  const apart = Object.keys({ ...was, ...now }).filter((k) => JSON.stringify(was[k]) !== JSON.stringify(now[k])); if (!apart.length) count.add(`re-roll|${section}|nothing moved`); for (const k of apart) count.add(`re-roll|${section}|moved|${k}`);
  const w = [...recordWords(was), ...sense(was)]; say(`re-rolled ${section}`, fresh([...recordWords(now), ...sense(now)], w));
}
