import { fireEvent, screen } from '@testing-library/react';

/**
 * helpers/onOff.js: A SETTING OF THE ACCOUNT PAGE, as a person reads and presses it (components/account/OnOff.jsx): a group with the
 * setting's name, "On" and "Off" in it. The tests that asked for a switch or a tick box ask by this since 2026-12-25.
 */
const word = (/** @type {string} */ title, /** @type {'on'|'off'} */ which) => screen.getByRole('button', { name: `${title}: ${which}` });
/** Whether the setting is drawn at all. */
export const drawn = (/** @type {string} */ title) => screen.queryByRole('group', { name: title }) !== null;
/** What is chosen, read from both words, which never agree. */
export const isOn = (/** @type {string} */ title) => {
  const [on, off] = [word(title, 'on'), word(title, 'off')].map((b) => b.getAttribute('aria-pressed'));
  if (on === off) throw new Error(`${title}: both words say ${on}`);
  return on === 'true';
};
/** Whether neither word can be pressed. */
export const isLocked = (/** @type {string} */ title) => [word(title, 'on'), word(title, 'off')].every((b) => /** @type {HTMLButtonElement} */ (b).disabled);
/** Press the word that is not chosen. */
export const flip = (/** @type {string} */ title) => { fireEvent.click(word(title, isOn(title) ? 'off' : 'on')); };
