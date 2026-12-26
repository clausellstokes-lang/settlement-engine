import { useRef } from 'react';
import Button from '../primitives/Button.jsx';
import { ENHANCE, creditsWords } from '../../copy/enhance.js';
import { ENHANCE_CHOICES } from '../../config/enhanceChoices.js';

const STEP = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };

/**
 * enhance/CareChoices.jsx: THE THREE CHOICES, one row each: the name, what writes it, its price at the row's end. A group of radio buttons whose
 * chosen name stands on the shared Button's black blot, as every choice of the site does; the arrows walk it and choose. The whole row takes
 * the press of a mouse or a finger; the keyboard and a screen reader have the name, which says what stands beside it.
 *
 * @param {{ chosen: string, onChoose: (key: string) => void, costOf: (key: string) => { credits: number | null, free: boolean }, working: boolean, disabled: boolean }} props
 */
export default function CareChoices({ chosen, onChoose, costOf, working, disabled }) {
  const group = useRef(/** @type {HTMLDivElement | null} */ (null));
  const walk = (/** @type {import('react').KeyboardEvent} */ e) => {
    const step = STEP[e.key];
    if (!step || disabled) return;
    e.preventDefault();
    const at = ENHANCE_CHOICES.findIndex((c) => c.key === chosen);
    const next = ENHANCE_CHOICES[(at + step + ENHANCE_CHOICES.length) % ENHANCE_CHOICES.length].key;
    onChoose(next);
    /** @type {HTMLElement | null | undefined} */ (group.current?.querySelector(`[data-choice="${next}"]`))?.focus();
  };
  return (
    <div className="enh-care">
      <h3 className="enh-ask" id="enh-care">{ENHANCE.care}</h3>
      {/* eslint-disable-next-line jsx-a11y/interactive-supports-focus -- the roving tabIndex lives on the radios (the WAI-ARIA pattern); the group only hears the arrows */}
      <div className="enh-choices" role="radiogroup" aria-labelledby="enh-care" data-blot-set="" ref={group} onKeyDown={walk}>
        {ENHANCE_CHOICES.map((c) => {
          const { credits, free } = costOf(c.key);
          const on = c.key === chosen;
          return (
            // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- the row widens its radio's press for a mouse and a finger; the radio itself has the keyboard
            <div key={c.key} className="enh-choice" data-on={on ? '' : undefined} onClick={() => { if (!disabled) onChoose(c.key); }}>
              <span className="enh-choice__name">
                <Button variant="secondary" role="radio" aria-checked={on} tabIndex={on ? 0 : -1} data-choice={c.key} disabled={disabled}
                  aria-describedby={`enh-by-${c.key} enh-cost-${c.key}`}>{c.name}</Button>
              </span>
              <span className="enh-choice__by" id={`enh-by-${c.key}`}>{c.by}</span>
              <span className="enh-choice__cost" id={`enh-cost-${c.key}`}>
                {credits != null ? (free ? ENHANCE.freeFirst : creditsWords(credits)) : working ? <span className="enh-quiet">{ENHANCE.working}</span> : null}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
