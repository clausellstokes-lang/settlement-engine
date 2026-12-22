/**
 * components/UnsubscribePage.jsx: THE PAGE A LETTER'S UNSUBSCRIBE LINK OPENS (/unsubscribe).
 *
 * The `unsubscribe` function answers the link with this address, the letter's token and category after the `#`, where no
 * server and no count of visits reads them. Nothing is sent by opening the page: its one button sends the POST the
 * function takes, and the page says what the function answered (200 done; 400 or 404 a link it does not know; anything
 * else, the person is still subscribed and may press again). The reading sheet in the page not found's grammar.
 *
 * @enforced-by tests/ui/unsubscribePage.test.jsx
 */
import '../styles/siteGrammar.css';
import '../styles/siteWash.css';
import '../styles/wash/wash-signin.css';
import { useState } from 'react';
import Button from './primitives/Button.jsx';

const WORDS = Object.freeze({
  ask: ['Unsubscribe from product updates', 'You will get no more emails about new features. Notices about your account are still sent.'],
  done: ['You are unsubscribed', 'You will get no more emails of this kind. Messages already in your account stay there.'],
  dead: ['This link does not work', 'Choose which emails you get in Account, under Preferences.'],
  failed: ['You are still subscribed', 'Your preference was not changed. Change it in Account, under Preferences.'],
});

/** The letter's own query, as the function takes it back; '' for a link without a token. */
function letterQuery() {
  const given = new URLSearchParams(window.location.hash.slice(1));
  const token = given.get('token');
  return token ? String(new URLSearchParams({ token, category: given.get('category') || 'product_updates' })) : '';
}

/** @param {string} query @returns {Promise<'done' | 'dead' | 'failed'>} */
async function send(query) {
  try {
    const base = String(import.meta.env.VITE_SUPABASE_URL || '').replace(/\/$/, '');
    const { status } = await fetch(`${base}/functions/v1/unsubscribe?${query}`, { method: 'POST' });
    if (status === 200) return 'done';
    return status === 400 || status === 404 ? 'dead' : 'failed';
  } catch {
    return 'failed';
  }
}

export default function UnsubscribePage() {
  const [query] = useState(letterQuery);
  const [said, setSaid] = useState(/** @type {keyof typeof WORDS} */ (query ? 'ask' : 'dead'));
  const [sending, setSending] = useState(false);
  const press = async () => {
    setSending(true);
    setSaid(await send(query));
    setSending(false);
  };
  const [title, body] = WORDS[said];
  return (
    <div className="sg">
      <div className="sg-sheet sg-sheet--reading">
        <div className="sg-head">
          <h1>{title}</h1>
        </div>
        <div className="sg-prose" role="status">
          <p>{body}</p>
        </div>
        {(said === 'ask' || said === 'failed') && (
          <p className="sg-actions">
            <Button variant="primary" size="lg" onClick={press} disabled={sending}>Unsubscribe</Button>
          </p>
        )}
      </div>
    </div>
  );
}
