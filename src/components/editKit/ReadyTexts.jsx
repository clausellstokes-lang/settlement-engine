import { useEffect } from 'react'; import Button from '../primitives/Button.jsx'; import { usedTool } from '../../lib/usage.js';
import DieMark from '../townPages/DieMark.jsx';

/** The part's words: one ordinary word for a sentence, a role, a trait and a whole rumour alike; the die says what a press does. FOR THE OWNER. */
export const READY_WORDS = Object.freeze({ head: 'Suggestions', others: 'Show other suggestions' });

/** A ready text as a press: in the words' own face at the small size, its lines at the left; the shared Button draws the black blot of the one in use. */
const AS_TEXT = Object.freeze({ whiteSpace: 'normal', textAlign: 'left', justifyContent: 'flex-start', height: 'auto', width: '100%',
  fontFamily: 'var(--_serif)', fontSize: 'var(--lk-t4)', fontWeight: 400, lineHeight: 1.55 });

/**
 * editKit/ReadyTexts.jsx: THE READY TEXTS (QUILLS 1, (c); the owner's words of 2026-12-22: 08:21 UTC "you can choose to pick from a pool"; about
 * 15:35 UTC "move the ready texts to above the delete word ... at most up to 5 ready text that have been preselected as qualifying for this
 * (and not duplicated elsewhere in the dossier ... If people want more, you add the dice outline to the right"; about 16:00 UTC "individual
 * editable places should have their own corresponding selection of 5 ready texts"), under the words of a page where one text is written: up to
 * five, a hairline between them, each itself the press; the one that stands in the field on the black blot; the name a text opens with in
 * bold. ONE LIST FOLLOWS THE FIELD ONE WRITES IN, and its heading names that field ("Suggestions: Founded by"). The die at the heading's right
 * brings five others, where there are others. Where there is no ready text the part leaves whole, its line in the bookmark with it. It draws
 * what it is handed and knows no page: the caller asks for the texts, says which stands, and lays the one pressed.
 *
 * UNDER ITS OWN LINE (`under`: an NPC's page, with ten lines on one sheet): the list stands right below the line one is in, so its heading need not name
 * the field and the bookmark, which leads to the lines, lists none; single words (`short`) stand side by side.
 *
 * WHERE SEVERAL MAY STAND AT ONCE (`chosen`: a temperament, a flaw) each has a black blot of its own, and a press on a chosen one is a press too: the caller
 * takes it out.
 * @param {{ texts: ReadonlyArray<{ words: string, lead?: string, note?: string }>|null, inUse?: number, onUse: (at: number) => void, onOthers?: (() => void)|null,
 *   disabled?: boolean, id?: string, of?: string|null, under?: boolean, short?: boolean, chosen?: ReadonlyArray<boolean>|null, tally?: import('./useSuggestionTally.js').FieldTally|null }} props  `texts`: null while they are being fetched; `inUse`: the place of the one that
 *   stands, -1 where none does; `onOthers`: the die's press, null where there are no others; `id`: the section's own id on its page; `of`: the
 *   field they are for, where the page has fields of several kinds; a text's `note`: what it brings beside its words (a secret's stakes); `tally`: the page's keeper for this field
 */
export default function ReadyTexts({ texts, inUse = -1, onUse, onOthers = null, disabled = false, id = 'ek-ready', of = null, under = false, short = false, chosen = null, tally = null }) {
  useEffect(() => { if (texts) tally?.shown(texts); });
  if (texts !== null && texts.length === 0 && !onOthers) return null;
  const on = (/** @type {number} */ at) => (chosen ? chosen[at] : at === inUse);
  return (
    <section className={`ek-ready${under ? ' ek-ready--under' : ''}${short ? ' ek-ready--short' : ''}`} id={id} data-lk-mark={under ? undefined : READY_WORDS.head} aria-labelledby={`${id}-head`} aria-busy={texts === null || undefined}>
      <div className="ek-ready__head">
        {under ? <h4 className="ek-page__sub" id={`${id}-head`}>{READY_WORDS.head}</h4>
          : <h3 className="ek-page__sub" id={`${id}-head`} aria-live="polite">{of ? `${READY_WORDS.head}: ${of}` : READY_WORDS.head}</h3>}
        {onOthers && <DieMark label={READY_WORDS.others} onPress={() => { usedTool('suggestions', 'others'); tally?.again(texts || []); onOthers(); }} disabled={disabled} />}
      </div>
      {texts !== null && texts.length > 0 && (
        <ul className="ek-ready__list" {...(chosen ? { 'data-blot-each': '' } : { 'data-blot-set': '' })}>
          {texts.map((text, at) => (
            <li key={text.words} className="ek-ready__item">
              <Button variant="secondary" size="sm" style={AS_TEXT} aria-pressed={on(at)} disabled={disabled} onMouseDown={(e) => e.preventDefault()}
                onClick={() => { if (!on(at)) { usedTool('suggestions', 'chosen'); tally?.press(texts, at); } else if (!chosen) return; onUse(at); }}>{text.lead && text.words.startsWith(text.lead) ? <span><strong>{text.lead}</strong>{text.words.slice(text.lead.length)}</span> : text.words}</Button>
              {text.note && <p className="ek-ready__note">{text.note}</p>}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
