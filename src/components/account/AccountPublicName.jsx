/**
 * AccountPublicName.jsx: "PUBLIC NAME" IN ACCOUNT, PROFILE (MEND 2 (M); the owner's ruling that everyone goes by the unique
 * public name). In the display name's own form (AccountProfileSection.jsx): the name and one press; pressed, the field, "Save"
 * and "Cancel", with the line that says what a name may hold and what a change ends. Self-contained, as the blocks beside it are:
 * where the name cannot be read, nothing is drawn. Every link to a person takes its name from the server as it is served, so a
 * changed name stands in them at their next reading.
 */
import { useEffect, useRef, useState } from 'react'; import { usedTool } from '../../lib/usage.js';
import Button from '../primitives/Button.jsx';
import { useStore } from '../../store/index.js';
import { t } from '../../copy/index.js';
import { changePublicName, readOwnPublicName } from '../../lib/publicName.js';
import { INK, SP, serif_, swatch } from '../theme.js';
import { BLOT_CLEAR, FS, LINE_FIELD, PART_NAME, SHORT_FIELD } from './accountTheme.js';

export default function AccountPublicName() {
  const userId = useStore((s) => s.auth?.user?.id || null);
  // The name with the account it was read for: another account signed in here sees none until its own is read.
  const [own, setOwn] = useState(/** @type {{ userId: string|null, name: string|null }} */ ({ userId: null, name: null }));
  const name = own.userId === userId ? own.name : null;
  const form = useRef(0); // which opening of the form a save was pressed from; closed, its refusal is no more this page's to say
  const [editing, setEditing] = useState(false);
  const [typed, setTyped] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(/** @type {string|null} */ (null));

  useEffect(() => {
    let alive = true;
    readOwnPublicName(userId).then((read) => { if (alive) { setOwn({ userId, name: read }); setEditing(false); setError(null); } });
    return () => { alive = false; };
  }, [userId]);

  if (name === null) return null;

  const save = async () => {
    if (saving) return;
    if (typed.trim() === name) { setEditing(false); setError(null); return; }
    setSaving(true); setError(null);
    const pressedFrom = form.current;
    const answer = await changePublicName(typed); usedTool('account', answer.ok ? 'public_name_saved' : 'failed');
    setSaving(false);
    if (answer.ok) { setOwn((now) => (now.userId === userId ? { userId, name: answer.name } : now)); setEditing(false); return; }
    if (pressedFrom === form.current) setError(t(`account.publicNameRefusal.${answer.why}`));
  };

  return (
    <div style={{ display: 'grid', gap: SP.xs, marginTop: SP.xs }}>
      <span style={PART_NAME}>{t('account.publicName')}</span>
      <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: BLOT_CLEAR }}>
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
                ...LINE_FIELD, ...SHORT_FIELD, flex: '1 1 10rem', width: 0, minWidth: 0,
                fontSize: FS.lg, fontFamily: serif_, fontWeight: 600,
              }}
              // eslint-disable-next-line jsx-a11y/no-autofocus -- focus the inline name editor when it opens, as the display name's does
              autoFocus
            />
            <span style={{ display: 'inline-flex', gap: BLOT_CLEAR }}>
              <Button variant="primary" size="md" aria-label={t('account.publicNameSave')} onClick={save} disabled={saving}>Save</Button>
              <Button variant="secondary" size="md" aria-label={t('account.publicNameCancel')} onClick={() => { form.current += 1; setEditing(false); setError(null); }}>Cancel</Button>
            </span>
          </>
        ) : (
          <>
            <span style={{ fontSize: FS.xl, fontWeight: 700, color: INK, fontFamily: serif_, overflowWrap: 'anywhere' }}>{name}</span>
            <Button variant="secondary" size="sm" aria-label={t('account.publicNameChange')} onClick={() => { setTyped(name); setError(null); setEditing(true); }}>Change</Button>
          </>
        )}
      </div>
      {editing && (
        <span id="account-public-name-rule" style={{ fontSize: FS['14'], color: swatch['#6B5340'] }}>{t('account.publicNameRule')}</span>
      )}
      {error && (
        <div role="alert" style={{ fontSize: FS['14'], color: swatch.danger }}>{error}</div>
      )}
    </div>
  );
}
