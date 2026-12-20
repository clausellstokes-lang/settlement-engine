import { paperOffsets } from '../../design/paperNumber.js';
import '../../styles/paperPop.css';

/**
 * THE PAPER OF A POP-UP WITH A PLATE OF ITS OWN (PAPER 10, unit (11); the owner's words of 2026-12-19, "For the entire website no
 * straight edges in the paper ... no paper's fade or tear should look the same as another's"). The form is the shared dialog's: a
 * wrapper carries the mark (`paper-pop`, its own name in `data-paper-pop`), the plate's width, height cap and ground, and its line laid
 * aside (the border keeps its width, transparent); the scrolling plate sits inside it (`overflow: auto`, no line), so nothing clips the
 * paper's layer, which runs on past the wrapper, torn. Its number is worked here, at run time, from the name: no two alike, none typed.
 * The sheet is imported here, so it rides the chunk of the pop-up that asks for it and never the first paint.
 * @param {string} name   the pop-up's own name (a slug)
 * @param {{width: string|number, maxHeight: string, background: string, maxWidth?: number, height?: string, overflow?: string}} box  the plate's box and ground, as the pop-up had them (`overflow` is the plate's own, `auto` unless it clipped)
 * @returns {{wrap: object, plate: object}} `wrap`: props for the wrapper element; `plate`: the style of the scrolling plate inside
 */
export function paperPlate(name, { width, maxHeight, background, maxWidth, height, overflow = 'auto' }) {
  const o = paperOffsets(`pop:${name}`);
  return {
    wrap: {
      className: 'paper-pop',
      'data-paper-pop': name,
      style: {
        position: 'relative', display: 'flex', flexDirection: 'column',
        width, maxHeight, ...(maxWidth === undefined ? null : { maxWidth }), ...(height === undefined ? null : { height }), border: '1px solid transparent', background,
        '--paper-ol': `${o.l}px`, '--paper-or': `${o.r}px`, '--paper-ot': `${o.t}px`, '--paper-ob': `${o.b}px`,
      },
    },
    plate: { overflow, minHeight: 0, flex: '1 1 auto', background },
  };
}
