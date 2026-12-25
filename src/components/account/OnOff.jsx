import Button from '../primitives/Button.jsx';
import { BODY, INK, FS, SP } from '../theme.js';
import { BLOT_CLEAR } from './accountTheme.js';

/**
 * account/OnOff.jsx: THE ACCOUNT'S CHOICES, IN THE SITE'S OWN FORM (the owner's word of 2026-12-25: "the account page is not fully
 * consistent with the site regarding buttons"). A choice is words side by side, the chosen one the shared Button's black blot and
 * the other plain words, as "Yes" and "No" are on Create. No part of the page draws a switch or a small square box of its own
 * for a setting; tests/lint/accountButtons.walker.test.js holds it. (The ticks of the message list choose rows, not a setting.)
 */

/** One choice of a row. The row is a group with a name and `data-blot-set`.
 *  @param {{ on: boolean, onClick: () => void, children: any, label?: string, disabled?: boolean }} props */
export function Choice({ on, onClick, children, label, disabled = false }) {
  return <Button variant="secondary" aria-pressed={on} aria-label={label} disabled={disabled} onClick={onClick}>{children}</Button>;
}

/** "On" and "Off" of one setting. Pressing the word that is chosen does nothing; `onChange` hears the other.
 *  @param {{ title: string, on: boolean, onChange: (next: boolean) => void, disabled?: boolean }} props */
export function OnOff({ title, on, onChange, disabled = false }) {
  return (
    <div role="group" aria-label={title} data-blot-set="" style={{ display: 'flex', flex: 'none', gap: SP.sm }}>
      <Choice on={on} label={`${title}: on`} disabled={disabled} onClick={() => { if (!on) onChange(true); }}>On</Choice>
      <Choice on={!on} label={`${title}: off`} disabled={disabled} onClick={() => { if (on) onChange(false); }}>Off</Choice>
    </div>
  );
}

/** A setting on one line: its words at the left, its two words at the right, and under them where a phone has no room for both.
 *  @param {{ title: string, name?: any, desc?: any, on: boolean, onChange: (next: boolean) => void, disabled?: boolean,
 *    className?: string, children?: any }} props `name`: what is drawn for the title, where that is more than its words */
export function SettingRow({ title, name = title, desc = null, on, onChange, disabled = false, className, children = null }) {
  return (
    <div className={className} style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start', gap: BLOT_CLEAR, ...(className ? null : { padding: `${SP.md}px 0` }) }}>
      <div style={{ flex: '1 1 16rem', minWidth: 0 }}>
        <div style={{ fontSize: FS['14'], fontWeight: 700, color: INK }}>{name}</div>
        {desc && <div style={{ fontSize: FS['14'], color: BODY, marginTop: 2, lineHeight: 1.45 }}>{desc}</div>}
        {children}
      </div>
      <OnOff title={title} on={on} onChange={onChange} disabled={disabled} />
    </div>
  );
}
