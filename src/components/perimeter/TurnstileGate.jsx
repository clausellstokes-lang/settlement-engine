/**
 * TurnstileGate.jsx: the check that a person is at the form (Cloudflare Turnstile, managed mode).
 *
 * It tells its form one of four states: `waiting` (no answer yet), `ready` (with a token, good for one call), `expired`
 * (the token's time is over; the widget is getting a new one by itself) and `blocked` (no answer will come). Blocked is a
 * script that does not load, a script that brings no widget, or no answer within ANSWER_LIMIT_MS. While the person is
 * solving a challenge the time stands still. An answer that comes after all is still taken.
 *
 * It draws nothing unless Cloudflare needs the person to act; then it stands in the form's flow, narrow where the form
 * is narrower than the widget. The script is asked for when the form opens, never in the page's first load. The
 * service that gets the token is what checks it. docs/PERIMETER_RUNBOOK.md.
 */
import { useEffect, useRef, useState } from 'react';
import { nightStands } from '../../lib/look.js';

const SCRIPT_SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
/** How long the check may take to answer before the form says that it is blocked. */
export const ANSWER_LIMIT_MS = 10_000;
/** The widget's own width; a form narrower than this gets its compact drawing. */
const WIDGET_WIDTH = 300;

/** The script while it is asked for: one tag for every form on the page. @type {{ tag: HTMLScriptElement, answer: Promise<any> } | null} */
let asked = null;

const widgetApi = () => /** @type {any} */ (window).turnstile;

/** A tag that brought no widget is taken away, so that the next try loads it anew. */
function forgetScript() {
  if (!widgetApi()) asked?.tag.remove();
  asked = null;
}

function askForScript() {
  if (widgetApi()) return Promise.resolve(widgetApi());
  if (!asked) {
    const tag = document.createElement('script');
    tag.src = SCRIPT_SRC;
    tag.async = true;
    const answer = new Promise((resolve, reject) => {
      const settle = () => {
        if (asked?.tag === tag) forgetScript();
        if (widgetApi()) resolve(widgetApi()); else reject(new Error('The check brought no widget.'));
      };
      tag.onload = settle;
      tag.onerror = settle;
    });
    asked = { tag, answer };
    document.head.appendChild(tag);
  }
  return asked.answer;
}

/**
 * @param {Object} props
 * @param {string} props.action the form's name in Cloudflare's own figures
 * @param {(state: 'waiting' | 'ready' | 'expired' | 'blocked', token?: string) => void} props.onState
 * @param {{ current: (() => void) | null }} [props.resetRef] filled with the widget's reset while it stands
 * @param {() => void} [props.onGone] the widget left the page
 * @param {number} [props.attempt] a new number asks for everything anew ("Try again")
 */
export default function TurnstileGate({ action, onState, resetRef, onGone, attempt = 0 }) {
  const box = useRef(null);
  const [drawn, setDrawn] = useState(false); // Cloudflare needs the person to act
  const tell = useRef({ onState, onGone });
  useEffect(() => { tell.current = { onState, onGone }; });

  useEffect(() => {
    let widget = null;
    let timer = null;
    let ready = false;
    let gone = false;
    const say = (state, token) => {
      if (gone) return;
      ready = state === 'ready';
      tell.current.onState(state, token);
    };
    const stopClock = () => { clearTimeout(timer); timer = null; };
    const blocked = () => { if (gone) return; stopClock(); forgetScript(); say('blocked'); };
    const startClock = () => { stopClock(); if (!ready && !gone) timer = setTimeout(blocked, ANSWER_LIMIT_MS); };

    startClock();
    askForScript().then((api) => {
      if (gone) return;
      const width = box.current.parentElement?.clientWidth || WIDGET_WIDTH;
      widget = api.render(box.current, {
        sitekey: import.meta.env.VITE_TURNSTILE_SITE_KEY,
        action,
        appearance: 'interaction-only',
        theme: nightStands() ? 'dark' : 'light', // the page's own look, not the device's: they can differ
        size: width < WIDGET_WIDTH ? 'compact' : 'normal',
        'refresh-expired': 'auto',
        callback: (token) => { stopClock(); say('ready', token); },
        'expired-callback': () => { say('expired'); startClock(); },
        'before-interactive-callback': () => { stopClock(); setDrawn(true); say('waiting'); },
        'after-interactive-callback': startClock,
        'timeout-callback': startClock,
        'unsupported-callback': blocked,
        // The widget tries again by itself; the clock that is already running is not set back.
        'error-callback': () => { if (!timer) startClock(); return true; },
      });
    }).catch(blocked);

    if (resetRef) {
      resetRef.current = () => {
        say('waiting');
        setDrawn(false);
        startClock();
        if (widget === null) return;
        try { widgetApi().reset(widget); } catch { blocked(); }
      };
    }
    return () => {
      gone = true;
      stopClock();
      if (resetRef) resetRef.current = null;
      try { if (widget !== null) widgetApi().remove(widget); } catch { /* the widget is gone already */ }
      tell.current.onGone?.();
    };
  }, [action, attempt, resetRef]);

  // Out of the flow while it draws nothing, so the form's own spacing stands as it is.
  return <div ref={box} className="sf-human-check" style={drawn ? undefined : { position: 'absolute' }} />;
}
