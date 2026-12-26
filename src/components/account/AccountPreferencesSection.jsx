/**
 * AccountPreferencesSection.jsx — "Product Preferences" section of the Account
 * page.
 *
 * Durable, user-owned generation/export defaults, backed by the
 * productPrefs store bag (setProductPref → persisted). These are DEFAULTS the
 * relevant surfaces read when they have no per-artifact override; changing one
 * here doesn't retroactively alter existing artifacts.
 *
 * Email choices live in AccountEmailPreferencesSection's durable per-category
 * RPC controls and are deliberately not duplicated here.
 *
 * THE REALM DOOR (lib/underDevelopment.js; the owner's order of 2026-12-06): while it is
 * closed the campaign map's auto-save control is not rendered; its stored value is kept as
 * it is.
 */
import { useStore } from '../../store/index.js';
import {
  INK, SECOND, BODY, sans, SP } from '../theme.js';
import { FS } from './accountTheme.js';
import Section from './AccountSection.jsx';
import { SettingRow } from './OnOff.jsx';
import { LINE_FIELD } from './accountTheme.js';
import { DOOR, doorClosed } from '../../lib/underDevelopment.js';

const PDF_STYLES = [
  { key: 'classic', label: 'Classic' },
  { key: 'compact', label: 'Compact' },
  { key: 'parchment', label: 'Parchment' },
];

// A row that holds a list: its label spans the row, so the press reaches a finger's height and the words are tied to the field.
function FieldRow({ label, desc, htmlFor, children }) {
  return (
    // eslint-disable-next-line jsx-a11y/label-has-for -- the field is nested in `children` and carries the id
    <label htmlFor={htmlFor} style={{ display: 'flex', gap: SP.md, alignItems: 'flex-start', padding: `${SP.md}px 0`, cursor: 'pointer' }}>
      <span style={{ flex: 1, minWidth: 0 }}>
        <span style={{ display: 'block', fontSize: FS['14'], fontWeight: 700, color: INK }}>{label}</span>
        <span style={{ display: 'block', fontSize: FS['14'], color: BODY, marginTop: 2, lineHeight: 1.45 }}>{desc}</span>
      </span>
      <span style={{ flexShrink: 0 }}>{children}</span>
    </label>
  );
}

export default function AccountPreferencesSection() {
  const prefs = useStore(s => s.productPrefs) || {};
  const setProductPref = useStore(s => s.setProductPref);

  return (
    <Section title="Product Preferences">
      <p style={{ fontSize: FS['14'], color: BODY, margin: `0 0 ${SP.sm}px`, lineHeight: 1.5, fontFamily: sans }}>
        Defaults for new settlements, campaigns, and exports. These do not change anything you have already made.
      </p>

      {/* AI polish default */}
      <SettingRow title="Enhance new settlements by default" name="Enhance new settlements by default (uses credits)"
        on={prefs.aiPolishDefault === true} onChange={next => setProductPref('aiPolishDefault', next)} />

      {/* PDF / export style */}
      <FieldRow
        label="Default PDF / export style"
        desc="The look applied to new PDF and print exports."
        htmlFor="pref-pdf-style"
      >
        <select
          id="pref-pdf-style"
          aria-label="Default PDF style"
          value={prefs.pdfStyle || 'classic'}
          onChange={e => setProductPref('pdfStyle', e.target.value)}
          style={LINE_FIELD}
        >
          {PDF_STYLES.map(s => (
            <option key={s.key} value={s.key}>{s.label}</option>
          ))}
        </select>
      </FieldRow>

      {/* Campaign / map preferences: offered only while the realm door is open. */}
      {!doorClosed(DOOR.REALM) && <SettingRow title="Auto-save campaign map edits" name="Auto-save map edits in campaigns"
        desc="Persist world-map changes automatically while running a campaign."
        on={prefs.campaignMapAutosave !== false} onChange={next => setProductPref('campaignMapAutosave', next)} />}

      <div style={{ fontSize: FS['14'], color: SECOND, marginTop: SP.md }}>
        Preferences save automatically.
      </div>
    </Section>
  );
}
