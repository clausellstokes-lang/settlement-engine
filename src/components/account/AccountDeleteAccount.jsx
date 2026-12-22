/**
 * AccountDeleteAccount.jsx: "DELETE ACCOUNT" AT THE FOOT OF ACCOUNT, DATA AND PRIVACY (moved whole from
 * AccountDataPrivacySection.jsx, NEW WORDS 13): a typed word confirms a soft-delete request, never a deletion made here
 * (lib/accountData.js :: requestAccountDeletion). The lines that say what is removed and what is not stay in view while the word is
 * typed (row 990), and the act has one name from its heading to its last press (row 989).
 */
import { useState } from 'react';
import { DELETION_GRACE_DAYS, requestAccountDeletion } from '../../lib/accountData.js';
import { t } from '../../copy/index.js';
import { navigate } from '../../hooks/useRoute.js';
import { viewToPath } from '../../lib/routes.js';
import Button from '../primitives/Button.jsx';
import { INK, BODY, BORDER, sans, SP, FS, swatch } from '../theme.js';

const DELETE_PHRASE = 'DELETE';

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
    setDeleteBusy(true);
    setDeleteError(null);
    try {
      // File the soft-delete request BEFORE signing out, so it is durably
      // recorded even if ending the session tears down the auth context.
      await requestAccountDeletion(auth.user);
      setDeleteQueued(true);
      setDeleteOpen(false);
      setDeletePhrase('');
      // Honor the banner's promise: end the session so the user is signed out.
      if (typeof onSignOut === 'function') await onSignOut();
    } catch (e) {
      console.error('The deletion request was not sent:', e);
      setDeleteError('Your deletion request was not sent, and you are still signed in. Try again, or write to Support.');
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
        <div role="status" style={{ marginTop: SP.sm, paddingLeft: SP.md + 3, fontSize: FS['14'], color: swatch.success, lineHeight: 1.5 }}>
          Deletion requested. You are being signed out. Write to Support if this was a mistake.
        </div>
      ) : (
        <>
          {/* The lines stay in view while the word is typed (row 990). */}
          <p style={{ fontSize: FS['14'], color: BODY, margin: `${SP.xs}px 0 ${SP.sm}px`, lineHeight: 1.5 }}>
            This asks for your account to be deleted. After a {DELETION_GRACE_DAYS}-day grace period it is closed, any
            subscription ends, and your sign-in, email address and display name are removed. Support can stop it before
            then. Your saved settlements and campaigns are not deleted, and what you have shared stays shared under your
            public name: delete them, and stop the sharing, first. The{' '}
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
            <Button variant="ghost" size="md" onClick={() => { setDeleteOpen(true); setDeleteError(null); }}>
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
                // THE HOUSE'S FIELD FORM (CARDS 4; the chair's word of 07:21 UTC, point (ii), for a boxed field inside a question): a
                // ruled line to write on, no ground, no box; 9 px above and the 1 px rule below keep the old box's height.
                style={{ padding: `${SP.sm + 1}px 2px ${SP.sm}px`, border: 0, borderBottom: `1px solid ${BORDER}`, background: 'transparent', fontSize: FS['14'], fontFamily: sans, color: INK }}
              />
              <div style={{ display: 'flex', gap: SP.sm }}>
                <Button
                  variant="danger" size="md" busy={deleteBusy}
                  disabled={deletePhrase.trim().toUpperCase() !== DELETE_PHRASE}
                  onClick={handleRequestDeletion}
                >
                  Delete account
                </Button>
                <Button variant="ghost" size="md" disabled={deleteBusy} onClick={() => { setDeleteOpen(false); setDeletePhrase(''); setDeleteError(null); }}>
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
