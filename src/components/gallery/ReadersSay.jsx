import { useId, useState } from 'react';
import { REACTION_VOCAB } from '../../data/galleryReactionVocab.js';
import Button from '../primitives/Button.jsx';
import { FS } from '../theme.js';
import { ActionLine } from '../organic/ActionLine.jsx';
import './galleryVisit.css';
import { orderByName } from '../../design/organic/lookOrder.js';

/**
 * ReadersSay.jsx: "READERS SAY" ON A GALLERY SETTLEMENT'S PAGE (GALLERY VISITOR 1, unit (48); the owner's words of 2026-12-16,
 * about 06:00 UTC: the phrases "should not come from the user, but rather they should come from voters ... the top three show
 * above the comment section"; the twenty-first chair's message of 06:36 UTC, (e) and (f)).
 *
 * A section in the comments' own head form, above them: its title "Readers say"; on the title's right "Add yours" for a signed-in
 * reader who is not the maker, "Sign in to add yours" for a visitor signed out (its press opens the sign-in pop-up, as "Sign in to
 * comment" does), nothing for the maker. Under it ONE line: the top three phrases with their counts (count first by count, then
 * by the phrase's place in the vocabulary), parted by the middle dot the listing card uses; fewer where fewer were picked; nothing while they are not read (`state` null, the phrases resting) or could not be (`counts` null); "No
 * reader has picked a phrase yet." where none was. "Add yours" unfolds the six phrases as presses under the line; the reader's own pick is the chosen
 * option (the black blot `Button` draws for a pressed option); pressing it again takes it off; another moves it.
 * The phrases' words are the vocabulary's (src/data/galleryReactionVocab.js). It reads the record's reaction state alone, as the
 * row of six it replaces did; the pick goes through the host's `onPick`, the same call the row made.
 */
export const READERS_SAY = 'Readers say';
const SEP = ' · ';
const TOP = 3;

/** The top phrases picked, most first, ties by the vocabulary's order: `[{ key, label, count }]`. */
export function topPicks(counts, limit = TOP) {
  return REACTION_VOCAB
    .map((r, i) => ({ ...r, i, count: Math.max(0, Number(counts?.[r.key]) || 0) }))
    .filter((r) => r.count > 0)
    .sort((a, b) => (b.count - a.count) || (a.i - b.i))
    .slice(0, limit)
    .map(({ key, label, count }) => ({ key, label, count }));
}

/**
 * @param {{ state?: { counts?: Record<string, number> | null, mine?: Record<string, boolean> } | null, signedIn: boolean, isMaker: boolean,
 *   onPick: (key: string) => void, onSignIn: () => void, busyKey?: string | null, itemId?: string | null }} props
 */
export default function ReadersSay({ state, signedIn, isMaker, onPick, onSignIn, busyKey = null, itemId = null }) {
  const [open, setOpen] = useState(false);
  const id = `gv-readers${useId().replace(/[^A-Za-z0-9_-]/g, '')}`;
  const counts = state?.counts || {};
  const mine = state?.mine || {};
  const top = topPicks(counts);
  const canPick = signedIn && !isMaker;
  return (
    <section className="gv-comments gv-readers" aria-labelledby={`${id}-title`}>
      <div className="gv-comments__head">
        <h2 id={`${id}-title`} className="gv-comments__title">{READERS_SAY}</h2>
        {canPick && <ActionLine words="Add yours" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls={`${id}-picks`} />}
        {!signedIn && <ActionLine words="Sign in to add yours" onClick={onSignIn} />}
      </div>
      {state && state.counts !== null && <p className={top.length ? 'gv-readers__line' : 'gv-readers__line gv-readers__line--none'}>{top.length ? top.map((r) => `${r.label} ${r.count}`).join(SEP) : 'No reader has picked a phrase yet.'}</p>}
      {canPick && open && (
        <div data-blot-each="" id={`${id}-picks`} className="gv-readers__picks" role="group" aria-label={READERS_SAY}>
          {orderByName(REACTION_VOCAB, (r) => r.label).map(({ key, label }) => {
            const busy = busyKey === `${itemId}:${key}`; // resting until the reader's own pick is known: a press turns it over
            return (
              <Button key={key} variant="secondary" size="sm" aria-pressed={mine[key] === true} disabled={busy || state === null} busy={busy}
                style={{ fontSize: FS['14'] }} onClick={() => onPick(key)}>
                {label}
              </Button>
            );
          })}
        </div>
      )}
    </section>
  );
}
