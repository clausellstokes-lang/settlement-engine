import { useId, useState } from 'react'; import { usedTool } from '../../lib/usage.js';
import { SP, swatch } from '../theme.js';
import { FS } from './accountTheme.js';
import { chooseLook, lookChosen } from '../../lib/look.js';
import Section from './AccountSection.jsx';
import { Choice } from './OnOff.jsx';

/**
 * account/AccountLookSection.jsx: LIGHT OR DARK (the owner, 2026-12-25), the first block of the account page's "Preferences": the heading, three choices
 * in the site's own form (OnOff.jsx, Choice), and the line that says when Automatic turns and where the choice is kept. The page turns at once.
 * lib/look.js keeps it.
 */
const CHOICES = [['light', 'Light'], ['dark', 'Dark'], ['auto', 'Automatic']];

export default function AccountLookSection() {
  const [look, setLook] = useState(lookChosen);
  const name = useId();
  return (
    <Section part title="Light or dark">
      <div style={{ display: 'flex', flexDirection: 'column', gap: SP.sm }}>
        <span id={name} hidden>Light or dark</span>
        <div role="group" aria-labelledby={name} data-blot-set="" style={{ display: 'flex', flexWrap: 'wrap', gap: SP.sm }}>
          {CHOICES.map(([value, words]) => (
            <Choice key={value} on={look === value} onClick={() => { if (look !== value) { chooseLook(value); setLook(value); usedTool('account', value === 'light' ? 'look_light' : value === 'dark' ? 'look_dark' : 'look_auto'); } }}>{words}</Choice>
          ))}
        </div>
        <p style={{ fontSize: FS['14'], color: swatch['#6B5340'], margin: 0, lineHeight: 1.5 }}>Automatic turns dark at 8 pm and light at 7 am. Your choice is kept on this device.</p>
      </div>
    </Section>
  );
}
