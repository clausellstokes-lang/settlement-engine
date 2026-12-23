/**
 * usage.js - the five general events, one helper each, over track().
 *
 *   usedTool('bookmark', 'open');
 *   endedAction('save', 'refused', { reason: 'limit' });
 *
 * Every value is a code: lower-case snake words of at most 40 characters. A value
 * of any other form is left out, and an event whose required code is missing is
 * not sent. The codes and their plain names are listed in usageCodes.js.
 * No helper throws.
 */

import { track, EVENTS } from './analytics.js';

const CODE_RE = /^[a-z][a-z0-9]*(?:_[a-z0-9]+)*$/;
const MAX_CODE = 40;
const OUTCOMES = Object.freeze(['done', 'refused', 'failed', 'stopped']);

/** @param {unknown} v @returns {string|undefined} the code, or nothing */
function code(v) {
  return typeof v === 'string' && v.length <= MAX_CODE && CODE_RE.test(v) ? v : undefined;
}

/** @param {unknown} v @returns {number|undefined} a whole number from 0 up, or nothing */
function whole(v) {
  return typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.round(v) : undefined;
}

/**
 * Send one event without the props that hold nothing.
 * @param {string} event
 * @param {Record<string, string|number|undefined>} props
 */
function send(event, props) {
  try {
    track(event, Object.fromEntries(Object.entries(props).filter(([, v]) => v !== undefined)));
  } catch { /* never throws */ }
}

/**
 * A tool was used.
 * @param {string} tool
 * @param {string} act
 * @param {{ part?: string, surface?: string }} [more]
 */
export function usedTool(tool, act, more) {
  const props = { tool: code(tool), act: code(act), part: code(more?.part), surface: code(more?.surface) };
  if (props.tool && props.act) send(EVENTS.TOOL_USED, props);
}

/**
 * An action came to its end.
 * @param {string} action
 * @param {'done'|'refused'|'failed'|'stopped'} outcome
 * @param {{ reason?: string, ms?: number }} [more]
 */
export function endedAction(action, outcome, more) {
  const props = { action: code(action), outcome, reason: code(more?.reason), ms: whole(more?.ms) };
  if (props.action && OUTCOMES.includes(outcome)) send(EVENTS.ACTION_ENDED, props);
}

/**
 * A page was opened.
 * @param {string} page
 * @param {string} [from] the page before it
 */
export function viewedPage(page, from) {
  const props = { page: code(page), from: code(from) };
  if (props.page) send(EVENTS.PAGE_VIEWED, props);
}

/**
 * A page was left.
 * @param {string} page
 * @param {number} s the seconds it was visible
 * @param {string} [surface]
 */
export function leftPage(page, s, surface) {
  const props = { page: code(page), s: whole(s), surface: code(surface) };
  if (props.page && props.s !== undefined) send(EVENTS.PAGE_LEFT, props);
}

/**
 * Something took this long.
 * @param {string} what
 * @param {number} ms
 */
export function tookTime(what, ms) {
  const props = { what: code(what), ms: whole(ms) };
  if (props.what && props.ms !== undefined) send(EVENTS.SPEED, props);
}
