/**
 * usageMath.js - the developer page's figures, names and sentences. Pure: no state, no reads.
 * @typedef {import('../../../lib/usageReports.js').UsageRow} UsageRow
 * @typedef {import('../../../lib/usageReports.js').UsageChoice} UsageChoice
 */
import { USAGE_CODES } from '../../../lib/usageCodes.js';

const NF = new Intl.NumberFormat('en-GB');
export const NONE = '–';

/** @param {unknown} v */
export const num = (v) => Number(v) || 0;
/** @param {unknown} v */
export const list = (v) => (Array.isArray(v) ? v : []);
/** @param {unknown} v */
export const fmtInt = (v) => (v == null ? NONE : NF.format(Math.round(num(v))));
/** @param {unknown} v */
export const fmtMs = (v) => (v == null ? NONE : num(v) >= 1000 ? `${(num(v) / 1000).toFixed(1)} s` : `${Math.round(num(v))} ms`);
/** @param {unknown} v */
export const fmtSeconds = (v) => (v == null ? NONE : num(v) >= 60 ? `${Math.floor(num(v) / 60)} min ${Math.round(num(v) % 60)} s` : `${Math.round(num(v))} s`);
/** @param {number|null} v a share from 0 to 1 */
export const fmtShare = (v) => (v == null ? NONE : `${(v * 100).toFixed(v > 0 && v < 0.0995 ? 1 : 0)}%`);
/** @param {unknown} v a moment, printed in UTC to the minute */
export function fmtWhen(v) {
  const at = v ? new Date(String(v)) : null;
  return at && !Number.isNaN(at.getTime()) ? at.toISOString().slice(0, 16).replace('T', ' ') : NONE;
}
/** @param {unknown} part @param {unknown} whole @returns {number|null} */
export const share = (part, whole) => (num(whole) > 0 ? num(part) / num(whole) : null);

/** The change against the period before, in words. @param {unknown} now @param {unknown} before */
export function changeOf(now, before) {
  if (now == null || before == null) return '';
  if (num(before) === 0) return num(now) > 0 ? 'none before' : 'no change';
  const pct = Math.round(((num(now) - num(before)) / num(before)) * 100);
  return pct === 0 ? 'no change' : `${pct > 0 ? '+' : ''}${pct}%`;
}

// Names -------------------------------------------------------------------------------------------
/** @type {any} */
const CODES = USAGE_CODES;
/** @param {any} map @param {unknown} code @returns {any} */
const own = (map, code) => (map && typeof code === 'string' && Object.hasOwn(map, code) ? map[code] : undefined);

// The server folds every row with fewer than three people behind it into one of this name.
export const FEW_NAME = 'Fewer than three people';
/** @param {unknown} code */
export const isFew = (code) => code === 'few';
/** @param {unknown} code */
const bare = (code) => (isFew(code) ? FEW_NAME : String(code ?? NONE));

/** @param {unknown} code */
export const toolName = (code) => own(CODES.tools, code)?.name || bare(code);
/** @param {unknown} tool @param {unknown} act */
export function actName(tool, act) {
  const held = own(own(CODES.tools, tool)?.acts, act);
  return (typeof held === 'string' ? held : held?.name) || String(act ?? NONE);
}
/** @param {unknown} code */
export const actionName = (code) => own(CODES.actions, code)?.name || bare(code);
/** @param {unknown} tool @param {unknown} part */
export const partName = (tool, part) => own(own(CODES.tools, tool)?.parts, part) || String(part ?? NONE);
/** @param {unknown} action @param {unknown} reason */
export const reasonName = (action, reason) => own(own(CODES.actions, action)?.reasons, reason) || (reason == null ? 'no reason given' : bare(reason));
/** The pages of a settlement share names with pages of the site, so they say which they are. @param {unknown} code */
export const pageName = (code) => { const name = own(CODES.pages, code); return name && String(code).startsWith('dossier_') && code !== 'dossier_success' ? `Settlement: ${name}` : name || bare(code); };
/** @param {unknown} code */
export const speedName = (code) => own(CODES.speeds, code) || bare(code);

export const STEP_NAMES = Object.freeze({ visit: 'Visited', forged: 'Forged a settlement', saved: 'Saved one', shared: 'Shared one', came_back: 'Came back' });
export const FIELD_NAMES = Object.freeze({
  size: 'Size', culture: 'Culture', crisis: 'Crisis', trade_route: 'Trade route', population: 'Population', terrain: 'Terrain', magic: 'Magic',
  monsters: 'Regional threat', prosperity: 'Prosperity', priorities: 'Priorities', age: 'Age', content: 'Themes', neighbour: 'Neighbour', resources: 'Nearby resources',
});
/** The settings that can be put together, as the page lists them, and what is asked for first. */
export const TOGETHER = Object.freeze(['size', 'terrain', 'culture', 'trade_route', 'crisis', 'monsters', 'magic', 'priorities', 'age', 'content', 'neighbour', 'resources']);
/** @type {{ fields: string[], way: 'out'|'chosen' }} */
export const FIRST_TOGETHER = { fields: TOGETHER.slice(0, 5), way: 'out' };
/** @param {any} map @param {unknown} code */
export const plain = (map, code) => own(map, code) || bare(code);

// What was chosen ---------------------------------------------------------------------------------
/** @param {number} ago */
export const dayAgo = (ago) => new Date(Date.now() - ago * 864e5).toISOString().slice(0, 10);
/** The last so many days, today included. @param {number} days */
export const lastDays = (days) => ({ days, from: dayAgo(days - 1), to: dayAgo(0) });
/** @returns {UsageChoice} */
export const firstChoice = () => ({ ...lastDays(30), account: [], device: [], version: null, staff: false, compare: true });

// The tools nobody used ---------------------------------------------------------------------------
/** @param {any} tool @param {string} act */
function closed(tool, act) {
  return tool.closed === true || list(tool.closedActs).includes(act);
}
const NO_USE = ['other', 'failed', 'refused'];
/**
 * Every tool and act of the registry without a row, less those marked closed and those that name no use: "other", "failed" and "refused".
 * @param {UsageRow[]} rows the tools report
 * @returns {{ tool: string, act: string }[]}
 */
export function neverUsed(rows) {
  const seen = new Set(rows.filter((r) => num(r.n) > 0).map((r) => `${r.tool}/${r.act}`));
  return Object.entries(CODES.tools || {}).flatMap(([tool, held]) => Object.keys(held.acts || {})
    .filter((act) => !seen.has(`${tool}/${act}`) && !NO_USE.includes(act) && !closed(held, act))
    .map((act) => ({ tool, act })));
}

/** Each step with its share of the step before and of the first; a step that was folded away leaves no share, and coming back follows on no step. @param {UsageRow[]} rows */
export function roadRows(rows) {
  const by = new Map(rows.map((r) => [r.step, r]));
  const steps = Object.keys(STEP_NAMES);
  const visits = (/** @type {number} */ i) => by.get(steps[i])?.visits;
  return steps.flatMap((step, i) => (by.has(step) ? [{
    ...by.get(step), order: i, goesOn: i && step !== 'came_back' ? share(visits(i), visits(i - 1)) : null, ofAll: i ? share(visits(i), visits(0)) : null,
  }] : []));
}

/**
 * Rows that print under one name put together, their counts added up; a row without counts, the one named 'few', stays as it is.
 * @param {UsageRow[]} rows @param {(r: UsageRow) => string} nameOf @param {string[]} counts
 */
export function underOneName(rows, nameOf, counts) {
  /** @type {Map<string, UsageRow>} */
  const by = new Map();
  for (const r of rows) {
    const name = nameOf(r);
    const held = by.get(name);
    by.set(name, held ? { ...held, ...Object.fromEntries(counts.map((c) => [c, num(held[c]) + num(r[c])])) } : { ...r, name });
  }
  return [...by.values()];
}

/** The Monday of a day's week. @param {string} day */
function monday(day) {
  const at = new Date(`${day.slice(0, 10)}T00:00:00.000Z`);
  return new Date(at.getTime() - ((at.getUTCDay() + 6) % 7) * 864e5).toISOString().slice(0, 10);
}

/**
 * The days of first visits put together by week. A day whose later day is not over yet holds
 * nothing there, so each share is of the people whose later day is over.
 * @param {UsageRow[]} rows the returns report
 */
export function weekRows(rows) {
  /** @type {Map<string, UsageRow>} */
  const weeks = new Map();
  for (const r of rows) {
    if (isFew(r.cohort)) { weeks.set(FEW_NAME, { cohort: FEW_NAME, people: null }); continue; }
    const key = monday(String(r.cohort));
    const w = weeks.get(key) || { cohort: key, people: 0 };
    w.people += num(r.people);
    for (const d of ['day1', 'day7', 'day30']) {
      if (r[d] == null) continue;
      w[d] = num(w[d]) + num(r[d]);
      w[`${d}_of`] = num(w[`${d}_of`]) + num(r.people);
    }
    weeks.set(key, w);
  }
  return [...weeks.values()];
}

/** The share of an action's tries that failed or were refused. @param {UsageRow} r */
export const badShare = (r) => share(num(r.failed) + num(r.refused), r.tries);

// What stands out ---------------------------------------------------------------------------------
const FEW = 10;
/** @param {UsageRow[]} rows @param {(r: UsageRow) => number} by */
const most = (rows, by) => [...rows].sort((a, b) => by(b) - by(a));
/** @param {unknown} s */
const brief = (s) => { const t = String(s || 'no message'); return t.length > 80 ? `${t.slice(0, 77)}...` : t; };

/**
 * At most six sentences, each with the tab and the table it speaks of.
 * @param {Record<string, { rows: UsageRow[], before: UsageRow[]|null }|undefined>} reports
 * @returns {{ text: string, tab: string, table: string }[]}
 */
export function standsOut(reports) {
  const out = [];
  const rows = (/** @type {string} */ k) => (reports[k]?.rows || []).filter((r) => ![r.action, r.signature, r.what, r.page].some(isFew));
  const before = (/** @type {string} */ k, /** @type {string} */ key, /** @type {unknown} */ v) => (reports[k]?.before || []).find((r) => r[key] === v);

  const worse = rows('actions').filter((r) => {
    const old = before('actions', 'action', r.action);
    const now = badShare(r);
    return num(r.tries) >= FEW && now != null && now >= 0.05 && old && num(old.tries) >= FEW && now >= 2 * num(badShare(old));
  });
  for (const r of most(worse, (x) => num(badShare(x))).slice(0, 2)) {
    out.push({ tab: 'wrong', table: 'actions', text: `${actionName(r.action)}: ${fmtShare(badShare(r))} of tries failed or were refused, against ${fmtShare(badShare(before('actions', 'action', r.action) || {}))} before.` });
  }

  // A report says when an error was first met within its own dates, so what is new is what the period before did not hold.
  const known = reports.errors?.before;
  const fresh = known ? most(rows('errors').filter((r) => !known.some((o) => o.signature === r.signature)), (r) => num(r.n)) : [];
  if (fresh.length) {
    out.push({ tab: 'wrong', table: 'errors', text: `${fresh.length === 1 ? 'A new error' : `${fresh.length} new errors, the most frequent`}: “${brief(fresh[0].message)}” (${fmtInt(fresh[0].n)} times).` });
  }

  const slow = rows('speed').filter((r) => {
    const old = before('speed', 'what', r.what);
    return num(r.n) >= FEW && (num(r.p95_ms) >= 5000 || (old && num(old.p95_ms) > 0 && num(r.p95_ms) >= 1000 && num(r.p95_ms) >= 2 * num(old.p95_ms)));
  });
  if (slow.length) {
    const r = most(slow, (x) => num(x.p95_ms))[0];
    out.push({ tab: 'wrong', table: 'speed', text: `${speedName(r.what)}: one time in twenty it takes ${fmtMs(r.p95_ms)} or longer.` });
  }

  const ends = rows('pages').filter((r) => num(r.visits) >= 2 * FEW && num(share(r.ended_here, r.visits)) >= 0.5);
  if (ends.length) {
    const r = most(ends, (x) => num(x.ended_here))[0];
    out.push({ tab: 'people', table: 'pages', text: `${pageName(r.page)}: ${fmtShare(share(r.ended_here, r.visits))} of the visits that saw it ended there.` });
  }

  const head = rows('headline')[0];
  const headBefore = reports.headline?.before?.[0];
  if (head && headBefore && num(headBefore.visits) >= 2 * FEW && Math.abs(num(head.visits) / num(headBefore.visits) - 1) >= 0.4) {
    out.push({ tab: 'overview', table: 'days', text: `Visits changed by ${changeOf(head.visits, headBefore.visits)}: ${fmtInt(headBefore.visits)} before, ${fmtInt(head.visits)} now.` });
  }

  const never = rows('tools').length && !rows('tools').some((r) => isFew(r.tool)) ? neverUsed(rows('tools')) : [];
  if (never.length) {
    out.push({ tab: 'people', table: 'never', text: `${never.length === 1 ? 'One thing' : `${never.length} things`} nobody used, ${never.length === 1 ? 'namely' : 'among them'} ${toolName(never[0].tool)}: ${actName(never[0].tool, never[0].act)}.` });
  }
  return out.slice(0, 6);
}

// CSV ---------------------------------------------------------------------------------------------
/** @param {unknown} v */
function cell(v) {
  if (v == null) return '';
  const text = typeof v === 'object' ? JSON.stringify(v) : String(v);
  // A text that a spreadsheet would read as a formula is kept a text.
  const safe = typeof v !== 'number' && /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
  return /[",\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
}
/** @param {string[]} heads @param {unknown[][]} rows */
export const toCsv = (heads, rows) => [heads, ...rows].map((r) => r.map(cell).join(',')).join('\r\n');
