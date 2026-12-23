/**
 * useHumanCheck.js: the check that a person is there, for a form that calls the sign-in service.
 *
 * ONE TOKEN, ONE CALL. A form sends each protected call through `run`, which hands the call its token and, answered or
 * failed, drops it and asks the widget for the next. A press before the token is there is held until it comes. With the
 * check blocked, or its form gone, the call is not sent: `run` throws, and `humanCheckLine` prints no line for that,
 * since the form shows `blocked` in its own words with `retry` beside them.
 *
 * With the check off (lib/humanCheck.js) `run` makes the call at once, with no argument.
 */
import { useCallback, useMemo, useRef, useState } from 'react';
import { humanCheckOn } from '../../lib/humanCheck.js';
import { t } from '../../copy/index.js';

const NOT_SENT = 'human_check_not_sent';

/**
 * The line for a failure, when it is the check's: none for a call that was not sent, its own for a token the service
 * refused. Any other failure keeps the line the form has for it.
 * @param {any} error
 * @param {string} otherwise
 * @returns {string | null}
 */
export function humanCheckLine(error, otherwise) {
  if (error?.code === NOT_SENT) return null;
  return humanCheckOn() && error?.code === 'captcha_failed' ? t('auth.error.humanCheck') : otherwise;
}

export default function useHumanCheck() {
  const [state, setState] = useState('waiting');
  const [attempt, setAttempt] = useState(0);
  const now = useRef({ state: 'waiting', token: null, held: /** @type {((go: boolean) => void)[]} */ ([]) });
  const resetRef = useRef(/** @type {(() => void) | null} */ (null));

  const onState = useCallback((next, token = null) => {
    Object.assign(now.current, { state: next, token });
    setState(next);
    if (next === 'ready' || next === 'blocked') for (const answer of now.current.held.splice(0)) answer(next === 'ready');
  }, []);

  const onGone = useCallback(() => {
    Object.assign(now.current, { state: 'waiting', token: null });
    setState('waiting');
    for (const answer of now.current.held.splice(0)) answer(false);
  }, []);

  const run = useCallback(async (call) => {
    if (!humanCheckOn()) return call();
    const at = now.current;
    while (!at.token) {
      const go = at.state !== 'blocked' && await new Promise((answer) => { at.held.push(answer); });
      if (!go) throw Object.assign(new Error('The check that a person is there gave no token; nothing was sent.'), { code: NOT_SENT });
    }
    const token = at.token;
    at.token = null;
    try {
      return await call(token);
    } finally {
      resetRef.current?.();
    }
  }, []);

  const retry = useCallback(() => { onState('waiting'); setAttempt((n) => n + 1); }, [onState]);
  const gate = useMemo(() => ({ onState, onGone, resetRef, attempt }), [onState, onGone, attempt]);
  return { blocked: state === 'blocked', run, retry, gate };
}
