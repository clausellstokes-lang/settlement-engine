/**
 * The error that belongs to one row of the Library: `{ saveId, text }`, or null. The list provides it and the row it
 * names prints it under itself (second pass, sheet 8, row 798), so a press far down a long Library is answered where
 * it was made.
 *
 * An error of an act on several at once has `CHOSEN` in the place of an ID: it belongs to no line, and stands in the Select bar.
 */
import { createContext } from 'react';

export const CHOSEN = 'the chosen settlements';

export const RowError = createContext(/** @type {{ saveId: string, text: string }|null} */ (null));
