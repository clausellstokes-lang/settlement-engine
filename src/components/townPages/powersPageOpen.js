/**
 * townPages/powersPageOpen.js: WHETHER THE RENAMES' PAGE IS OPEN. Open since the opening day, with the server's half of a rename
 * (supabase/migrations/228_rename_chain_database_half.sql). The line "Change powers" in the Power page's Actions (AddMark.jsx) is the
 * one way into that page, and it is listed while this is true; the Guide's sentence on it follows the same value. It is CODE: no
 * environment variable, global, query parameter or stored flag moves it; a test moves it only by a module double of this file. A
 * leaf: it imports nothing.
 */
export const POWERS_PAGE_OPEN = true;
