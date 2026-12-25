/**
 * AccountDeleteAccount.jsx: "DELETE ACCOUNT" AT THE FOOT OF ACCOUNT, DATA AND PRIVACY (moved whole from
 * AccountDataPrivacySection.jsx, NEW WORDS 13): a typed word confirms a soft-delete request, never a deletion made here
 * (lib/accountData.js :: requestAccountDeletion). The lines that say what is removed and what is not stay in view while the word is
 * typed (row 990), and the act has one name from its heading to its last press (row 989).
 */
import { useState } from 'react'; import { usedTool } from '../../lib/usage.js';
import { DELETION_GRACE_DAYS, requestAccountDeletion } from '../../lib/accountData.js';
import { t } from '../../copy/index.js';
import { navigate } from '../../hooks/useRoute.js';
import { viewToPath } from '../../lib/routes.js';
import Button from '../primitives/Button.jsx';
import { BODY, SP, swatch } from '../theme.js';
import { BLOT_CLEAR, FS, LINE_FIELD, SHORT_FIELD } from './accountTheme.js';

const DELETE_PHRASE = 'DELETE';

/** Each of the paragraphs above the button. */
const LINE = { fontSize: FS['14'], color: BODY, margin: `${SP.xs}px 0 ${SP.sm}px`, lineHeight: 1.5 };

/** @param {{ auth?: any, onSignOut?: () => any }} props */
export default function AccountDeleteAccount({ auth, onSignOut }) {
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deletePhrase, setDeletePhrase] = useState('');
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [deleteError, setDeleteError] = useState(null);
  const [deleteQueued, setDeleteQueued] = useState(false);

  const handleRequestDeletion = async () => {
    if (deletePhrase.trim().toUpperCase() !== DELETE_PHRASE) {
      setDeleteError(t('errors.deleteConfirmPhrase', { phrase: DELETE_PHRASE }));
      return;
    }
    let asked = false; setDeleteBusy(true);
    setDeleteError(null);
    try {
      // File the soft-delete request BEFORE signing out, so it is durably
      // recorded even if ending the session tears down the auth context.
      await requestAccountDeletion(auth.user); usedTool('account', 'deletion_asked'); asked = true;
      setDeleteQueued(true);
      setDeleteOpen(false);
      setDeletePhrase('');
      // Honor the banner's promise: end the session so the user is signed out.
      if (typeof onSignOut === 'function') await onSignOut();
    } catch (e) {
      console.error('The deletion request was not sent:', e); if (!asked) usedTool('account', 'failed');
      setDeleteError(t('errors.deletionSendFail'));
    } finally {
      setDeleteBusy(false);
    }
  };

  return (
    <div>
      <div style={{ fontSize: FS['14'], fontWeight: 700, color: swatch.danger }}>
        Delete account
      </div>
      {deleteQueued ? (
        <div role="status" style={{ marginTop: SP.sm, fontSize: FS['14'], color: BODY, lineHeight: 1.5 }}>
          Deletion requested. You are being signed out. Write to Support if this was a mistake.
        </div>
      ) : (
        <>
          {/* The lines stay in view while the word is typed (row 990). */}
          <p style={LINE}>
            Your saved settlements and campaigns are not deleted, and what you have shared stays shared under your public
            name. Delete them, and stop the sharing, first.
          </p>
          <p style={LINE}>
            After a {DELETION_GRACE_DAYS}-day grace period your account is closed, any subscription ends, and your
            sign-in, email address and display name are removed. Support can stop it before then.
          </p>
          <p style={LINE}>
            Private messages stop as soon as you ask, and your conversations are deleted with the account, for the other
            person too. The{' '}
            <a
              href={viewToPath('privacy')}
              onClick={(e) => {
                if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                e.preventDefault();
                navigate('privacy');
              }}
              style={{ color: 'inherit', textDecoration: 'underline' }}
            >
              Privacy policy
            </a>{' '}
            lists what is kept.
          </p>
          {!deleteOpen ? (
            <Button variant="danger" size="md" style={{ marginTop: SP.sm }} onClick={() => { setDeleteOpen(true); setDeleteError(null); }}>
              Delete account
            </Button>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: SP.sm, marginTop: SP.sm, paddingLeft: SP.md + 3 }}>
              {deleteError && <div role="alert" style={{ fontSize: FS['14'], color: swatch.danger, fontWeight: 700 }}>{deleteError}</div>}
              <span id="delete-confirm-label" style={{ fontSize: FS['14'], fontWeight: 700, color: swatch.danger }}>
                Type {DELETE_PHRASE} to confirm
              </span>
              <input
                id="delete-confirm-phrase"
                // eslint-disable-next-line jsx-a11y/no-autofocus -- land keyboard focus in the typed-phrase confirm when the panel opens
                autoFocus
                aria-labelledby="delete-confirm-label"
                value={deletePhrase}
                onChange={e => setDeletePhrase(e.target.value)}
                placeholder={DELETE_PHRASE}
                style={{ ...LINE_FIELD, ...SHORT_FIELD }}
              />
              <div style={{ display: 'flex', gap: BLOT_CLEAR, flexWrap: 'wrap' }}>
                <Button
                  variant="danger" size="md" busy={deleteBusy}
                  disabled={deletePhrase.trim().toUpperCase() !== DELETE_PHRASE}
                  onClick={handleRequestDeletion}
                >
                  Delete account
                </Button>
                <Button variant="secondary" size="md" disabled={deleteBusy} onClick={() => { setDeleteOpen(false); setDeletePhrase(''); setDeleteError(null); }}>
                  Cancel
                </Button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
