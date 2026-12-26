import { useRef } from 'react';
import Button from '../primitives/Button.jsx';
import { ENHANCE, creditsWords } from '../../copy/enhance.js';
import { ENHANCE_CHOICES } from '../../config/enhanceChoices.js';
import { dollarsAtMost } from '../../config/pricingDisplay.js';

const STEP = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };

/** A price in credits with its dollars in the quiet ink. @param {{ credits: number }} props */
export function Price({ credits }) {
  const dollars = dollarsAtMost(credits);
  return <>{creditsWords(credits)}{dollars && <span className="enh-dollars"><span className="enh-comma">{', '}</span>{ENHANCE.atMost(dollars)}</span>}</>;
}

/** A scribe's price, or what stands in its place. @param {{ credits: number | null, working: boolean }} props */
const Cost = ({ credits, working }) => (credits != null ? <Price credits={credits} /> : working ? <span className="enh-quiet">{ENHANCE.working}</span> : null);

/**
 * enhance/ScribeChoices.jsx: "WHO WOULD YOU LIKE TO SCRIBE THIS?", one row each: the scribe, the model that writes, its price at the row's end. A group
 * of radio buttons whose chosen name stands on the shared Button's black blot, as every choice of the site does; the arrows walk it and choose. The
 * whole row takes the press of a mouse or a finger; the keyboard and a screen reader have the name, which says what stands beside it.
 *
 * @param {{ chosen: string, onChoose: (key: string) => void, costOf: (key: string) => number | null, working: boolean, disabled: boolean }} props
 */
export default function ScribeChoices({ chosen, onChoose, costOf, working, disabled }) {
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
    <div className="enh-scribes">
      <h3 className="enh-ask" id="enh-who">{ENHANCE.who}</h3>
      {/* eslint-disable-next-line jsx-a11y/interactive-supports-focus -- the roving tabIndex lives on the radios (the WAI-ARIA pattern); the group only hears the arrows */}
      <div className="enh-choices" role="radiogroup" aria-labelledby="enh-who" data-blot-set="" ref={group} onKeyDown={walk}>
        {ENHANCE_CHOICES.map((c) => {
          const on = c.key === chosen;
          return (
            // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- the row widens its radio's press for a mouse and a finger; the radio itself has the keyboard
            <div key={c.key} className="enh-choice" data-on={on ? '' : undefined} onClick={() => { if (!disabled) onChoose(c.key); }}>
              <span className="enh-choice__name">
                <Button variant="secondary" role="radio" aria-checked={on} tabIndex={on ? 0 : -1} data-choice={c.key} disabled={disabled}
                  aria-describedby={`enh-by-${c.key} enh-cost-${c.key}`}>{c.name}</Button>
              </span>
              <span className="enh-choice__by" id={`enh-by-${c.key}`}>{c.by}</span>
              <span className="enh-choice__cost" id={`enh-cost-${c.key}`}><Cost credits={costOf(c.key)} working={working} /></span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/**
 * THE SAME THREE ON A PHONE, to look at: there a settlement is read, not changed (docs/BRAND_AND_STYLE.md). Nothing is chosen and nothing is pressed.
 * @param {{ costOf: (key: string) => number | null, working: boolean }} props
 */
export function ScribeRows({ costOf, working }) {
  return (
    <ul className="enh-choices enh-choices--read">
      {ENHANCE_CHOICES.map((c) => (
        <li key={c.key} className="enh-choice">
          <span className="enh-choice__name">{c.name}</span>
          <span className="enh-choice__by">{c.by}</span>
          <span className="enh-choice__cost"><Cost credits={costOf(c.key)} working={working} /></span>
        </li>
      ))}
    </ul>
  );
}
