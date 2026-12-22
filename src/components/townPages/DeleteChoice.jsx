import Button from '../primitives/Button.jsx';
import { TOWN_PAGE_WORDS as W } from '../../copy/townPages.js';

/**
 * townPages/DeleteChoice.jsx: "ARE YOU SURE YOU WANT TO DELETE", ON THE PAGE WHERE THE THING IS EDITED (REMOVING 1, (l) and (m); the
 * owner's words of about 07:56 UTC on 2026-12-22: "a button check are you sure you want to delete: yes no. That only activates when save in
 * the action is selected"). The question and two choices side by side, "No" chosen; "Yes" deletes nothing by itself: the page's Save does.
 * @param {{ question: string, yes: boolean, disabled: boolean, onChoose: (yes: boolean) => void }} props
 */
export default function DeleteChoice({ question, yes, disabled, onChoose }) {
  return (
    <div className="tp-part" data-town-delete="">
      <p className="tp-current">{question}</p>
      <div className="tp-sizes" role="group" aria-label={question} data-blot-set="">
        {[true, false].map((is) => (
          <Button key={String(is)} size="sm" variant={yes === is ? 'primary' : 'ghost'} aria-pressed={yes === is} disabled={disabled} onClick={() => onChoose(is)}>{is ? W.yes : W.no}</Button>
        ))}
      </div>
    </div>
  );
}
