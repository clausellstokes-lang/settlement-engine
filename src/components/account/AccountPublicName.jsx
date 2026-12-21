/**
 * AccountPublicName.jsx: "PUBLIC NAME" IN ACCOUNT, PROFILE (MEND 2 (M); the owner's ruling that everyone goes by the unique
 * public name). In the display name's own form (AccountProfileSection.jsx): the name and one press; pressed, the field, "Save"
 * and "Cancel", with the line that says what a name may hold and what a change ends. Self-contained, as the blocks beside it are:
 * where the name cannot be read, nothing is drawn. Every link to a person takes its name from the server as it is served, so a
 * changed name stands in them at their next reading.
 */
import { useEffect, useState } from 'react';
import Button from '../primitives/Button.jsx';
import { useStore } from '../../store/index.js';
import { t } from '../../copy/index.js';
import { changePublicName, readOwnPublicName } from '../../lib/publicName.js';
import { GOLD, INK, SECOND, SP, FS, sans, serif_, swatch } from '../theme.js';

export default function AccountPublicName() {
  const userId = useStore((s) => s.auth?.user?.id || null);
  const [name, setName] = useState(/** @type {string|null} */ (null));
  const [editing, setEditing] = useState(false);
  const [typed, setTyped] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(/** @type {string|null} */ (null));

  useEffect(() => {
    let alive = true;
    readOwnPublicName(userId).then((own) => { if (alive) { setName(own); setEditing(false); setError(null); } });
    return () => { alive = false; };
  }, [userId]);

  if (name === null) return null;

  const save = async () => {
    if (saving) return;
    if (typed.trim() === name) { setEditing(false); setError(null); return; }
    setSaving(true); setError(null);
    const answer = await changePublicName(typed);
    setSaving(false);
    if (answer.ok) { setName(answer.name); setEditing(false); return; }
    setError(t(`account.publicNameRefusal.${answer.why}`));
  };

  return (
    <div style={{ display: 'grid', gap: SP.xs, marginTop: SP.xs }}>
      <span style={{ fontSize: FS['14'], fontWeight: 700, color: SECOND, fontFamily: sans }}>{t('account.publicName')}</span>
      <div style={{ display: 'flex', alignItems: 'center', gap: SP.sm }}>
        {editing ? (
          <>
            <input
              aria-label={t('account.publicName')}
              aria-describedby="account-public-name-rule"
              value={typed}
              autoComplete="off"
              onChange={(e) => setTyped(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && save()}
              style={{
                flex: '1 1 0', width: 0, minWidth: 0, padding: `${SP.xs}px ${SP.sm}px`, border: `1px solid ${GOLD}`,
                fontSize: FS.lg, fontFamily: serif_, fontWeight: 600, outline: 'none',
              }}
              // eslint-disable-next-line jsx-a11y/no-autofocus -- focus the inline name editor when it opens, as the display name's does
              autoFocus
            />
            <Button variant="ghost" size="md" aria-label={t('account.publicNameSave')} onClick={save} disabled={saving}>Save</Button>
            <Button variant="ghost" size="md" aria-label={t('account.publicNameCancel')} onClick={() => { setEditing(false); setError(null); }}>Cancel</Button>
          </>
        ) : (
          <>
            <span style={{ fontSize: FS.xl, fontWeight: 700, color: INK, fontFamily: serif_, overflowWrap: 'anywhere' }}>{name}</span>
            <Button variant="ghost" size="sm" aria-label={t('account.publicNameChange')} onClick={() => { setTyped(name); setError(null); setEditing(true); }}>Change</Button>
          </>
        )}
      </div>
      {editing && (
        <span id="account-public-name-rule" style={{ fontSize: FS['14'], color: swatch['#6B5340'], fontFamily: sans }}>{t('account.publicNameRule')}</span>
      )}
      {error && (
        <div role="alert" style={{ fontSize: FS['14'], color: swatch.danger, fontFamily: sans }}>{error}</div>
      )}
    </div>
  );
}
