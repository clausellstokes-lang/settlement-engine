/**
 * FeedbackWidget.jsx — the floating in-app feedback affordance (Wave 4d owner
 * item). A labelled bottom-right button opens a small panel; a submission files
 * a support ticket through the SAME `support_messages` seam the Account support
 * form uses, tagged with the current generation-id spine id (generation_ref) so
 * an operator triaging in the Support queue sees WHICH generated settlement the
 * feedback was about.
 *
 * Contract:
 *   • category is 'other' — the 055 support_messages CHECK constraint allows
 *     general|billing|bug|account|gallery|feature|other (NOT a 'feedback' value),
 *     so general product feedback lands in 'other'. (Bug reports still route
 *     through the Account support form with a chosen category.)
 *   • generation_ref = the store's generationId (the deriveGenerationId spine id),
 *     best-effort — null when no settlement is active.
 *   • Signed-in users submit with their account email. SIGNED OUT, NO FORM (MEND 1 (F1)): the server takes a message from an
 *     account alone (migrations 002 and 213), so the page gives the mail address and the sign-in link.
 *     Fire-and-forget: a failure surfaces inline and never blocks the app.
 *
 * K1, A PAGE (POP-UPS 7, unit (5); the owner's order of 13:01:52 UTC on 2026-12-20, the sign-in the one pop-up kept):
 * this is the page of the view 'feedback' (`/feedback`, AppViews.jsx), reached by the footer's "Feedback & support"
 * link as the footer's other pages are. It draws the old corner panel's heading, fields and words in the page's own
 * sheet: no corner layer, no dialog, no torn paper, no Close (the way back is the page's). Self-contained (reads the
 * store, owns its submit state). Styling uses this tree's theme vocabulary only — no new raw colors.
 */
import '../styles/siteGrammar.css'; import { usedTool } from '../lib/usage.js';
import '../styles/siteWash.css';
import '../styles/wash/wash-terms.css'; // the paper its row of config/pageBackgrounds.js names (row 1010)
import { t } from '../copy/index.js';
import { PICTURE_WORDS } from '../copy/supportPictures.js';
import { SUPPORT_EMAIL, supportMailto } from '../copy/support.js';
import { viewToPath } from '../lib/routes.js';
import { navigate } from '../hooks/useRoute.js';
import { useState } from 'react';
import { Check } from 'lucide-react';
import { useStore } from '../store/index.js';
import { supabase, isConfigured } from '../lib/supabase.js';
import { deriveGenerationId } from '../lib/generationTelemetry.js';
import { INK, BODY, BORDER, sans, SP, swatch } from './theme.js'; import { FS } from './account/accountTheme.js';
import Button from './primitives/Button.jsx';
import PictureField from './support/PictureField.jsx';
import { useSupportPictures } from '../hooks/useSupportPictures.js';

export default function FeedbackWidget() {
  const auth = useStore(s => s.auth);
  const generationId = useStore(s => s.generationId);
  const lastSeed = useStore(s => s.lastSeed);
  const generatedAt = useStore(s => s.generatedAt);

  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState(null);
  const pictures = useSupportPictures();

  const reset = () => { setMessage(''); setError(null); setSent(false); };

  const signedIn = Boolean(auth?.user);
  const effectiveEmail = signedIn ? (auth.user.email || '') : '';
  const canSubmit = message.trim().length > 0 && effectiveEmail.length > 0 && !sending && !pictures.reading;

  // Best-effort generation context: the store-held spine id, else derive it from
  // the active seed + generatedAt (matches recordGenerationMilestone), else null.
  const generationRef = generationId
    || (lastSeed != null || generatedAt != null ? deriveGenerationId(lastSeed, generatedAt) : null);


  const handleSubmit = async () => {
    if (!canSubmit) return;
    setSending(true);
    setError(null);
    try {
      // RULED-9 FW3: the sent line follows only a write that did not fail. With no
      // server set up there is no write, so the panel says the note was not sent.
      if (!isConfigured || !supabase) throw new Error('');
      const words = { email: effectiveEmail, subject: 'Message from the Support page', message: message.trim(), category: 'other', generation_ref: generationRef };
      await pictures.send(async (names) => {
        // With pictures, one call writes the message and what goes with it, or neither (migration 268); without, the insert as it was.
        const { error: insErr } = names.length
          ? await supabase.rpc('send_support_message', { ...Object.fromEntries(Object.entries(words).map(([k, v]) => [`p_${k}`, v])), p_pictures: names })
          : await supabase.from('support_messages').insert({ user_id: auth?.user?.id || null, ...words });
        if (insErr) throw insErr;
      });
      setSent(true); usedTool('support', 'message_sent');
      setMessage('');
    } catch (e) {
      setError(e?.pictures ? PICTURE_WORDS.notSent : t('errors.feedbackSendFail')); usedTool('support', 'failed');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="sg">
      <div className="sg-sheet" style={{ display: 'flex', flexDirection: 'column', gap: SP.md }}>
      <div className="sg-head">
        {/* K1: the panel's own name, now the page's heading */}
        <h1>Support</h1>
      </div>

      {!signedIn ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: SP.sm, fontFamily: sans, fontSize: FS['14'], color: INK, lineHeight: 1.5 }}>
          <a href={supportMailto()} style={{ color: 'inherit', textDecoration: 'underline' }}>{SUPPORT_EMAIL}</a>
          <span>
            <a
              href={viewToPath('signin')}
              style={{ color: 'inherit', textDecoration: 'underline' }}
              onClick={(e) => {
                if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                e.preventDefault();
                navigate('signin');
              }}
            >
              Sign in
            </a>
            {' to send a message here.'}
          </span>
        </div>
      ) : sent ? (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: SP.sm, padding: SP.md }}>
          <Check size={28} color={BODY} />
          <div style={{ fontSize: FS['14'], color: BODY, textAlign: 'center', lineHeight: 1.5 }}>
            Message sent. Support answers in Account, under “Support”, and an email tells you when it has.
          </div>
          <Button variant="secondary" size="sm" onClick={reset}>Send another</Button>
        </div>
      ) : (
        <div {...pictures.form} style={{ display: 'flex', flexDirection: 'column', gap: SP.md }}>
          {error && (
            <div role="alert" style={{ padding: `${SP.sm}px ${SP.md}px ${SP.sm}px ${SP.md + 3}px`, fontSize: FS['14'], color: swatch.danger }}>{/* on the paper (CARDS 2): no ground, no side bar; its 3 px join the left padding */}
              {error}
            </div>
          )}

          <label htmlFor="sf-feedback-message" style={{ display: 'flex', flexDirection: 'column', gap: SP.xs, fontFamily: sans, fontSize: FS['14'], color: INK }}>
          <span>Message</span>
          <textarea
            id="sf-feedback-message"
            aria-label="Message"
            value={message}
            onChange={e => setMessage(e.target.value)}
            rows={4}
            style={{
              width: '100%', padding: `${SP.sm + 2}px ${SP.md}px`,
              border: `1px solid ${BORDER}`,
              fontSize: FS['14'], fontFamily: sans, outline: 'none',
              resize: 'vertical', boxSizing: 'border-box',
            }}
          />
          </label>

          <PictureField held={pictures} busy={sending} />

          {generationRef && (
            <div style={{ fontSize: FS['14'], color: swatch['#6B5340'], lineHeight: 1.5 }}>
              Sent with a reference to the settlement you last opened.
            </div>
          )}

          {/* Auto-ID (W2-a-REVISED): a signed-in submission carries the account's
              unique id (auth.user.id → the support_messages.user_id column, already
              on the payload above), disclosed in the same microcopy voice. */}
          {signedIn && (
            <div style={{ fontSize: FS['14'], color: swatch['#6B5340'], lineHeight: 1.5 }}>
              Sent with your account’s ID and email address.
            </div>
          )}

          <Button variant="primary" size="md" style={{ alignSelf: 'flex-start' }} busy={sending} disabled={!canSubmit} onClick={handleSubmit}>
            {sending ? 'Sending…' : 'Send'}
          </Button>
        </div>
      )}
      </div>
    </div>
  );
}
