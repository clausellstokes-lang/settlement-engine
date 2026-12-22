/**
 * The error that belongs to one row of the Library: `{ saveId, text }`, or null. The list provides it and the row it
 * names prints it under itself (second pass, sheet 8, row 798), so a press far down a long Library is answered where
 * it was made.
 */
import { createContext } from 'react';

export const RowError = createContext(/** @type {{ saveId: string, text: string }|null} */ (null));
