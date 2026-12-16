import { useId } from 'react';
import { GOLD, INK, BODY, MUTED, SP, FS } from '../theme.js';
import { useStore } from '../../store/index.js';
import { bookmarksSideOf } from '../../store/displayPrefsSlice.js';
import Section from './AccountSection.jsx';

/**
 * account/AccountBookmarksSideSection.jsx: THE SIDE OF THE DOSSIER'S BOOKMARKS (FIRST SCREEN 2; the owner's own order, T-26
 * point 2 (j), its words signed in point 3). One block of the account page's "Preferences", under the mail preferences: the
 * heading, one line, two choices, and the line that says where it is kept. The choice is the device's display preference
 * (`displayPrefs.bookmarksSide`, store/displayPrefsSlice.js), written by its own setter; organic/DossierRail.jsx reads it.
 */
const CHOICES = [['left', 'Left side'], ['right', 'Right side']];

export default function AccountBookmarksSideSection() {
  const side = useStore(s => bookmarksSideOf(s.displayPrefs));
  const setSide = useStore(s => s.setBookmarksSide);
  const name = useId();
  return (
    <Section title="Dossier bookmarks">
      <fieldset style={{ border: 0, margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: SP.sm }}>
        <legend style={{ fontSize: FS['14'], color: BODY, lineHeight: 1.5, padding: 0, marginBottom: SP.sm }}>The list of sections, and your actions, beside a settlement&apos;s page.</legend>
        {CHOICES.map(([value, words]) => (
          <label key={value} htmlFor={`${name}-${value}`} style={{ display: 'inline-flex', alignItems: 'center', gap: SP.sm, minHeight: 44, cursor: 'pointer', fontSize: FS['14'], color: INK }}>
            <input type="radio" id={`${name}-${value}`} aria-label={words} name={name} value={value} checked={side === value} onChange={() => setSide(value)}
              style={{ accentColor: GOLD, width: 18, height: 18, cursor: 'pointer', margin: 0 }} />
            {words}
          </label>
        ))}
        <p style={{ fontSize: FS['14'], color: MUTED, margin: 0, lineHeight: 1.5 }}>Kept on this device.</p>
      </fieldset>
    </Section>
  );
}
