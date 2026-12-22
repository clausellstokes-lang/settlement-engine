import Button from '../primitives/Button.jsx';
import DieMark from '../townPages/DieMark.jsx';

/** The column's words (the chair's order; FOR THE OWNER). */
export const READY_WORDS = Object.freeze({
  head: 'Ready texts', use: 'Use this', inUse: 'In use', others: 'Other texts', none: 'There are no ready texts for this. Write your own.',
});

/**
 * editKit/ReadyTexts.jsx: THE COLUMN OF READY TEXTS (QUILLS 1, (c); the owner's words of 08:21 UTC on 2026-12-22: "you can choose to
 * pick from a pool"), at the right of a page where one text is written: up to six, in the words' own face at the small size, a
 * hairline between them, under each its press; the one that stands in the field reads "In use" on the black blot. The die at the
 * heading's right brings the next six where there are more. It draws what it is handed and knows no page: the caller asks for the
 * texts, says which stands, and lays the one pressed.
 * @param {{ texts: ReadonlyArray<{ words: string }>|null, inUse?: number, onUse: (at: number) => void, onOthers?: (() => void)|null,
 *   disabled?: boolean, id?: string }} props  `texts`: null while they are being fetched; `inUse`: the place of the one that
 *   stands, -1 where none does; `onOthers`: the die's press, null where there are no others; `id`: the section's own id on its page
 */
export default function ReadyTexts({ texts, inUse = -1, onUse, onOthers = null, disabled = false, id = 'ek-ready' }) {
  return (
    <section className="ek-ready" id={id} data-lk-mark={READY_WORDS.head} aria-labelledby={`${id}-head`} aria-busy={texts === null || undefined}>
      <div className="ek-ready__head">
        <h3 className="ek-page__sub" id={`${id}-head`}>{READY_WORDS.head}</h3>
        {onOthers && <DieMark label={READY_WORDS.others} onPress={onOthers} disabled={disabled} />}
      </div>
      {texts !== null && texts.length === 0 && <p className="ek-page__note">{READY_WORDS.none}</p>}
      {texts !== null && texts.length > 0 && (
        <ul className="ek-ready__list" data-blot-set="">
          {texts.map((text, at) => (
            <li key={text.words} className="ek-ready__item">
              <p className="ek-ready__words">{text.words}</p>
              <Button variant="secondary" size="sm" aria-pressed={at === inUse} disabled={disabled} onMouseDown={(e) => e.preventDefault()}
                onClick={() => { if (at !== inUse) onUse(at); }}>{at === inUse ? READY_WORDS.inUse : READY_WORDS.use}</Button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
