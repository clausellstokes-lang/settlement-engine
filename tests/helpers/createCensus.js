/**
 * createCensus.js: THE ONE CAPTURE of Create's controls and of the forge's request (SITE-PAGE CREATE F, 2026-12-09).
 *
 * Moved here, unchanged, from tests/components/createBasicCensus.test.jsx (SITE-PAGE CREATE B's `nameOf`, `census`
 * and `choose`), so the Advanced census extends the same capture instead of writing a second one. With no options
 * `census` reads exactly what Basic's census read (its expectation is untouched). The Advanced form at a desk is read
 * with `{ advanced: true }`: the same rows, plus the controls Basic does not have (an element that is a button by its
 * role, or focusable by a tabindex), their `aria-expanded`, `role` and any tabindex other than the element's own.
 *
 * THE REQUEST FOR EVERY CHOICE (`requests`): for each control of the opened form, in document order, one act a person
 * can make on it (a button or a role-button pressed; every choice of a select; a range at its two ends; a text field
 * typed), and the config the forge would read at that moment (generateSettlement reads the store's config), as the
 * keys that differ from the config before the act. The store is put back between two acts. A control that opens more
 * controls (aria-expanded false) is opened, and the controls it reveals are acted on in turn, then it is closed.
 */
import { act, fireEvent } from '@testing-library/react';
import { expect } from 'vitest';

// jsdom here has no CSS.escape on every path; an id is escaped for the attribute selector the same way.
const esc = (s) => (globalThis.CSS?.escape ? globalThis.CSS.escape(s) : String(s).replace(/["\\]/g, "\\$&"));

/** The spoken name of a control, as assistive technology is handed it here (aria-label, a label, its text). */
export function nameOf(el) {
  const aria = el.getAttribute('aria-label');
  if (aria) return aria;
  const by = el.getAttribute('aria-labelledby');
  if (by) return by.split(/\s+/).map((id) => document.getElementById(id)?.textContent.trim() || '').join(' ');
  if (el.id) {
    const lab = document.querySelector(`label[for="${esc(el.id)}"]`);
    if (lab) return lab.textContent.replace(/\s+/g, ' ').trim();
  }
  const wrap = el.closest('label');
  if (wrap) return wrap.textContent.replace(/\s+/g, ' ').trim();
  if (el.tagName === 'BUTTON' || el.getAttribute('role') === 'button') return el.textContent.replace(/\s+/g, ' ').trim();
  return '';
}

const BASIC_SEL = 'button, input, select, textarea, a[href]';
const ADVANCED_SEL = `${BASIC_SEL}, [role="button"], [role="checkbox"], [role="switch"], [role="radio"], [role="tab"], [tabindex]:not(button):not(input):not(select):not(textarea):not(a), summary`;

/** The controls of `root`, top to bottom. */
export function controlsOf(root, { advanced = false } = {}) {
  return [...root.querySelectorAll(advanced ? ADVANCED_SEL : BASIC_SEL)];
}

/** One control's row. */
export function rowOf(el, { advanced = false } = {}) {
  const role = el.getAttribute('role');
  const kind = el.tagName === 'INPUT' ? `input:${el.type}` : (advanced && role && !['BUTTON', 'SELECT', 'TEXTAREA', 'A'].includes(el.tagName) ? `${el.tagName.toLowerCase()}[role=${role}]` : el.tagName.toLowerCase());
  const row = { kind, name: nameOf(el) };
  if (el.tagName === 'BUTTON' || (advanced && role === 'button')) {
    row.text = el.textContent.replace(/\s+/g, ' ').trim();
    if (el.hasAttribute('aria-pressed')) row.pressed = el.getAttribute('aria-pressed');
  }
  if (el.tagName === 'SELECT') {
    row.options = [...el.options].map((o) => o.textContent.trim());
    row.value = el.options[el.selectedIndex]?.textContent.trim();
  }
  if (el.tagName === 'INPUT') {
    if (el.type === 'checkbox') row.checked = el.checked;
    else row.value = el.value;
    if (el.placeholder) row.placeholder = el.placeholder;
    if (el.maxLength > 0) row.maxLength = el.maxLength;
    if (advanced && el.type === 'range') { row.min = el.min; row.max = el.max; row.step = el.step; if (el.getAttribute('aria-valuetext')) row.valuetext = el.getAttribute('aria-valuetext'); }
  }
  if (el.disabled) row.disabled = true;
  if (advanced) {
    if (el.hasAttribute('aria-expanded')) row.expanded = el.getAttribute('aria-expanded');
    if (el.hasAttribute('aria-checked')) row.checked = el.getAttribute('aria-checked');
    if (el.hasAttribute('tabindex')) row.tabindex = el.getAttribute('tabindex');
    if (el.closest('fieldset:disabled') && !el.disabled) row.inDisabledFieldset = true;
  }
  return row;
}

/** The group of choices a button is one of (generate/ChoiceGroup.jsx: a labelled group of pressed choices), or null. */
export const groupOf = (el) => (el.tagName === 'BUTTON' && el.hasAttribute('aria-pressed') ? el.closest('.cr-found [role="group"][aria-labelledby]') : null);
/** Its choices alone (not those of a group it opened). */
const choicesOf = (group) => [...group.querySelectorAll('button[aria-pressed]')].filter((b) => groupOf(b) === group);

/**
 * Every control of the form, top to bottom (the order of focus: the census also holds each explicit tabindex). A group of
 * choices is one row, as the dropdown it replaced was: its name, its choices in order, the one chosen, and any that may not
 * be pressed (the owner, 2026-12-21: "not dropdowns but selections choosing from selectable things"). The one group of which
 * several may be chosen keeps a row for each, as its check marks had.
 */
export function census(root, opts = {}) {
  const seen = new Set();
  const rows = [];
  for (const el of controlsOf(root, opts)) {
    const group = groupOf(el);
    if (!group || nameOf(group) === 'Themes allowed') { rows.push(rowOf(el, opts)); continue; }
    if (seen.has(group)) continue;
    seen.add(group);
    const all = choicesOf(group);
    const on = all.filter((b) => b.getAttribute('aria-pressed') === 'true');
    const closed = all.filter((b) => b.disabled).map((b) => b.textContent.trim());
    const label = (b) => nameOf(b);
    rows.push({ kind: 'choices', name: nameOf(group), options: all.map(label), value: on.length === 1 ? label(on[0]) : on.map(label), ...(closed.length ? { closed } : {}) });
  }
  return rows;
}

/**
 * THE STORED ROWS, RE-AIMED to the pressed choices (the owner's words of 23:47 to 00:01 UTC on 2026-12-21; FORM 1): each
 * dropdown's row becomes its group's with the same choices in the same order and the same one chosen; the check marks become
 * pressed choices with the same spoken names; the population stands under Size, which opens it. The maker's own list of
 * campaigns stays a dropdown. The stored file is read as it stands.
 */
export function pressedRows(stored) {
  const words = { 'Allow human trafficking': 'Human trafficking', 'Allow slavery and forced labour': 'Slavery and forced labour', 'Allow hard-drug trade and use': 'Hard-drug trade and use' };
  // The second pass's words, rows 312, 344, 345 and 351: each a new word for the same control.
  const renamed = (o) => (o === 'Custom boundaries' ? 'Custom…' : o);
  const FOLDS = { '▴Resources and stress': '▴Resources and crises', '▴Exports and imports': '▴Exports' };
  // WORDS 3: the way back says only where it leads; the choice of torture, which changed nothing that is forged, is gone.
  const rows = stored.filter((r) => r.name !== 'Allow torture').map((r) => {
    if (r.name === 'Forge, back to Forge') return { ...r, name: 'Back to Forge' };
    if (r.kind === 'select' && !r.name.startsWith('Campaign')) return { ...r, kind: 'choices', options: r.options.map(renamed), value: renamed(r.value) };
    if (r.name === 'Criminal' && r.valuetext) return { ...r, name: 'Crime', valuetext: r.valuetext.replace('Criminal', 'Crime') };
    if (FOLDS[r.name]) return { ...r, name: FOLDS[r.name], text: FOLDS[r.text] };
    if (words[r.name]) return { kind: 'button', name: r.name, text: words[r.name], pressed: String(r.checked) };
    return r;
  });
  const people = rows.findIndex((r) => r.name === 'Population');
  if (people >= 0) { const [row] = rows.splice(people, 1); rows.splice(rows.findIndex((r) => r.name === 'Size') + 1, 0, row); }
  return rows;
}

/** Choose, in the one group that offers it (the one named `name`, where two offer the same words), the choice that prints `text`. */
export function choose(root, text, name) {
  const bare = (o) => o.textContent.replace(/^[○●✓]\s*/, '').trim();
  const offers = [...root.querySelectorAll('button[aria-pressed]')].filter((b) => groupOf(b) && bare(b) === text && (!name || nameOf(groupOf(b)) === name));
  expect(offers.length, `exactly one group offers "${text}"`).toBe(1);
  expect(offers[0].disabled, `"${text}" may be pressed`).toBe(false);
  fireEvent.click(offers[0]);
}

/** Open every closed section of the form (each control that opens more, but the help marks and the rows inside). */
export function openSections(root, isSection) {
  for (const b of [...root.querySelectorAll('button[aria-expanded="false"]')].filter(isSection)) act(() => { fireEvent.click(b); });
}

/** The keys of `after` that differ from `before` (one level), with their new values. */
function diff(before, after) {
  const out = {};
  for (const k of new Set([...Object.keys(before || {}), ...Object.keys(after || {})])) {
    if (JSON.stringify(before?.[k]) !== JSON.stringify(after?.[k])) out[k] = after?.[k] === undefined ? '(absent)' : after[k];
  }
  return out;
}

/**
 * The request the forge would receive for every choice. `mount()` draws the form afresh with every section open and
 * returns its root; `getConfig` reads the request; `restore` puts the store back; `skip(el)` leaves a control out.
 * After each act the store is put back, and where the act left the form drawn otherwise (a search typed, a filter
 * pressed, a row folded: the form's own state, not the store's) the form is drawn afresh, so every act starts from the
 * same opened form. Walked BY POSITION, the list read afresh before each act.
 */
export function requests({ mount, getConfig, restore, skip = () => false, forged = () => [], depth = 1 }) {
  let root = mount();
  const out = [];
  const list = () => controlsOf(root, { advanced: true });
  // The form's own state, read cheaply: the controls' count, each one's open and pressed state and value.
  const sig = () => list().map((el) => `${el.getAttribute('aria-expanded') || ''}${el.getAttribute('aria-pressed') || ''}${el.value ?? ''}`).join('|');
  // A choice of a group is named as the dropdown's choice was, so the stored acts are the same acts.
  const keyOf = (el, path) => (groupOf(el) && nameOf(groupOf(el)) !== 'Themes allowed'
    ? `${path}select ${nameOf(groupOf(el)).replace(/\?$/, '')} = ${el.textContent.trim()}` : `${path}${rowOf(el, { advanced: true }).kind} ${nameOf(el).slice(0, 80)}`);
  // `open` re-opens the rows on the path to a control after the form is drawn afresh.
  const record = (key, open, actFn) => {
    open();
    const look = sig();
    const before = JSON.parse(JSON.stringify(getConfig()));
    const n = forged().length;
    act(() => { actFn(); });
    const row = { act: key, request: diff(before, JSON.parse(JSON.stringify(getConfig()))) };
    if (forged().length > n) row.forged = forged().length - n;
    out.push(row);
    act(() => { restore(); });
    if (sig() !== look) root = mount();
  };
  const actOn = (i, path, level, open) => {
    open();
    const el = list()[i];
    if (!el || skip(el)) return;
    const key = keyOf(el, path);
    const at = () => { open(); return list()[i]; };
    if (el.tagName === 'SELECT') {
      [...el.options].forEach((o, k) => record(`${key} = ${o.textContent.trim()}`, open, () => { const s = list()[i]; fireEvent.change(s, { target: { value: s.options[k].value } }); }));
    } else if (el.tagName === 'INPUT' && el.type === 'range') {
      record(`${key} = ${el.min}`, open, () => fireEvent.change(list()[i], { target: { value: el.min } }));
      record(`${key} = ${el.max}`, open, () => fireEvent.change(list()[i], { target: { value: el.max } }));
    } else if (el.tagName === 'INPUT' && (el.type === 'text' || el.type === 'number')) {
      record(`${key} = typed`, open, () => fireEvent.change(list()[i], { target: { value: el.type === 'number' ? '7' : 'Ashford' } }));
    } else if (el.getAttribute('aria-expanded') === 'false' && level < depth) {
      const seen = new Set(list());
      act(() => { fireEvent.click(el); });
      const fresh = list().map((c, k) => (seen.has(c) ? -1 : k)).filter((k) => k >= 0);
      const openHere = () => { open(); const p = list()[i]; if (p && p.getAttribute('aria-expanded') === 'false') act(() => { fireEvent.click(p); }); };
      for (const k of fresh) actOn(k, `${key} > `, level + 1, openHere);
      const p = at();
      if (p && p.getAttribute('aria-expanded') === 'true') act(() => { fireEvent.click(p); });
    } else if (groupOf(el) && nameOf(groupOf(el)) !== 'Themes allowed') {
      record(key, open, () => fireEvent.click(list()[i]));
    } else if (el.tagName === 'BUTTON' || el.tagName === 'INPUT' || el.getAttribute('role') === 'button' || el.getAttribute('role') === 'checkbox') {
      record(`${key} pressed`, open, () => fireEvent.click(list()[i]));
    }
  };
  const none = () => {};
  for (let i = 0; i < list().length; i++) actOn(i, '', 0, none);
  return out;
}

/** The help marks ("Help: ..."), the links and the mode line's chips: their acts reach no request of the forge here. */
export const notAChoice = (el) => /^Help:/.test(el.getAttribute('aria-label') || '') || el.tagName === 'A';
/** The mode line (Basic, Advanced, the way back): it changes the page, not the request; its rows stand in the census. */
const theModeLine = (el) => !!el.closest('.cr-modes');

/** THE REQUEST, as the forge reads it (store/settlementGenerateAction.js: the config and the four toggle bags), flat. */
export function requestOf(state) {
  const out = { ...JSON.parse(JSON.stringify(state.config || {})) };
  for (const bag of ['institutionToggles', 'categoryToggles', 'goodsToggles', 'servicesToggles']) {
    for (const [k, v] of Object.entries(state[bag] || {})) out[`${bag}.${k}`] = JSON.parse(JSON.stringify(v ?? null));
  }
  return out;
}

/**
 * THE ADVANCED FORM AT A DESK, TAKEN WHOLE: the census as it first draws, every section opened (Fine-tune and the three
 * constraint sections: the closed buttons that are not help marks, as the form first draws), the census opened, and the
 * request for every choice on the opened form (each row inside a constraint section opened in its turn).
 */
export function takeAdvanced({ draw, getConfig, restore, forged }) {
  const first = draw();
  const folded = census(first, { advanced: true });
  const isSection = (b) => !notAChoice(b);
  openSections(first, isSection);
  const opened = census(first, { advanced: true });
  const mount = () => { const c = draw(); openSections(c, isSection); return c; };
  const reqs = requests({ mount, getConfig, restore, forged, skip: (el) => notAChoice(el) || theModeLine(el), depth: 1 });
  return { folded, opened, requests: reqs };
}
