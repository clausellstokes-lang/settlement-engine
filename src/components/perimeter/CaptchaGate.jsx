/**
 * CaptchaGate.jsx: the place in a form where the check that a person is there stands (TurnstileGate.jsx).
 *
 * With the check off (lib/humanCheck.js) it draws nothing and asks for nothing, and a build without the key leaves the
 * widget's code out. A sign-in form passes `check`, what useHumanCheck gave it; a page of its own accord takes the token
 * alone with `onToken`, or null when none is coming.
 *
 * @param {object} props
 * @param {string} props.action the form's name in Cloudflare's own figures
 * @param {{ gate: object }} [props.check]
 * @param {(token: string | null) => void} [props.onToken]
 */
import { humanCheckOn } from '../../lib/humanCheck.js';
import TurnstileGate from './TurnstileGate.jsx';

export default function CaptchaGate({ action, check, onToken }) {
  if (!humanCheckOn()) return null;
  const gate = check ? check.gate : { onState: (_state, token) => onToken?.(token ?? null) };
  return <TurnstileGate action={action} {...gate} />;
}
