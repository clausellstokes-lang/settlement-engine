/**
 * AccountModelPreferenceField.jsx: the Account's AI model preference, at the head of the Data section (CURES LOOK 2, unit (31);
 * the owner's word of 2026-12-16, "Move the model preferences in the attached to the data tab").
 *
 * Moved from Profile whole: the same draft and setter, the same handler and the same call as Profile's "Save profile"
 * (AccountPage.jsx :: handleSaveProfilePreferences, passed down as Profile receives it), so either button saves the same payload.
 * Each choice names what a narration costs on it, read from the price list, never typed here (NEW WORDS 13, row 955).
 * Presentational: no state, no store, no call of its own. Drawn as an underline field (the fields ruling: no box, one rule
 * beneath, no ground); its button the ordinary sepia action. A failed save prints the handler's own message beneath it.
 */
import { AI_MODEL_OPTIONS, getAiCostForModel } from '../../config/pricing.js';
import Button from '../primitives/Button.jsx';
import { INK, SECOND, sans, SP, FS, swatch } from '../theme.js';

export default function AccountModelPreferenceField({
  modelPreference, setModelPreference,
  profileError, profileSaving, profileSaved,
  handleSaveProfilePreferences,
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: SP.sm }}>
      <label htmlFor="account-model-preference" style={{ display: 'flex', flexDirection: 'column', gap: SP.xs, fontSize: FS['14'], fontWeight: 700, color: SECOND }}>
        <span>AI model</span>
        <select
          id="account-model-preference"
          value={modelPreference}
          onChange={e => setModelPreference(e.target.value)}
          style={{ padding: `${SP.sm}px 0`, border: 0, borderBottom: '1px solid var(--oc-btn-border)', borderRadius: 0, fontSize: FS['14'], fontFamily: sans, color: INK, background: 'transparent' }}
        >
          {AI_MODEL_OPTIONS.map(option => (
            <option key={option.key} value={option.key}>{`${option.label}: ${getAiCostForModel('narrative', option.key)} credits a narration`}</option>
          ))}
        </select>
      </label>
      {profileError && (
        <div role="alert" style={{ fontSize: FS['14'], color: swatch.danger }}>
          {profileError}
        </div>
      )}
      <Button variant="secondary" size="md" onClick={handleSaveProfilePreferences} busy={profileSaving} style={{ alignSelf: 'flex-start' }}>
        {profileSaving ? 'Saving…' : profileSaved ? 'Saved' : 'Save'}
      </Button>
    </div>
  );
}
